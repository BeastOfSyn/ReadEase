# ReadEase 📚✨
### AI-Powered Adaptive Reading & Dyslexia Support Platform

ReadEase is a comprehensive, full-stack assistive reading web platform designed specifically for individuals with dyslexia and other cognitive reading challenges. By combining cognitive accessibility guidelines with advanced Natural Language Processing (NLP) and Large Language Models, ReadEase adapts complex texts to individual reading profiles, supports phonetic learning, and provides specialized reading assistance tools.

---

## 🎨 Project Screenshots

### 🌅 Landing Page
![Landing Page](snapshots/landing.png)

### 🔑 Security & Login
![Login Page](snapshots/login.png)

### 📖 Adaptive Reading Workspace (Dual-Pane)
![Reading Workspace](snapshots/workspace.png)

### 🎯 Phonics Assessment Portal
![Phonics Portal](snapshots/phonics.png)

### 📊 Educator Analytics Dashboard
![Educator Analytics](snapshots/analytics.png)

### 🛠️ Admin System Console
![Admin Console](snapshots/admin.png)

---

## 🚀 Features & Functionalities

### 1. Adaptive Reading Workspace (Dual-Pane)
- **AI Text Simplification**: Three readability levels (Easy, Medium, Hard) tailored to individual dyslexia profiles. Utilizes a cascading API structure (Gemini 2.0 Flash Lite ➔ Groq Llama 3.1 ➔ Graceful degradation) to ensure 100% service uptime.
- **OCR Engine**: Fallback OCR processing (Tesseract) to extract reading text from image-based or scanned PDFs up to 50MB.
- **Dyslexia Typography**: Supports OpenDyslexic (heavy-bottom font to reduce letter rotation) along with Inter/Poppins fonts.
- **Custom Spacing & Zoom**: Tailor character, line spacing, and font scale to minimize visual crowding.
- **Interactive Reading Ruler**: Mouse-tracking focus strip with customized height to dim surrounding lines, aiding visual tracking.
- **Syllabification & Phonics Filters**: Color-coded phoneme highlighting and syllable splitting dots (e.g. `com·put·er`) for cognitive word analysis.

### 2. Neural Text-To-Speech (TTS)
- **Synchronized Highlighting**: Real-time playback highlighting words as they are read.
- **Cloud & Local Engines**: Google Cloud Neural2 TTS with SSML prosody adjustments, cascading to a free local engine fallback (gTTS).

### 3. Phonics Assessment Portal
- **Progression Levels**: Five CEFR-aligned difficulty levels (Beginner to Advanced) focusing on phoneme recognition.
- **Voice Recognition Evaluation**: Integrates browser Web Speech API for real-time speech verification, calculating score accuracy using character mapping.
- **Educator Tracking**: Syncs progress back to the database for educators to run weekly reports.

### 4. Educator & Admin Dashboards
- **Student Analytics**: Tracks Words Per Minute (WPM), reading durations, levels, and offers grade-appropriate speed benchmarking. Supports CSV exports of reading logs.
- **User CRUD & Audit Logging**: Admins can manage system users, view real-time health pings, monitor resource usage, run bulk simplification queues, and audit system-wide actions.

### 5. Enterprise-Grade Security
- **Argon2id Hashing**: Secure password hashing with optimized memory costs.
- **RS256 JWT Token Pairs**: Asymmetric cryptographic token signing for secure, stateless authorization.
- **Account Lockout**: 5 failed login attempts lock the account for 15 minutes to counter brute-force attempts.
- **SlowAPI Rate Limiter**: Implemented middleware limiting endpoints to 100 requests/minute per IP address.

---

## 🛠️ Technology Stack & Tools Used

### Frontend
- **React 18.2** (Single Page Application SPA)
- **Vite 8.x** (Fast build automation & dev server)
- **Redux Toolkit 1.9** (Centralized state management)
- **Axios 1.3** (HTTP client with JWT interceptor for token refresh)
- **React Router DOM 5.2** (Client routing)
- **Framer Motion 10.x** & **Swiper 9.x** (Animations & sliders)
- **Vanilla CSS** (Custom glassmorphic utility-first design system)

### Backend
- **FastAPI 0.104.0** (High performance async Python REST API framework)
- **Uvicorn 0.24.0** (ASGI Server)
- **Motor 3.3.0** & **PyMongo 4.6.0** (Async MongoDB drivers)
- **Pydantic v2 & Pydantic Settings** (Data validation & env parsing)
- **python-jose [cryptography]** (RS256 JWT signature verification)
- **Argon2-cffi** (Memory-hard password hashing)
- **Authlib** (OAuth 2.0 Google login)
- **SlowAPI** (Rate limiting middleware)

### AI, NLP, and Media Engines
- **Google Generative AI (Gemini SDK)** & **Groq API** (Llama 3.1 8B completions)
- **PyMuPDF (fitz)** (PDF parser)
- **Pytesseract OCR** (Headless optical character recognition)
- **TextStat** (Flesch-Kincaid & SMOG readability scores)
- **BERTScore** (Semantic preservation scoring)
- **Google Cloud TTS** & **gTTS** (Text-to-speech audio engines)
- **ReportLab** (PDF report generation)

### Database
- **MongoDB 6.0+** (NoSQL Document Store)
  - Collections: `users`, `documents`, `reading_sessions`, `phonics_sessions`, `annotations`, `audit_log`

---

## ⚙️ Installation & Execution Steps

### 1. Prerequisites
Ensure you have the following installed on your system:
- **Node.js 18+** (for frontend)
- **Python 3.10+** (for backend)
- **MongoDB Community Server 6+**
- **Tesseract OCR** (Required only for PDF OCR fallback features)
  - [Download for Windows](https://github.com/UB-Mannheim/tesseract/wiki) (Ensure `tesseract` is added to your environment `PATH`)

---

### 2. Backend Setup (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (cmd/PowerShell):
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the backend dependencies:
   ```bash
   pip install -r requirements_fastapi.txt
   ```
4. Configure your `.env` settings file. Duplicate the `.env.example` file:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your settings:
   ```ini
   MONGODB_URL=mongodb://localhost:27017
   DATABASE_NAME=readease_db
   SECRET_KEY=your-jwt-signing-secret
   FRONTEND_URL=http://localhost:3000
   GEMINI_API_KEY=your-google-ai-studio-gemini-key
   GROQ_API_KEY=your-groq-console-api-key
   ```
5. Run the FastAPI development server:
   ```bash
   python run.py
   ```
   The backend documentation will be accessible at:
   - **Swagger Docs**: `http://localhost:8000/docs`
   - **ReDoc**: `http://localhost:8000/redoc`

---

### 3. Frontend Setup (React + Vite)

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the web app in your browser:
   - URL: `http://localhost:3000/`

---

## 👥 Project Team Members

- **Aryan Dubey** — (EN23EL301022)
- **Parth Tiwari** — (EN23CS301718)
- **Paras Tiwari** — (EN23CS301712)

---

## 📄 License
This project is licensed under the MIT License. See [LICENSE](LICENSE) for more details.
