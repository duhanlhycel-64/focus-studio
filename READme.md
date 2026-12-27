# Focus Studio —  STUDY PRODUCTIVITY AND FOCUS SYSTEM

A full-stack study productivity platform designed to help students sustain deep concentration, structure study-and-break intervals, minimize distractions through a brain-dump scratchpad, and monitor daily focus streaks and progress with built-in ambient audio and persistent data storage.

## Features
- **Structured Study & Break Timer:** Visual SVG hourglass progress timer supporting proven study intervals—Pomodoro (25/5), Deep Work (50/10), 52/17 Rule, and custom session durations.
- **Distraction-Free Brain Dump Scratchpad:** Dedicated quick-note workspace that lets students offload unrelated thoughts mid-session without breaking concentration.
- **Customizable Study Environments:** Switchable visual themes (*Y2K Pastel Pixel*, *Voxel Meadow*, and *Cobalt Glass*) designed to create a calm, personalized study workspace.
- **Built-In Focus Audio Mixer:** Integrated Web Audio API soundscapes combining gentle chord progressions (*Midnight Rhodes*, *Cloud Piano*, *Starlight Synth*) with ambient background layers (*Soft Rain*, *Warm Café*, *Brown Noise*, and *Cozy Hearth*).
- **Progress & Streak Persistence:** Python Flask REST API backed by SQLite to automatically save daily focus streaks, completed study minutes, theme preferences, and scratchpad notes.

## Tech Stack
- **Backend:** Python, Flask, Flask-CORS, SQLite
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, Web Audio API

## Setup & Local Run

### 1. Backend (Flask + SQLite)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
