"use client";

import { useState, useRef, useCallback } from "react";

interface Props {
  onResult: (blob: Blob) => void;
  disabled?: boolean;
}

export default function VoiceButton({ onResult, disabled }: Props) {
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const start = useCallback(async () => {
    if (disabled || recording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onResult(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      alert("マイクへのアクセスが許可されていません。ブラウザの設定を確認してください。");
    }
  }, [disabled, recording, onResult]);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    setRecording(false);
  }, []);

  return (
    <button
      onMouseDown={start}
      onMouseUp={stop}
      onTouchStart={(e) => { e.preventDefault(); start(); }}
      onTouchEnd={stop}
      disabled={disabled}
      aria-label={recording ? "録音中（離すと送信）" : "押して録音"}
      title={recording ? "録音中（離すと送信）" : "押して録音"}
      className={`p-2.5 rounded-full transition-all duration-150 select-none ${
        recording
          ? "bg-red-500 text-white scale-110 shadow-md shadow-red-300 dark:shadow-red-900"
          : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
      } disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      🎤
    </button>
  );
}
