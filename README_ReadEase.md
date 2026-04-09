# ReadEase Dyslexic Assistance v1.0

AI-powered adaptive reading platform for dyslexia support, aligned with the SRS specification.

## Architecture

- **Frontend**: React 18, Chakra UI, OpenDyslexic typography
- **Backend**: FastAPI, Motor (async MongoDB), JWT RS256, Argon2id
- **Database**: MongoDB (users, documents, phonics_sessions, reading_sessions, annotations, audit_log)

## Quick Start

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements_fastapi.txt
# Set MONGODB_URL if not using localhost
python -m uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm start
```

Set `REACT_APP_API_URL=http://localhost:8000` if needed.

### MongoDB

Ensure MongoDB is running locally or set `MONGODB_URL` in `.env`.

## Features

- **Auth**: Email/password, Google OAuth, JWT, RBAC (Learner/Educator/Admin)
- **Text**: T5/BART simplification, PyMuPDF + Tesseract OCR, readability metrics
- **TTS**: Google Neural2, 0.5x-3.0x speed, word-level sync
- **Phonics**: 5 levels, Web Speech API, adaptive progression
- **Analytics**: WPM tracking, 30/90-day trends, educator reports
- **Admin**: User CRUD, health, usage, audit log

## Routes

| Path | Description |
|------|-------------|
| / | Home |
| /login, /register | Auth |
| /workspace | Reading workspace (dual-pane) |
| /phonics | Phonics portal |
| /analytics | Analytics (Educator+) |
| /admin | Admin console (Admin only) |
