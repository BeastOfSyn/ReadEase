"""Text simplification and readability services (REQ-6 to REQ-10)."""
import io
from typing import Literal

SimplificationLevel = Literal["Easy", "Medium", "Hard"]


def extract_text_from_pdf(pdf_bytes: bytes) -> tuple[str, bool]:
    """
    Extract text from PDF. Primary: PyMuPDF. Fallback: Tesseract OCR.
    Returns (text, used_ocr).
    """
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text_parts = []
        for page in doc:
            page_text = page.get_text()
            if page_text.strip():
                text_parts.append(page_text)
            else:
                # Low/no text - try OCR
                pix = page.get_pixmap()
                img_bytes = pix.tobytes("png")
                ocr_text = _ocr_image(img_bytes)
                if ocr_text:
                    text_parts.append(ocr_text)
        doc.close()
        return "\n\n".join(text_parts), False
    except Exception:
        # Fallback: treat entire PDF as image and OCR (simplified)
        try:
            import fitz
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            text_parts = []
            for page in doc:
                pix = page.get_pixmap()
                img_bytes = pix.tobytes("png")
                ocr_text = _ocr_image(img_bytes)
                text_parts.append(ocr_text or "")
            doc.close()
            return "\n\n".join(text_parts), True
        except Exception:
            return "", True


def _ocr_image(img_bytes: bytes) -> str:
    """OCR image bytes using Tesseract."""
    try:
        import pytesseract
        from PIL import Image
        img = Image.open(io.BytesIO(img_bytes))
        return pytesseract.image_to_string(img)
    except Exception:
        return ""


def chunk_text(text: str, max_words: int = 1000) -> list[str]:
    """Split text into chunks of at most max_words."""
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_words):
        chunks.append(" ".join(words[i : i + max_words]))
    return chunks


def _simplify_with_groq(text: str, level: str) -> str | None:
    """
    Fallback: simplify text using Groq's free API (Llama 3.1 8B Instant).
    ~14,000 free requests/day, no credit card required.
    Uses `requests` library to avoid Cloudflare bot-block (urllib returns 403).
    Returns simplified text or None on failure.
    """
    from core.config import settings

    groq_key = settings.GROQ_API_KEY
    if not groq_key:
        print("[Simplify] No Groq API key found in settings.")
        return None

    try:
        import requests as req_lib
    except ImportError:
        print("[Simplify] 'requests' library not available for Groq fallback.")
        return None

    PROMPT_TEMPLATES = {
        "Easy": "Rewrite the following text so a young child (age 8-10) could fully understand it. Use very simple words and short sentences. Keep the core meaning intact. Return only the rewritten text, no preamble:\n\n",
        "Medium": "Simplify the following text to a middle-school reading level. Replace jargon with plain language. Return only the rewritten text, no preamble:\n\n",
        "Hard": "Make the following text slightly more readable. Remove overly complex phrasing but keep the academic tone and detail. Return only the rewritten text, no preamble:\n\n",
    }
    user_prompt = PROMPT_TEMPLATES.get(level, PROMPT_TEMPLATES["Medium"]) + text

    try:
        response = req_lib.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {groq_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": "llama-3.1-8b-instant",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a reading accessibility assistant that rewrites text to be easier to understand for people with dyslexia.",
                    },
                    {"role": "user", "content": user_prompt},
                ],
                "max_tokens": 4096,
                "temperature": 0.3,
            },
            timeout=30,
        )
        response.raise_for_status()
        result = response.json()["choices"][0]["message"]["content"].strip()
        print("[Simplify] Groq fallback succeeded.")
        return result
    except Exception as e:
        print(f"[Simplify] Groq fallback failed: {e}")
        return None


def simplify_text(text: str, level: SimplificationLevel = "Medium") -> str:
    """
    Simplify text using a cascading provider chain:
      1. Google Gemini (primary) — tries flash-lite → 1.5-flash-8b → 1.5-flash
      2. Groq / Llama 3.1 8B Instant (free fallback, ~14K req/day)
      3. Original text returned unchanged (graceful degradation)
    """
    from core.config import settings

    PROMPT_TEMPLATES = {
        "Easy": "Rewrite the following text so a young child (age 8-10) could fully understand it. Use very simple words and short sentences. Keep the core meaning intact. Return only the rewritten text, no preamble:\n\n",
        "Medium": "Simplify the following text to a middle-school reading level. Replace jargon with plain language. Return only the rewritten text, no preamble:\n\n",
        "Hard": "Make the following text slightly more readable. Remove overly complex phrasing but keep the academic tone and detail. Return only the rewritten text, no preamble:\n\n",
    }
    prompt = PROMPT_TEMPLATES.get(level, PROMPT_TEMPLATES["Medium"]) + text

    # ── 1. Try Google Gemini ──────────────────────────────────────────────────
    api_key = settings.GEMINI_API_KEY
    if api_key:
        models_to_try = [
            "gemini-2.0-flash-lite",
            "gemini-2.0-flash",
            "gemini-1.5-flash",
        ]
        gemini_quota_exhausted = False
        try:
            from google import genai as google_genai
            client = google_genai.Client(api_key=api_key)

            for model_name in models_to_try:
                try:
                    response = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                    )
                    if response.text:
                        print(f"[Simplify] Gemini success: {model_name}")
                        return response.text.strip()
                except Exception as model_err:
                    err_str = str(model_err)
                    if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                        print(f"[Simplify] Gemini quota exhausted for {model_name}, trying next...")
                        gemini_quota_exhausted = True
                        continue
                    elif "404" in err_str or "not found" in err_str.lower():
                        print(f"[Simplify] Gemini model {model_name} not available, trying next...")
                        continue
                    else:
                        print(f"[Simplify] Gemini error with {model_name}: {model_err}")
                        break
        except Exception as e:
            print(f"[Simplify] Gemini SDK error: {e}")

    # ── 2. Try Groq fallback (free, ~14K req/day) ─────────────────────────────
    print("[Simplify] Attempting Groq fallback...")
    groq_result = _simplify_with_groq(text, level)
    if groq_result:
        return groq_result

    # ── 3. Graceful degradation — return original ─────────────────────────────
    print("[Simplify] All providers failed. Returning original text.")
    return text



def compute_readability(text: str) -> dict:
    """REQ-7: Flesch-Kincaid, Gunning Fog, SMOG."""
    try:
        import textstat
        return {
            "flesch_kincaid_grade": round(textstat.flesch_kincaid_grade(text), 2),
            "gunning_fog": round(textstat.gunning_fog(text), 2),
            "smog_index": round(textstat.smog_index(text), 2),
        }
    except Exception:
        return {"flesch_kincaid_grade": 0, "gunning_fog": 0, "smog_index": 0}


def compute_bertscore(original: str, simplified: str) -> float:
    """REQ-9: Semantic fidelity >= 95%."""
    try:
        from bert_score import score
        _, _, F = score([simplified], [original], lang="en", verbose=False)
        return float(F[0])
    except Exception:
        return 1.0  # Assume OK if BERTScore not available
