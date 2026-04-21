# ReadEase — Complete Project Review, Viva Document & GitHub Publishing Guide

---

## 1. Project Ratings

### ⭐ GitHub Portfolio Rating: **7.5 / 10**

| Criterion | Score | Notes |
|---|---|---|
| Originality / Niche | 9/10 | Dyslexia-specific reading assistant is a unique, socially impactful niche — stands out |
| Technical Depth | 8/10 | Full-stack, real AI integration (Gemini+Groq), JWT RS256, async MongoDB, OCR — impressive |
| Code Quality | 7/10 | Clean modular structure, but lacking tests, type hints in frontend, and some patterns are basic |
| Documentation | 5/10 | README is minimal; needs a proper README with screenshots, architecture diagram, setup guide |
| Completeness | 7/10 | Core features work, but some rough edges (fullscreen mode, legacy Flask backend still present) |
| Wow Factor | 8/10 | Glassmorphic UI, reading ruler, syllable/phonics engines, TTS with word sync — demos well |

### ⭐ Resume Rating: **8.5 / 10**

| Criterion | Score | Notes |
|---|---|---|
| Keywords / Buzzwords | 9/10 | React, FastAPI, MongoDB, JWT, OAuth, AI/LLM, OCR, TTS, RBAC, REST API — all top hiring keywords |
| Talking Points | 9/10 | Cascading AI providers, Argon2id security, role-based access, reading analytics — great conversation starters |
| Domain Relevance | 8/10 | Accessibility / EdTech is a hot domain; shows social responsibility |
| Demonstrability | 8/10 | Can be demo'd live with real AI simplification, TTS, PDF upload |

### ⭐ General / Feature & Functioning Rating: **7 / 10**

| Criterion | Score | Notes |
|---|---|---|
| Feature Breadth | 9/10 | Auth, workspace, TTS, phonics, analytics, admin, educator portal, annotations — comprehensive |
| UX / Accessibility | 7/10 | Dyslexia-focused theming is good, but some UI polish needed (fullscreen bugs, responsive gaps) |
| Reliability | 6/10 | No unit/integration tests; AI depends on free-tier APIs that can exhaust; no error boundary in React |
| Scalability | 6/10 | No caching, no pagination on large datasets, blocking BERTScore calls on simplify endpoint |

---

## 2. Is It Worth Publishing on GitHub?

### ✅ YES — Absolutely Worth Publishing

**Reasons:**
1. **Unique project** — Very few dyslexia-specific reading platforms exist on GitHub; yours fills a real gap
2. **Full-stack demonstrator** — Shows end-to-end capability (React ↔ FastAPI ↔ MongoDB ↔ AI APIs)
3. **AI integration** — Using Gemini + Groq with cascading fallback is a production-grade pattern
4. **Security** — RS256 JWT, Argon2id password hashing, RBAC, account lockout — these are enterprise-level
5. **Resume gold** — Recruiters love seeing GitHub projects with real functionality, not toy apps

> [!IMPORTANT]
> **You MUST clean up sensitive data before pushing.** Your `.env` file currently contains real API keys (Gemini and Groq). These will be compromised if pushed to a public repo.

---

## 3. Complete Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.2 | UI component library (SPA) |
| **Vite** | 8.x | Build tool & dev server (replaces CRA) |
| **React Router DOM** | 5.2 | Client-side routing (`Switch`, `Route`) |
| **Redux Toolkit** | 1.9 | Global state management (user, ui, documents, ttf slices) |
| **Axios** | 1.3 | HTTP client with interceptors for JWT |
| **Framer Motion** | 10.x | Animations and transitions |
| **React Hook Form** | 7.x | Form validation |
| **React Icons** | 4.8 | Icon library |
| **Swiper** | 9.x | Carousel/slider component |
| **React Helmet Async** | 1.3 | SEO meta tag management |
| **React Loader Spinner** | 5.3 | Loading indicators |
| **React Speech Recognition** | 3.10 | Web Speech API for voice input (Phonics module) |
| **Syllable** | 5.0 | Syllable counting for text processing |
| **OpenDyslexic Font** | - | Accessibility font designed for dyslexia |
| **Inter & Poppins Fonts** | - | Modern UI typography |
| **Vanilla CSS** | - | Glassmorphism design system with CSS variables |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **FastAPI** | ≥ 0.104 | Async Python web framework (REST API) |
| **Uvicorn** | ≥ 0.24 | ASGI server |
| **Motor** | ≥ 3.3 | Async MongoDB driver |
| **PyMongo** | ≥ 4.6 | MongoDB operations |
| **Pydantic** | ≥ 2.5 | Request/response validation & serialization |
| **Pydantic Settings** | ≥ 2.1 | Environment config with `.env` support |
| **python-jose** | ≥ 3.3 | JWT (RS256) encoding/decoding |
| **Argon2-cffi** | ≥ 23.1 | Password hashing (Argon2id algorithm) |
| **Authlib** | ≥ 1.2 | Google OAuth 2.0 integration |
| **HTTPX** | ≥ 0.25 | Async HTTP client |
| **SlowAPI** | ≥ 0.1.9 | Rate limiting (100 req/min per IP) |
| **Cryptography** | ≥ 41.0 | RSA key generation for JWT |

### AI / NLP / Text Processing

| Technology | Version | Purpose |
|---|---|---|
| **Google Generative AI (Gemini)** | ≥ 0.4 | Primary text simplification (Gemini 2.0 Flash Lite) |
| **Groq API (Llama 3.1 8B)** | via REST | Fallback text simplification (~14K free req/day) |
| **PyMuPDF (fitz)** | ≥ 1.23 | PDF text extraction |
| **Pytesseract** | ≥ 0.3.10 | OCR fallback for scanned PDFs |
| **Pillow** | ≥ 10.0 | Image processing for OCR |
| **TextStat** | ≥ 0.7.3 | Readability scoring (Flesch-Kincaid, Gunning Fog, SMOG) |
| **BERTScore** | ≥ 0.3.13 | Semantic fidelity measurement between original & simplified text |

### TTS (Text-to-Speech)

| Technology | Version | Purpose |
|---|---|---|
| **Google Cloud TTS** | ≥ 2.14 | Neural2 voices with SSML word-level sync (primary) |
| **gTTS** | ≥ 2.5 | Free TTS fallback (no cloud credentials needed) |

### Database

| Technology | Purpose |
|---|---|
| **MongoDB** (via Motor async) | Primary data store |
| Collections: `users`, `documents`, `phonics_sessions`, `reading_sessions`, `annotations`, `audit_log` |

### Reporting

| Technology | Version | Purpose |
|---|---|---|
| **ReportLab** | ≥ 4.0 | PDF report generation |
| **CSV (stdlib)** | - | Educator data export |

---

## 4. All APIs Used

### External APIs

| API | Endpoint / SDK | Purpose | Free Tier |
|---|---|---|---|
| **Google Gemini** | `google.genai` SDK | Text simplification (primary) | ~15 req/min free |
| **Groq** | `api.groq.com/openai/v1/chat/completions` | Text simplification (fallback, Llama 3.1 8B) | ~14,000 req/day free |
| **Google Cloud TTS** | `texttospeech_v1` SDK | Neural2 voice synthesis with SSML | Paid (falls back to gTTS) |
| **Google OAuth 2.0** | OpenID Connect | Social login | Free |
| **Tesseract OCR** | `pytesseract` (local) | OCR for scanned PDFs | Free (local install) |
| **DiceBear Avatars** | `avatars.dicebear.com` | Auto-generated user avatars | Free |
| **Web Speech API** | Browser built-in | Voice recognition for phonics | Free (browser) |

### Internal REST API Endpoints (Backend)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | User registration |
| `POST` | `/api/auth/login` | Public | Login with email/password |
| `POST` | `/api/auth/refresh` | Public | Refresh JWT tokens |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |
| `PUT` | `/api/auth/profile` | Bearer | Update learning profile |
| `POST` | `/api/auth/logout` | Bearer | Logout |
| `GET` | `/api/auth/google` | Public | Google OAuth redirect |
| `GET` | `/api/auth/google/callback` | Public | Google OAuth callback |
| `POST` | `/api/text/simplify` | Bearer | Simplify text or PDF (Form data) |
| `POST` | `/api/text/simplify/json` | Bearer | Simplify text (JSON body) |
| `GET` | `/api/text/documents` | Bearer | List user documents |
| `GET` | `/api/text/documents/{id}` | Bearer | Get single document |
| `POST` | `/api/tts/synthesize` | Bearer | Text-to-speech with word sync |
| `POST` | `/api/tts/synthesize/export` | Bearer | Export MP3 file |
| `GET` | `/api/phonics/levels` | Bearer | Get phonics levels |
| `GET` | `/api/phonics/exercises` | Bearer | Get exercises for a level |
| `GET` | `/api/phonics/progress` | Bearer | Get user's phonics progress |
| `POST` | `/api/phonics/submit` | Bearer | Submit phonics exercise |
| `GET` | `/api/phonics/weekly-report` | Educator+ | Weekly phonics report |
| `POST` | `/api/analytics/reading-session` | Bearer | Record reading session |
| `GET` | `/api/analytics/recent` | Bearer | Recent reading sessions |
| `GET` | `/api/analytics/trends` | Bearer | 30/90-day reading trends |
| `GET` | `/api/analytics/benchmark` | Bearer | Grade-appropriate WPM benchmark |
| `GET` | `/api/analytics/recommendations` | Bearer | Content difficulty recommendation |
| `GET` | `/api/analytics/export/csv` | Educator+ | Export reading data as CSV |
| `GET` | `/api/admin/users` | Admin | List all users |
| `GET` | `/api/admin/students` | Educator+ | List all students |
| `POST` | `/api/admin/users` | Admin | Create user |
| `PUT` | `/api/admin/users/{id}` | Admin | Update user |
| `DELETE` | `/api/admin/users/{id}` | Admin | Delete user |
| `GET` | `/api/admin/health` | Admin | System health check |
| `GET` | `/api/admin/usage` | Admin | Usage analytics |
| `POST` | `/api/admin/bulk/simplify` | Admin | Bulk text simplification |
| `GET` | `/api/admin/audit-log` | Admin | View audit log |
| `GET` | `/api/annotations` | Bearer | List/search annotations |
| `POST` | `/api/annotations` | Bearer | Create annotation |
| `GET` | `/api/annotations/{id}` | Bearer | Get annotation |
| `PUT` | `/api/annotations/{id}` | Bearer | Update annotation |
| `DELETE` | `/api/annotations/{id}` | Bearer | Delete annotation |

---

## 5. Prerequisites & Requirements

### Software Requirements

| Software | Required For | Installation |
|---|---|---|
| **Python 3.10+** | Backend | `python.org` |
| **Node.js 18+** | Frontend | `nodejs.org` |
| **MongoDB 6+** | Database | `mongodb.com/try/download/community` |
| **Tesseract OCR** | PDF OCR feature | `github.com/UB-Mannheim/tesseract/wiki` (Windows) |
| **Git** | Version control | `git-scm.com` |

### API Keys Required

| Key | Where to Get | Required? |
|---|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) | Recommended (primary simplifier) |
| `GROQ_API_KEY` | [Groq Console](https://console.groq.com) | Recommended (fallback simplifier) |
| `GOOGLE_CLIENT_ID` + `SECRET` | [Google Cloud Console](https://console.cloud.google.com) | Optional (for Google OAuth login) |
| Google Cloud TTS credentials | Google Cloud Console | Optional (falls back to gTTS) |

---

## 6. Steps to Publish on GitHub

### 🔴 Pre-Publication Checklist (DO THIS FIRST)

#### Step 1: Remove Exposed API Keys
Your `.env` file at `backend/.env` currently contains **real API keys**. These must NEVER be committed.

```bash
# Add .env to root .gitignore (if not already)
echo ".env" >> .gitignore
echo "backend/.env" >> .gitignore
```

> [!CAUTION]
> Your Gemini key and Groq key were previously in the `.env` file. **Rotate/regenerate these keys** if you ever pushed them, as they may be in your git history.

#### Step 2: Clean Up Legacy Code
- The `backend/flaskbackend/` directory contains **legacy Flask code** that's not used. Delete it or document it.
- Remove `backend/package.json` and `backend/package-lock.json` (empty/unused)
- Remove `backend/error.log` (contains runtime errors)

#### Step 3: Create a Root-Level `.gitignore`
Create a proper root `.gitignore`:

```gitignore
# Environment & Secrets
.env
*.env
backend/.env

# Python
__pycache__/
*.pyc
venv/
*.egg-info/

# Node
node_modules/
build/

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Logs
*.log
error.log
```

#### Step 4: Improve the README
Replace the current minimal README with a professional one (see Section 8 below for a recommended README).

#### Step 5: Stage All Changes & Commit

```bash
cd C:\Users\Aryan\OneDrive\Desktop\ReadEase

# Create root .gitignore first (see Step 3)
# Then:
git add -A
git commit -m "feat: complete ReadEase platform with AI simplification, TTS, phonics, analytics & admin"
```

### 🟢 Publishing Steps

```bash
# 1. Create a new repository on GitHub (do NOT initialize with README)
#    Go to: https://github.com/new
#    Name: ReadEase
#    Description: "AI-powered adaptive reading platform for dyslexia support"
#    Visibility: Public
#    Do NOT add README, .gitignore, or license (you already have them)

# 2. Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/ReadEase.git
git branch -M main
git push -u origin main

# 3. Verify on GitHub
# Visit https://github.com/YOUR_USERNAME/ReadEase
```

### Post-Publishing
1. **Add a LICENSE** — MIT is standard for portfolio projects
2. **Add screenshots** — Put them in a `/docs/screenshots/` folder and reference in README
3. **Set repo topics** — Add tags like: `react`, `fastapi`, `mongodb`, `dyslexia`, `accessibility`, `ai`, `tts`
4. **Pin the repo** on your GitHub profile

---

## 7. Detailed Viva Q&A Document

### Q1: What is ReadEase?
**A:** ReadEase is an AI-powered adaptive reading platform designed specifically for people with dyslexia. It simplifies complex text using large language models (Gemini/Llama), provides text-to-speech with word-level synchronization, phonics assessment modules, and curated accessibility tools like reading rulers, syllable splitting, and OpenDyslexic font support.

### Q2: What is the Frontend? What technologies are used?
**A:** The frontend is a **Single Page Application (SPA)** built with:
- **React 18** — Component-based UI library
- **Vite** — Next-generation build tool (faster than Webpack/CRA)
- **Redux Toolkit** — Centralized state management for user auth, UI preferences, and documents
- **Axios** — HTTP client with JWT interceptors for automatic token refresh
- **React Router DOM v5** — Client-side page routing
- **Vanilla CSS with CSS Variables** — Custom glassmorphism design system (no Tailwind)

The frontend communicates with the backend via REST API calls over HTTP. In development, Vite proxies `/api` requests to the FastAPI backend at port 8000.

### Q3: What is the Backend? What technologies are used?
**A:** The backend is a **RESTful API server** built with:
- **FastAPI** — Modern async Python framework with automatic OpenAPI documentation
- **Motor** — Async MongoDB driver (built on PyMongo)
- **Pydantic v2** — Request/response validation with type safety
- **JWT (RS256)** — Stateless authentication using RSA-signed JSON Web Tokens
- **Argon2id** — Memory-hard password hashing algorithm (state-of-the-art, more secure than bcrypt)
- **SlowAPI** — Rate limiting middleware (100 req/min per IP)

The backend runs on **Uvicorn** (ASGI server) and provides 35+ REST API endpoints.

### Q4: What is the Database? What collections exist?
**A:** The database is **MongoDB**, a NoSQL document database. It's accessed asynchronously via the Motor driver. The database (`readease_db`) contains these collections:

| Collection | Purpose | Key Fields |
|---|---|---|
| `users` | User accounts & learning profiles | email, password_hash, role, dyslexia_type, grade, preferences |
| `documents` | Simplified text documents | original, simplified, readability metrics, semantic_score |
| `reading_sessions` | Reading speed tracking | user_id, document_id, wpm, duration_seconds |
| `phonics_sessions` | Phonics exercise results | user_id, level, accuracy, score |
| `annotations` | User notes with full-text search | note_name, note_content, document_id, position |
| `audit_log` | Admin action logging | admin_id, action, details, timestamp |

**Indexes created on startup:**
- Unique index on `users.email`
- Sparse index on `users.google_id`
- Compound indexes on `(user_id, created_at)` for documents, sessions
- Text index on `annotations.content` for full-text search

### Q5: How does Authentication work?
**A:** The system uses a **JWT (JSON Web Token) authentication flow with RS256 (RSA Signature)**:

1. **Registration**: User provides email + password → password is hashed with Argon2id → stored in MongoDB → JWT access+refresh tokens are returned
2. **Login**: Email + password verified → failed attempts tracked → account locked after 5 failures for 15 minutes → on success, JWT pair returned
3. **Token Flow**:
   - Access token: Valid for 24 hours, signed with RSA private key
   - Refresh token: Valid for 7 days, used to get new access tokens
   - Tokens are stored in `localStorage` on the frontend
4. **Axios Interceptors**: Automatically attach Bearer token to every request; on 401, attempt silent token refresh before redirecting to login
5. **Google OAuth**: Alternative login via Google OpenID Connect, with account merging when email matches

### Q6: What is RBAC (Role-Based Access Control)?
**A:** Three user roles exist with hierarchical permissions:

| Role | Access Level |
|---|---|
| **Learner** | Workspace, Profile, Phonics, own analytics |
| **Educator** | Everything Learner has + Student list, CSV export, weekly reports |
| **Admin** | Everything + User CRUD, System health, Usage analytics, Audit log, Bulk operations |

Implemented via `require_role()` dependency in FastAPI that checks the JWT payload's `role` claim. Frontend uses `withAuthorization` HOC to protect routes.

### Q7: How does Text Simplification work?
**A:** A **cascading provider chain** ensures maximum availability:

```
User Input (text or PDF)
        ↓
1. Google Gemini (Primary)
   → gemini-2.0-flash-lite
   → gemini-2.0-flash
   → gemini-1.5-flash
        ↓ (if quota exhausted / error)
2. Groq / Llama 3.1 8B Instant (Fallback)
   → REST API call to api.groq.com
        ↓ (if also fails)
3. Return original text unchanged (Graceful Degradation)
```

**Three simplification levels:**
- **Easy**: Target age 8-10. Very simple words, short sentences
- **Medium**: Middle-school reading level. Replace jargon with plain language
- **Hard**: Slightly more readable. Remove complexity but keep academic tone

After simplification:
- **Readability scores** computed (Flesch-Kincaid Grade, Gunning Fog, SMOG)
- **BERTScore** computed to measure semantic fidelity (target ≥ 95%)
- Document stored in MongoDB with all metrics

### Q8: How does PDF Processing work?
**A:** Two-stage extraction:
1. **PyMuPDF (fitz)**: Primary — extracts text layer from PDFs
2. **Pytesseract OCR**: Fallback — for scanned/image-based PDFs where no text layer exists. Converts each page to PNG, then runs Tesseract OCR

### Q9: How does Text-to-Speech (TTS) work?
**A:** Dual-provider TTS with word-level synchronization:

1. **Google Cloud Neural2 TTS** (Primary):
   - SSML markup with `<mark>` tags for each word
   - Word-level timepoints returned for synchronized highlighting
   - Prosody adjustments: pitch changes on questions, pauses after periods/commas
   - Speaking rate adjustable 0.5x to 3.0x

2. **gTTS** (Fallback — no credentials needed):
   - Uses Google Translate's TTS endpoint
   - Male voice simulated via UK English accent (`tld=co.uk`)
   - Word timepoints approximated at ~160 WPM

Audio is returned as Base64-encoded MP3 with a timepoints array for the frontend to synchronize word highlighting.

### Q10: What is the Phonics Module?
**A:** An interactive assessment system with 5 CEFR-aligned difficulty levels:

| Level | Name | Example |
|---|---|---|
| 1 | Beginner | c-a-t → "cat" |
| 2 | Elementary | sh-ee-p → "sheep" |
| 3 | Intermediate | str-ee-t → "street" |
| 4 | Upper | com-pre-hen-sion → "comprehension" |
| 5 | Advanced | pho-ne-mic → "phonemic" |

- Uses **Web Speech API** for voice recognition (user speaks the word)
- Accuracy scored with normalized character matching
- 80% accuracy threshold to advance levels
- Daily session limit: 3 sessions per day
- Educators can pull weekly aggregate reports

### Q11: What is the Analytics Dashboard?
**A:** Tracks and visualizes reading performance:
- **WPM Tracking**: Words per minute per session, computed server-side
- **30/90-day Trends**: Aggregated via MongoDB aggregation pipeline
- **Grade Benchmarking**: User's avg WPM compared against age-appropriate norms (e.g., Grade 5 = 140 WPM)
- **Recommendations**: Auto-suggests simplification level based on reading speed
- **CSV Export**: Educators can download reading data for offline analysis

### Q12: What is the Admin Console?
**A:** A protected management interface (Admin role only):
- **User CRUD**: Create, read, update, delete users
- **System Health**: MongoDB ping check, timestamp
- **Usage Analytics**: Total users, documents, sessions, 7-day active users
- **Bulk Simplification**: Upload a text file → simplify up to 50 texts at once
- **Audit Log**: Timestamped record of all admin actions (who did what, when)

### Q13: What are the Accessibility Features?
**A:** ReadEase is designed for cognitive accessibility:

| Feature | How It Works |
|---|---|
| **OpenDyslexic Font** | Heavy-bottomed font that reduces letter confusion |
| **Reading Ruler** | Movable horizontal focus strip that dims surrounding text |
| **Syllable Splitting** | Breaks words into syllable dots (e.g., `com·put·er`) |
| **Phonics Highlighting** | Color-codes phoneme groups (ch, sh, th, ea, ou) |
| **Themes** | Cream (best for dyslexia), Pastel, Dark/High-Contrast |
| **Zoom Control** | Adjustable font size multiplier |
| **Line & Letter Spacing** | Customizable spacing for readability |
| **Word-Level TTS Sync** | Highlights each word as it's spoken |

### Q14: What Python modules/libraries are required?
**A:** Key Python packages (from `requirements_fastapi.txt`):

| Package | Purpose |
|---|---|
| `fastapi` | Web framework |
| `uvicorn[standard]` | ASGI server |
| `motor`, `pymongo` | MongoDB async/sync drivers |
| `pydantic`, `pydantic-settings` | Data validation & config |
| `python-jose[cryptography]` | JWT tokens |
| `argon2-cffi` | Password hashing |
| `python-multipart` | File upload handling |
| `slowapi` | Rate limiting |
| `authlib` | OAuth integration |
| `httpx` | Async HTTP client |
| `cryptography` | RSA key generation |
| `pymupdf` | PDF processing |
| `pytesseract` | OCR |
| `google-generativeai` | Gemini AI SDK |
| `bert-score` | Semantic similarity |
| `textstat` | Readability metrics |
| `Pillow` | Image processing |
| `gTTS` | Fallback TTS |
| `google-cloud-texttospeech` | Neural2 TTS |
| `reportlab` | PDF report generation |
| `requests` | HTTP calls to Groq API |

### Q15: What npm modules are required?
**A:** Key frontend packages (from `package.json`):

| Package | Purpose |
|---|---|
| `react`, `react-dom` | UI framework |
| `@reduxjs/toolkit`, `react-redux` | State management |
| `react-router-dom` | Routing |
| `axios` | API calls |
| `framer-motion` | Animations |
| `react-hook-form` | Form handling |
| `react-icons` | Icons |
| `react-speech-recognition` | Voice input |
| `syllable` | Syllable counting |
| `he` | HTML entity encoding |
| `react-helmet-async` | SEO management |
| `swiper` | Carousel UI |
| `immer` | Immutable state updates |
| `@fontsource/opendyslexic` | OpenDyslexic font |
| `@fontsource/inter`, `@fontsource/poppins` | UI fonts |
| `vite`, `@vitejs/plugin-react` | Build tooling (dev) |

### Q16: What is the Architecture / How do Frontend and Backend communicate?

**A:**
```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  React 18 + Vite (Port 3000)                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │
│  │ Pages    │  │ Slices   │  │ Services │  │ Components │ │
│  │ (11)     │  │ (Redux)  │  │ (API)    │  │ (21)       │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────────┘ │
│       │              │             │                        │
│       └──────────────┴─────────────┘                        │
│                      │  Axios + JWT Bearer                  │
│                      ▼                                      │
│         Vite Dev Proxy: /api → localhost:8000               │
└─────────────────────────────────────────────────────────────┘
                       │ HTTP REST (JSON)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                              │
│  FastAPI + Uvicorn (Port 8000)                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │
│  │ Routers  │  │ Services │  │ Core     │  │ Models/    │ │
│  │ (7)      │  │ (NLP/AI) │  │ (DB,JWT) │  │ Schemas    │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────────┘ │
│       │              │             │                        │
│       └──────────────┴─────────────┘                        │
│                      │                                      │
└──────────────────────┼──────────────────────────────────────┘
                       │
          ┌────────────┼────────────────┐
          ▼            ▼                ▼
   ┌───────────┐ ┌──────────┐  ┌──────────────┐
   │  MongoDB  │ │ Gemini / │  │ Google TTS / │
   │  (Motor)  │ │ Groq API │  │ gTTS         │
   └───────────┘ └──────────┘  └──────────────┘
```

**Data Flow (Example: Text Simplification):**
1. User pastes text in React `<textarea>` → clicks "Simplify"
2. Redux thunk `simplifyText()` dispatches Axios POST to `/api/text/simplify/json`
3. Axios interceptor attaches JWT Bearer token
4. Vite proxy forwards to FastAPI at port 8000
5. FastAPI validates token → extracts user → calls `simplify_text()` service
6. Service tries Gemini → if quota exhausted → tries Groq → if fails → returns original
7. After simplification: computes readability + BERTScore → stores in MongoDB
8. Returns JSON response to frontend
9. Redux updates `documents` slice → React re-renders with dual-pane view

### Q17: What is the folder structure?

```
ReadEase/
├── backend/
│   ├── core/
│   │   ├── config.py          ← App settings from .env (Pydantic)
│   │   ├── database.py        ← MongoDB async connection + index creation
│   │   └── security.py        ← JWT RS256, Argon2id hashing
│   ├── models/
│   │   └── user.py            ← User document schema for MongoDB
│   ├── schemas/
│   │   ├── auth.py            ← Pydantic request/response models
│   │   └── text.py            ← Text processing schemas
│   ├── routers/
│   │   ├── auth.py            ← Login, register, OAuth, profile (REQ 1-5)
│   │   ├── text.py            ← Simplification, PDF, documents (REQ 6-10)
│   │   ├── tts.py             ← Text-to-speech, MP3 export (REQ 11-15)
│   │   ├── phonics.py         ← Phonics assessment (REQ 16-20)
│   │   ├── analytics.py       ← Reading trends, benchmarks (REQ 21-25)
│   │   ├── admin.py           ← Admin console, audit log (REQ 26-30)
│   │   └── annotations.py     ← Notes with full-text search
│   ├── services/
│   │   └── text_processing.py ← AI simplification, OCR, readability, BERTScore
│   ├── dependencies.py        ← Auth middleware, role guards
│   ├── main.py                ← FastAPI app initialization, middleware, routers
│   ├── requirements_fastapi.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/        ← 21 reusable components
│   │   │   ├── DyslexiaEngines/   ← Syllable & phonics processors
│   │   │   ├── DyslexiaToolbar/   ← Accessibility controls
│   │   │   ├── TTSPlayer/         ← Audio player with word sync
│   │   │   ├── Header/            ← Navigation bar
│   │   │   ├── Layout/            ← Page wrapper
│   │   │   ├── FullscreenBar/     ← Fullscreen toolbar
│   │   │   ├── Notes/             ← Annotations component
│   │   │   └── hoc/               ← withAuthorization HOC
│   │   ├── pages/             ← 11 page components
│   │   │   ├── Home/              ← Landing page
│   │   │   ├── Login/ & Register/ ← Auth pages
│   │   │   ├── ReadingWorkspace/  ← Core dual-pane reader
│   │   │   ├── Profile/          ← Learning dashboard & settings
│   │   │   ├── PhonicsPortal/    ← Phonics assessment
│   │   │   ├── AnalyticsDashboard/ ← Educator analytics
│   │   │   ├── AdminConsole/     ← Admin panel
│   │   │   └── LearningArea/     ← Learning hub
│   │   ├── slices/            ← Redux state slices
│   │   │   ├── userSlice.jsx     ← Auth state
│   │   │   ├── documentsSlice.jsx ← Documents state
│   │   │   ├── uiSlice.jsx      ← UI preferences (theme, font, ruler)
│   │   │   └── ttfSlice.jsx     ← TTS state
│   │   ├── services/          ← API service layer
│   │   │   ├── api.jsx          ← Axios instance + interceptors
│   │   │   ├── text.jsx         ← Text API calls
│   │   │   ├── tts.jsx          ← TTS API calls
│   │   │   └── user.jsx         ← User API calls
│   │   ├── store.jsx          ← Redux store configuration
│   │   ├── App.jsx            ← Root component with routing
│   │   └── App.css            ← Design system (themes, glass, utilities)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README_ReadEase.md
```

### Q18: What is Glassmorphism? Why use it?
**A:** Glassmorphism is a modern UI design trend characterized by:
- Semi-transparent backgrounds (`rgba(255,255,255,0.5)`)
- Frosted glass blur effect (`backdrop-filter: blur(12px)`)
- Subtle borders and shadows
- Clean, layered visual hierarchy

It's used in ReadEase because:
1. Reduces visual clutter — important for dyslexic users
2. Creates soft, non-jarring visual transitions
3. Works well with multiple themes (cream, pastel, dark)
4. Looks modern and premium in a portfolio

### Q19: How does the Reading Ruler work?
**A:** The reading ruler is a CSS-based focus aid:
1. A fixed `<div>` overlay covers the entire viewport (`position: fixed; z-index: 9999`)
2. Inside, a "hole" div represents the readable strip
3. The hole uses `box-shadow: 0 0 0 9999px rgba(0,0,0,0.55)` to dim everything outside
4. `mousemove` events update the hole's `top` position via `requestAnimationFrame` for smooth 60fps tracking
5. Configurable height via Redux state
6. Separate instances for normal view and fullscreen mode

### Q20: What security measures are implemented?
**A:**

| Security Feature | Implementation |
|---|---|
| Password Hashing | Argon2id (64MB memory, 3 iterations, 4 parallelism) |
| JWT Signing | RS256 (RSA 2048-bit key pair, not symmetric HS256) |
| Account Lockout | 5 failed attempts → 15 min lockout |
| Rate Limiting | 100 requests/minute per IP (SlowAPI) |
| CORS | Whitelisted origins only (localhost:3000) |
| Input Validation | Pydantic schema enforcement on all endpoints |
| File Size Limits | 50MB max PDF upload |
| Token Refresh | Automatic silent refresh on 401 via Axios interceptors |
| Session Middleware | Starlette SessionMiddleware for OAuth |
| Self-Delete Protection | Admin cannot delete own account |

### Q21: What is the difference between SPA and MPA?
**A:** ReadEase is a **Single Page Application (SPA)**:
- Only one `index.html` is served
- React Router handles client-side navigation without full page reloads
- Content is dynamically swapped via JavaScript
- API calls fetch data asynchronously (JSON)
- Benefits: Faster navigation, better UX, reduced server load

### Q22: Why MongoDB over SQL?
**A:**
- **Schema flexibility**: User profiles have many optional fields; MongoDB's document model handles this naturally
- **JSON-native**: Frontend & backend both work with JSON; MongoDB stores BSON (binary JSON) — zero impedance mismatch
- **Async support**: Motor driver provides native async operations, perfect for FastAPI
- **Full-text search**: Built-in text indexes for annotation search without needing Elasticsearch
- **Aggregation pipeline**: Complex analytics (WPM trends, weekly reports) computed server-side efficiently

### Q23: What is FastAPI? Why use it over Flask/Django?
**A:**
- **Async-first**: Native `async/await` support vs Flask's synchronous model
- **Auto documentation**: Generates OpenAPI docs at `/docs` (Swagger) and `/redoc` automatically
- **Type safety**: Pydantic integration validates every request/response at runtime
- **Performance**: One of the fastest Python web frameworks (on par with Go/Node.js)
- **Modern Python**: Uses type hints, dataclasses, and Python 3.10+ features

### Q24: How is state managed on the frontend?
**A:** Using **Redux Toolkit** with 4 slices:

| Slice | State | Key Actions |
|---|---|---|
| `userSlice` | email, name, role, authenticated | login, register, logout, authenticate |
| `documentsSlice` | documents array, currentDocument, status | fetchDocuments, fetchDocument, simplifyText, simplifyPdf |
| `uiSlice` | theme, font, zoom, ruler, syllableMode, phonicsMode | toggle actions for accessibility controls |
| `ttfSlice` | TTS-related state | TTS configuration |

Async operations use `createAsyncThunk` for clean loading/success/error state handling.

### Q25: What are some potential improvements?
**A:**
1. **Add unit tests** — pytest for backend, Jest + React Testing Library for frontend
2. **Docker support** — Dockerfile + docker-compose for one-command setup
3. **CI/CD pipeline** — GitHub Actions for automated testing and deployment
4. **Error boundaries** — React error boundaries for graceful crash handling
5. **Pagination** — Cursor-based pagination for large document lists
6. **Caching** — Redis cache for frequently accessed documents
7. **WebSocket** — Real-time TTS streaming instead of full audio download
8. **PWA support** — Service worker for offline reading
9. **i18n** — Multi-language support
10. **Mobile responsive** — Improve mobile layout

---

## 8. Recommended Professional README

> [!TIP]
> Replace your current `README_ReadEase.md` with the content in the [Recommended README](#) section for maximum GitHub impact. Include screenshots from your `/snapshots/` folder.

Key elements a good README should have:
- Logo/banner image
- One-line description + badges (Python version, License, etc.)
- Screenshots (2-3 of the main UI)
- Feature list with emojis
- Architecture diagram
- Full setup guide (backend + frontend + MongoDB)
- Environment variables table
- API documentation link (FastAPI auto-docs)
- Tech stack with icons
- Contributing guide
- License

---

## 9. Summary Scorecard

| Category | Rating | Verdict |
|---|---|---|
| **GitHub Worthiness** | ⭐⭐⭐⭐ | Publish it — after cleanup |
| **Resume Value** | ⭐⭐⭐⭐⭐ | Exceptional talking points |
| **Viva Readiness** | ⭐⭐⭐⭐ | This document covers everything |
| **Code Quality** | ⭐⭐⭐ | Good structure, needs tests |
| **Feature Depth** | ⭐⭐⭐⭐⭐ | 30+ endpoints, 11 pages, 21 components, 3 AI providers |
| **Security** | ⭐⭐⭐⭐ | RS256 + Argon2id is industry-grade |
| **Overall** | **7.5/10** | Strong portfolio project with real substance |

> [!IMPORTANT]
> **Bottom line**: This is significantly better than 90% of student/portfolio projects. The AI integration, security depth, and accessibility focus make it genuinely impressive. Clean it up, push it, and showcase it proudly.
