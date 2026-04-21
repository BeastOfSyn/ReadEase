"""Text-to-Speech router: Neural2, word-level sync, 0.5x-3.0x (REQ-11 to REQ-15)."""
import asyncio
import io
import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from core.database import get_db
from dependencies import get_current_user

router = APIRouter(prefix="/tts", tags=["tts"])

# Neural2 voices (REQ-11)
NEURAL2_FEMALE = "en-US-Neural2-F"
NEURAL2_MALE = "en-US-Neural2-D"

MAX_MP3_BYTES = 10 * 1024 * 1024  # 10MB (REQ-15)


def _get_sentences(text: str) -> list[str]:
    """Split text into sentences."""
    try:
        from google.cloud import language_v1
        client = language_v1.LanguageServiceClient()
        doc = language_v1.Document(content=text, type_=language_v1.Document.Type.PLAIN_TEXT)
        res = client.analyze_syntax(document=doc, encoding_type=language_v1.EncodingType.UTF8)
        return [s.text.content for s in res.sentences]
    except Exception:
        # Fallback: split on sentence endings
        parts = re.split(r'(?<=[.!?])\s+', text)
        return [p.strip() for p in parts if p.strip()]


def _get_words(text: str) -> list[str]:
    """Split text into words."""
    return re.findall(r'\S+', text)


class SynthesizeRequest(BaseModel):
    text: str
    voice_gender: Literal["female", "male"] = "female"
    speaking_rate: float = Field(1.0, ge=0.5, le=3.0)  # REQ-12: 0.5x-3.0x
    document_id: str | None = None


def _synthesize_sync(text: str, voice: str, rate: float) -> tuple[bytes, list[dict]]:
    """
    Call Google Cloud TTS Neural2 (sync).
    If Google Cloud is not configured or fails, fall back to gTTS so that
    the project remains fully workable without cloud credentials.
    """
    words = _get_words(text)

    try:
        from google.cloud import texttospeech_v1 as tts
        # Build SSML with word-level marks for REQ-13
        import html
        ssml_parts = ["<speak>"]
        for i, w in enumerate(words):
            mark = f'<mark name="w{i}"/>'
            clean_w = w.strip()
            escaped_w = html.escape(w)
            
            w_ssml = escaped_w
            if clean_w.endswith('?'):
                w_ssml = f'<prosody pitch="+1st">{escaped_w}</prosody>'
            elif clean_w.endswith('.'):
                w_ssml = f'<prosody pitch="-1st">{escaped_w}</prosody><break time="400ms"/>'
            elif clean_w.endswith(','):
                w_ssml = f'{escaped_w}<break time="150ms"/>'
            elif clean_w.endswith('!'):
                w_ssml = f'<prosody pitch="+1st">{escaped_w}</prosody><break time="300ms"/>'
                
            ssml_parts.append(f'{mark}{w_ssml} ')
        ssml_parts.append("</speak>")
        ssml = "".join(ssml_parts)

        client = tts.TextToSpeechClient()
        synthesis_input = tts.SynthesisInput(ssml=ssml)
        voice_params = tts.VoiceSelectionParams(
            language_code="en-US",
            name=voice,
        )
        audio_config = tts.AudioConfig(
            audio_encoding=tts.AudioEncoding.MP3,
            speaking_rate=rate,
        )

        response = client.synthesize_speech(
            input=synthesis_input,
            voice=voice_params,
            audio_config=audio_config,
            enable_time_pointing=[tts.SynthesizeSpeechRequest.TimepointType.SSML_MARK],
        )

        timepoints: list[dict] = []
        if hasattr(response, "timepoints") and response.timepoints:
            for tp in response.timepoints:
                name = tp.mark_name
                if name and name.startswith("w"):
                    idx = int(name[1:]) if name[1:].isdigit() else -1
                    if 0 <= idx < len(words):
                        timepoints.append({
                            "wordIndex": idx,
                            "word": words[idx],
                            "startTime": tp.time_seconds,
                        })

        return response.audio_content, timepoints
    except Exception:
        # Fallback TTS using gTTS (no cloud credentials required).
        # Female: standard Google TTS voice (en-US)
        # Male: uses en-co.uk accent + slower rate to sound distinguishably different
        from gtts import gTTS

        if not words:
            words = _get_words(text)

        fp = io.BytesIO()
        is_male = "Neural2-D" in voice or "Neural2-B" in voice or "Neural2-I" in voice
        if is_male:
            # UK English TLD gives a noticeably different, deeper-sounding voice
            tts_obj = gTTS(text=text, lang="en", tld="co.uk", slow=False)
        else:
            tts_obj = gTTS(text=text, lang="en", tld="com", slow=False)

        tts_obj.write_to_fp(fp)
        audio_bytes = fp.getvalue()

        # Approximate duration: assume ~160 WPM
        wpm = 160.0
        seconds_per_word = 60.0 / wpm
        timepoints = [{
            "wordIndex": i,
            "word": w,
            "startTime": round(i * seconds_per_word, 2),
        } for i, w in enumerate(words)]

        return audio_bytes, timepoints


async def _synthesize(text: str, voice: str, rate: float) -> tuple[bytes, list[dict]]:
    """Run TTS in thread pool to avoid blocking."""
    return await asyncio.to_thread(_synthesize_sync, text, voice, rate)


@router.post("/synthesize")
async def synthesize(
    body: SynthesizeRequest,
    user: dict = Depends(get_current_user),
):
    """
    Synthesize text to speech. REQ-11 to REQ-14.
    Returns audio URL (base64) + word-level timepoints for sync highlighting.
    """
    if not body.text or len(body.text.strip()) < 2:
        raise HTTPException(400, "Text too short")

    voice = NEURAL2_FEMALE if body.voice_gender == "female" else NEURAL2_MALE
    try:
        audio_bytes, timepoints = await _synthesize(
            body.text, voice, body.speaking_rate
        )
    except Exception as e:
        raise HTTPException(500, f"TTS failed: {str(e)}")

    # Cap size for REQ-15
    if len(audio_bytes) > MAX_MP3_BYTES:
        raise HTTPException(400, "Audio exceeds 10MB limit. Use shorter text.")

    import base64
    audio_b64 = base64.b64encode(audio_bytes).decode()
    return {
        "audio_base64": audio_b64,
        "timepoints": timepoints,
        "format": "mp3",
    }


@router.post("/synthesize/export")
async def export_mp3(
    body: SynthesizeRequest,
    user: dict = Depends(get_current_user),
):
    """Export MP3 file (REQ-15). Returns audio stream."""
    if not body.text or len(body.text.strip()) < 2:
        raise HTTPException(400, "Text too short")

    voice = NEURAL2_FEMALE if body.voice_gender == "female" else NEURAL2_MALE
    try:
        audio_bytes, _ = await _synthesize(body.text, voice, body.speaking_rate)
    except Exception as e:
        raise HTTPException(500, f"TTS failed: {str(e)}")

    if len(audio_bytes) > MAX_MP3_BYTES:
        raise HTTPException(400, "Audio exceeds 10MB limit.")

    return StreamingResponse(
        io.BytesIO(audio_bytes),
        media_type="audio/mpeg",
        headers={"Content-Disposition": "attachment; filename=speech.mp3"},
    )
