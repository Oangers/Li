import axios from "axios";
import type { Mode } from "@/types";

// All requests go to Next.js /api/* which is proxied to the backend.
const API = axios.create({ baseURL: "/api" });

export async function sendMessage(
  message: string,
  sessionId: string,
  mode: Mode
): Promise<{ reply: string; session_id: string }> {
  const { data } = await API.post("/chat", {
    message,
    session_id: sessionId,
    mode,
  });
  return data;
}

export async function transcribeAudio(
  blob: Blob,
  language = "ja"
): Promise<string> {
  const form = new FormData();
  form.append("file", blob, "audio.webm");
  const { data } = await API.post(
    `/voice/transcribe?language=${language}`,
    form
  );
  return data.text as string;
}

export async function synthesizeSpeech(
  text: string,
  voice = "ja-JP-NanamiNeural"
): Promise<ArrayBuffer> {
  const { data } = await API.post(
    "/voice/synthesize",
    { text, voice },
    { responseType: "arraybuffer" }
  );
  return data;
}

export async function resetSession(
  sessionId: string,
  mode: Mode
): Promise<void> {
  await API.post(`/reset?session_id=${sessionId}&mode=${mode}`);
}
