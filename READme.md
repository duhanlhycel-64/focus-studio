# Focus Studio — Study & Focus Companion

A full-stack interactive study workspace featuring a real-time SVG hourglass timer with 180° flip inversion, three distinct visual theme engines, a procedural Web Audio API music/ambient synthesizer, and a Python + SQLite persistence backend.

## Features
- **Interactive SVG Hourglass Timer:** Real-time sand drain synchronized with Pomodoro (25/5), Deep Work (50/10), 52/17 Rule, and custom timers, plus a clickable 180° flip animation that inverts remaining time.
- **Multi-Theme Visual Engine:**
  - **Y2K Pastel Pixel:** GPU-accelerated floating pixel-art hearts in sky blue and pastel pink.
  - **Voxel Meadow:** 3D CSS rotating grass/dirt voxel companion with an animated XP bar.
  - **Cobalt Glass:** Frosted glassmorphism cards layered over an animated cobalt SVG wave.
- **Procedural Study Audio Mixer:** Built-in Web Audio API synthesizer generating chord progressions (*Midnight Rhodes*, *Cloud Piano*, *Starlight Synth*) layered with *Soft Rain*, *Warm Café*, *Brown Noise*, and *Cozy Hearth*.
- **Full-Stack Persistence:** Python Flask REST API backed by SQLite to track daily focus streaks, completed sessions, theme preferences, and Brain Dump scratchpad notes.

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
