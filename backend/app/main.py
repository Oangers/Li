from typing import Literal

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from .agent import JapaneseChatAgent, Mode
from .voice import transcribe, synthesize

app = FastAPI(title="日本語チャットエージェント API", version="1.0.0")

# Allow the Next.js dev server to call the API directly during development.
# In production with Docker the frontend proxies via Next.js rewrites so CORS
# is not strictly required, but keeping it here is harmless.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = JapaneseChatAgent()


# ── Request / Response models ─────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"
    mode: Mode = "conversation"


class ChatResponse(BaseModel):
    reply: str
    session_id: str


class TTSRequest(BaseModel):
    text: str
    voice: str = "ja-JP-NanamiNeural"


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="message must not be empty")
    reply = agent.chat(req.message, req.session_id, req.mode)
    return ChatResponse(reply=reply, session_id=req.session_id)


@app.post("/reset")
def reset(session_id: str = "default", mode: Mode = "conversation"):
    agent.reset(session_id, mode)
    return {"status": "ok"}


@app.post("/voice/transcribe")
async def voice_transcribe(file: UploadFile = File(...), language: str = "ja"):
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="empty audio file")
    text = await transcribe(audio_bytes, language)
    return {"text": text}


@app.post("/voice/synthesize")
async def voice_synthesize(req: TTSRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="text must not be empty")
    audio_bytes = await synthesize(req.text, req.voice)
    return Response(content=audio_bytes, media_type="audio/mpeg")
