# ReadEase Dyslexic Assistance v1.0

AI-powered adaptive reading platform for dyslexia support, featuring a comprehensive learning dashboard, admin management, and educator analytics.

## Architecture

- **Frontend**: React 18, Vanilla CSS (Glassmorphism), OpenDyslexic typography
- **Backend**: FastAPI, Motor (async MongoDB), JWT (RS256), Argon2id
- **Database**: MongoDB (users, documents, phonics_sessions, reading_sessions, audit_log)

## Quick Start

### Backend (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements_fastapi.txt
python main.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Features

- **Adaptive Profiles**: Grade-level personalized settings, dyslexia-type optimization, and learning goals.
- **Reading Workspace**: Dual-pane view with AI simplification (T5/BART), OCR support, and word-level TTS.
- **Learning Dashboard**: Weekly goal tracking, reading speed (WPM) trends, and phonics progress.
- **Admin Console**: Full user management, system health monitoring, usage analytics, and audit logs.
- **Educator Portal**: Student progress tracking, specialized reports, and CSV data export.

## Routes

| Path | Description |
|------|-------------|
| / | Home / Landing |
| /login, /register | Authentication |
| /profile | Learning Dashboard & Settings |
| /workspace | Reading Workspace |
| /phonics | Phonics Assessment Portal |
| /analytics | Educator Dashboard (Educator+) |
| /admin | Admin System Console (Admin only) |
