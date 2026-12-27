import sqlite3
from datetime import date, timedelta
from pathlib import Path

DB_PATH = Path(__file__).parent / "focus_studio.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS user_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                theme TEXT NOT NULL DEFAULT 'y2k',
                best_streak INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS focus_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                preset_name TEXT NOT NULL,
                minutes INTEGER NOT NULL,
                session_date TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS brain_dumps (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            "INSERT OR IGNORE INTO user_state (id, theme, best_streak) VALUES (1, 'y2k', 0)"
        )


def calculate_streaks(conn):
    rows = conn.execute(
        "SELECT DISTINCT session_date FROM focus_sessions ORDER BY session_date DESC"
    ).fetchall()
    dates = [date.fromisoformat(r["session_date"]) for r in rows]

    today = date.today()
    current_streak = 0
    if dates:
        cursor = today if dates[0] == today else today - timedelta(days=1)
        if dates[0] in (today, today - timedelta(days=1)):
            for d in dates:
                if d == cursor:
                    current_streak += 1
                    cursor -= timedelta(days=1)
                else:
                    break

    state = conn.execute("SELECT best_streak FROM user_state WHERE id = 1").fetchone()
    best_streak = max(state["best_streak"], current_streak)
    if best_streak != state["best_streak"]:
        conn.execute(
            "UPDATE user_state SET best_streak = ? WHERE id = 1", (best_streak,)
        )
    return current_streak, best_streak
