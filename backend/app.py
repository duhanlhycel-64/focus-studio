from datetime import date
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import calculate_streaks, get_connection, init_db

app = Flask(__name__)
CORS(app)
init_db()


@app.get("/")
def index():
    return jsonify(
        {"status": "Focus Studio API is running", "frontend": "http://localhost:5173"}
    )

@app.get("/api/dashboard")
def get_dashboard():
    today_str = date.today().isoformat()
    with get_connection() as conn:
        state = conn.execute("SELECT theme FROM user_state WHERE id = 1").fetchone()
        today_row = conn.execute(
            """
            SELECT COUNT(*) AS sessions, COALESCE(SUM(minutes), 0) AS minutes
            FROM focus_sessions
            WHERE session_date = ?
            """,
            (today_str,),
        ).fetchone()
        notes = conn.execute(
            "SELECT id, content FROM brain_dumps ORDER BY id DESC"
        ).fetchall()
        current_streak, best_streak = calculate_streaks(conn)

    return jsonify(
        {
            "theme": state["theme"],
            "currentStreak": current_streak,
            "bestStreak": best_streak,
            "todaySessions": today_row["sessions"],
            "todayMinutes": today_row["minutes"],
            "notes": [{"id": n["id"], "content": n["content"]} for n in notes],
        }
    )


@app.put("/api/theme")
def update_theme():
    data = request.get_json(silent=True) or {}
    theme = data.get("theme", "y2k")
    if theme not in ("y2k", "voxel", "cobalt"):
        return jsonify({"error": "Invalid theme"}), 400

    with get_connection() as conn:
        conn.execute("UPDATE user_state SET theme = ? WHERE id = 1", (theme,))
    return jsonify({"theme": theme})


@app.post("/api/sessions")
def log_session():
    data = request.get_json(silent=True) or {}
    preset_name = str(data.get("presetName", "Pomodoro"))
    minutes = int(data.get("minutes", 25))
    today_str = date.today().isoformat()

    with get_connection() as conn:
        conn.execute(
            "INSERT INTO focus_sessions (preset_name, minutes, session_date) VALUES (?, ?, ?)",
            (preset_name, max(1, minutes), today_str),
        )
        today_row = conn.execute(
            """
            SELECT COUNT(*) AS sessions, COALESCE(SUM(minutes), 0) AS minutes
            FROM focus_sessions
            WHERE session_date = ?
            """,
            (today_str,),
        ).fetchone()
        current_streak, best_streak = calculate_streaks(conn)

    return jsonify(
        {
            "currentStreak": current_streak,
            "bestStreak": best_streak,
            "todaySessions": today_row["sessions"],
            "todayMinutes": today_row["minutes"],
        }
    )


@app.post("/api/notes")
def add_note():
    data = request.get_json(silent=True) or {}
    content = str(data.get("content", "")).strip()
    if not content:
        return jsonify({"error": "Empty note"}), 400

    with get_connection() as conn:
        cur = conn.execute("INSERT INTO brain_dumps (content) VALUES (?)", (content,))
        note_id = cur.lastrowid

    return jsonify({"id": note_id, "content": content}), 201


@app.delete("/api/notes/<int:note_id>")
def delete_note(note_id):
    with get_connection() as conn:
        conn.execute("DELETE FROM brain_dumps WHERE id = ?", (note_id,))
    return jsonify({"deleted": note_id})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
