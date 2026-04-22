import os
import tempfile
from typing import Optional

import edge_tts

# Lazy-loaded Whisper model to avoid slow startup
_whisper_model = None


def _get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        from faster_whisper import WhisperModel
        # "base" model (~150MB) offers a good speed/accuracy balance for Japanese.
        # Change to "small" or "medium" for higher accuracy.
        _whisper_model = WhisperModel("base", device="cpu", compute_type="int8")
    return _whisper_model


async def transcribe(audio_bytes: bytes, language: str = "ja") -> str:
    """Convert speech audio bytes to text using faster-whisper."""
    model = _get_whisper_model()

    # Write to a temporary file; faster-whisper requires a file path
    suffix = ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        segments, _ = model.transcribe(tmp_path, language=language, beam_size=5)
        text = "".join(seg.text for seg in segments).strip()
        return text
    finally:
        os.unlink(tmp_path)


async def synthesize(text: str, voice: str = "ja-JP-NanamiNeural") -> bytes:
    """Convert text to speech using edge-tts (Microsoft Neural Voices).

    Japanese voices:
      - ja-JP-NanamiNeural  (female, natural)
      - ja-JP-KeitaNeural   (male)
    """
    communicate = edge_tts.Communicate(text, voice)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            chunks.append(chunk["data"])
    return b"".join(chunks)
