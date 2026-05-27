# ReadEase — Comprehensive Project Report

### AI-Powered Adaptive Reading & Dyslexia Support Platform

---

## 👥 Project Team Details

- **Aryan Dubey** — Enrollment No: **EN23EL301022** (Specialization: Accessibility Tools, OCR Engine & Security Integrations)
- **Parth Tiwari** — Enrollment No: **EN23CS301718** (Specialization: Frontend UX, State Management & Routing Architecture)
- **Paras Tiwari** — Enrollment No: **EN23CS301712** (Specialization: AI Pipeline, Readability Math Models & TTS Engine)

---

## 1. Executive Summary & Abstract

Dyslexia is a neurodevelopmental difference that affects reading, spelling, and text processing. Individuals with dyslexia face challenges due to visual crowding, letter reversals, and phoneme-to-grapheme mapping difficulties. Traditional assistive reading tools are often static, failing to adapt to a reader's specific grade level or cognitive profile.

**ReadEase** is a full-stack, AI-powered reading companion designed to solve this problem. It integrates state-of-the-art NLP models (Google Gemini and Llama 3.1) with real-time accessibility engines. The application features a **Dual-Pane Adaptive Reading Workspace**, an **Interactive Phonics Portal**, and an **Educator Analytics Platform**. 

Key achievements of the project include:
- A cascading AI model architecture ensuring high availability and seamless fallback.
- State-of-the-art security including Argon2id password hashing, RS256 asymmetric JWT tokens, account lockout controls, and endpoint rate limits.
- Screen focus tools (Reading Ruler) operating at 60fps, typographic filters (OpenDyslexic font support), and syllable splitting rules.
- Speech analysis (Web Speech API) checking phonological performance for children learning to read.

---

## 2. High-Level Architecture & Communication Flow

ReadEase utilizes a decoupled Single Page Application (SPA) architecture. The client application (React) runs independently and communicates with the backend REST server (FastAPI) via JSON payloads over HTTP.

### System Architecture Diagram

```mermaid
graph TD
    subgraph Client [Frontend SPA - React & Vite]
        UI[Glassmorphic UI Views]
        Redux[Redux Toolkit State]
        Axios[Axios Interceptors]
        Ruler[Reading Ruler Engine]
        Phoneme[Phonics Speech Input]
    end

    subgraph Server [Backend API - FastAPI & Uvicorn]
        Route[REST API Router]
        Auth[Auth & RBAC Middleware]
        Rate[SlowAPI Rate Limiter]
        NLP[NLP Services]
        OCR[Tesseract OCR Engine]
        TTS[Neural TTS Engine]
    end

    subgraph Database [MongoDB Document Store]
        DB[(readease_db)]
    end

    subgraph AI [External API Layer]
        Gemini[Google Gemini API]
        Groq[Groq Llama 3.1 API]
        GCloudTTS[Google Cloud TTS]
    end

    %% Communications
    UI <--> Redux
    Redux --> Axios
    Axios -- JWT Bearer over HTTPS --> Rate
    Rate --> Auth
    Auth --> Route
    Route --> DB
    Route --> NLP
    Route --> OCR
    Route --> TTS
    NLP -- Primary --> Gemini
    NLP -- Fallback --> Groq
    TTS -- Primary --> GCloudTTS
```

---

## 3. Database Design & Collections Schema

We chose **MongoDB** for its document-oriented schema flexibility (essential for custom user profiles) and high-performance async driver (Motor). The database `readease_db` contains six primary collections.

### 1. `users` Collection
Stores user accounts, authentication audit states, and granular cognitive accessibility profiles.
```json
{
  "_id": "ObjectId",
  "email": "learner@readease.com",
  "password_hash": "$argon2id$v=19$m=65536,t=3,p=4$...",
  "role": "Learner | Educator | Admin",
  "failed_attempts": 0,
  "locked_until": null,
  "refresh_tokens": [
    { "id": "token_id_string", "token": "JWT_refresh_token" }
  ],
  "name": "Learner User",
  "profile_picture": "https://avatars.dicebear.com/...",
  "dyslexia_type": "phonological | surface | rapid_naming",
  "learning_capacity": "developing",
  "preferred_font": "OpenDyslexic | Inter | Poppins",
  "preferred_simplification_level": "Easy | Medium | Hard",
  "tts_speed": 1.0,
  "tts_voice": "female | male",
  "accessibility_zoom": 1.0,
  "dark_mode": false,
  "grade": 5,
  "weekly_goal_docs": 3,
  "weekly_goal_wpm": 100,
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

### 2. `documents` Collection
Stores the original texts, the simplified output, and mathematical reading difficulty metrics.
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "title": "Document Title",
  "original": "Original complex text...",
  "simplified": "Simplified processed text...",
  "readability_metrics": {
    "flesch_kincaid_grade": 4.5,
    "gunning_fog": 5.1,
    "smog_index": 4.2
  },
  "semantic_score": 0.985,
  "created_at": "ISODate"
}
```

### 3. `reading_sessions` Collection
Logs user reading durations to calculate reading speeds.
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "document_id": "ObjectId",
  "wpm": 125,
  "duration_seconds": 180,
  "created_at": "ISODate"
}
```

### 4. `phonics_sessions` Collection
Keeps track of verbal phoneme assessment answers.
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "level": 1,
  "accuracy": 0.85,
  "score": 85,
  "created_at": "ISODate"
}
```

### 5. `annotations` Collection
Permits users to append bookmarks, notes, or highlights directly within the dual-pane workspace.
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "document_id": "ObjectId",
  "note_name": "Note Name",
  "note_content": "Note details...",
  "position": 140,
  "created_at": "ISODate"
}
```

### 6. `audit_log` Collection
Tracks all operations executed by administrators.
```json
{
  "_id": "ObjectId",
  "admin_id": "ObjectId",
  "action": "UPDATE_USER | DELETE_USER | BULK_SIMPLIFY",
  "details": "Details about the admin action",
  "timestamp": "ISODate"
}
```

---

## 4. Frontend Component & State Architecture

The frontend is built using **React 18** and **Vite** for optimized assets compilation. Custom UI components avoid framework bloat by styling with Vanilla CSS and using HSL variables to support dynamic themes (Cream, Pastel, Dark).

### State Management via Redux Toolkit
Global state is divided into four slices:
1. `userSlice`: Handles authentication status, logs, profile edits, and JWT cookie refreshes.
2. `documentsSlice`: Tracks active documents list, active reading workspace nodes, and simplified texts status.
3. `uiSlice`: Controls theme variables, font selection, reading ruler dimensions, and highlighting engines (syllable mode, phonics highlights).
4. `ttfSlice`: Connects properties for the text-to-speech engine playback state.

### Routing & Guard System
Client-side routing is handled via `react-router-dom`. Routes are protected by a High-Order Component (HOC) called `withAuthorization`:
- `PUBLIC_PAGE`: Unrestricted access (Landing, Home).
- `NON_LOGGED_ONLY`: Accessible only to unauthenticated guests (Login, Register).
- `LOGGED_IN_ONLY`: Accessible to authenticated Learners, Educators, and Admins (Workspace, Phonics, Profile).
- `REQUIRE_EDUCATOR`: Restricts access to Educators and Admins (Analytics Dashboard).
- `REQUIRE_ADMIN`: Restricts access strictly to system Administrators (Admin Console).

---

## 5. Backend API & Service Layers

FastAPI acts as the backend routing and security interface. It triggers specialized NLP and media services.

### 1. AI Simplification Service (Cascading Provider Pipeline)
To ensure the application remains functional even when free API quotas are exhausted, we designed a cascading provider chain:
1. **Gemini SDK (Google)**: Sends a structured prompt to `gemini-2.0-flash-lite` containing constraints (sentence length, target age, forbidden vocabulary).
2. **Groq Completions API (Llama 3.1 8B)**: Acts as fallback if the Gemini API key throws a quota or connection exception.
3. **Graceful Degradation**: If all external APIs fail, the service catches the exception and returns the original text unchanged.

### 2. Readability and Fidelity Assessment
Every simplified output is mathematically evaluated:
- **TextStat metrics**: Calculates Flesch-Kincaid Grade level to ensure readability matches the user's settings.
- **BERTScore**: Uses a local model (`roberta-large` semantic embeddings) to compare the simplified text against the original text, ensuring no critical semantic information was lost during translation (aims for $\ge 95\%$ preservation).

### 3. OCR Extraction Service
Using **PyMuPDF**, the backend tries to extract raw text blocks from user-submitted PDF files. For image-only PDFs, it falls back to **Tesseract OCR**, processing each PDF page into a high-contrast image and scanning text blocks.

### 4. Text-To-Speech (TTS) Engine
Generates synthesized audio along with word-level metadata:
- **Google Cloud TTS (Neural2)**: Generates highly realistic audio. The API uses SSML input tags to inject pauses and outputs a word-level timing array.
- **gTTS Fallback**: Local translation API generating base64 audio and approximating word boundaries by calculating standard reading speed constants (~160 WPM).

---

## 6. Verification & Security Protocols

### Cryptographic Security Standards
1. **Argon2id Hashing**: Replaces outdated algorithms (such as MD5 or bcrypt) to hash passwords using memory-hard variables, preventing GPU-accelerated brute-force attacks.
2. **Asymmetric Key Pairs (RS256)**: Tokens are signed with a secure 2048-bit RSA private key stored on the server and verified on endpoints using the public key, preventing token spoofing.
3. **Stateless Access/Refresh Cycle**: Short-lived Access tokens (24h) and long-lived Refresh tokens (7 days) saved in secure structures keep sessions authenticated without requiring constant database lookups.
4. **Brute Force Defense**: Monitors failed logins per email. 5 failures trigger an account lockout for 15 minutes.
5. **SlowAPI Rate Limiter**: Limits client requests to a maximum of 100 requests per minute per IP to prevent Denials of Service (DoS) and API abuse.

---

## 7. Conclusions & Future Work

ReadEase successfully demonstrates how full-stack web applications and AI engines can combine to address digital accessibility. The system is reliable, highly secure, and provides immediate support for individuals with learning differences.

### Future Expansion Areas
1. **WebSocket Streaming**: Streaming TTS audio blocks chunk-by-chunk to improve latency.
2. **Local LLM Hosting**: Deploying a quantized Llama 3 or Mistral model locally to remove dependencies on external APIs entirely.
3. **Progressive Web App (PWA)**: Adding service workers to cache documents and support reading in fully offline settings.
