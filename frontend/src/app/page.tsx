"use client";

import { useState, useCallback, useRef } from "react";
import ChatWindow from "@/components/ChatWindow";
import ModeToggle from "@/components/ModeToggle";
import VoiceButton from "@/components/VoiceButton";
import {
  sendMessage,
  transcribeAudio,
  synthesizeSpeech,
  resetSession,
} from "@/lib/api";
import type { Message, Mode } from "@/types";

export default function Home() {
  const [mode, setMode] = useState<Mode>("conversation");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionId = useRef(crypto.randomUUID());

  // Core send logic shared by text submit and voice input
  const doChat = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const { reply } = await sendMessage(text, sessionId.current, mode);
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: "assistant", content: reply },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: "エラーが発生しました。もう一度お試しください。",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [mode]
  );

  const handleSubmit = useCallback(() => {
    if (loading || !input.trim()) return;
    doChat(input);
  }, [loading, input, doChat]);

  const handleVoiceResult = useCallback(
    async (blob: Blob) => {
      if (loading) return;
      setLoading(true);
      try {
        const text = await transcribeAudio(blob);
        if (text.trim()) {
          setMessages((prev) => [
            ...prev,
            { id: crypto.randomUUID(), role: "user", content: text },
          ]);
          const { reply } = await sendMessage(text, sessionId.current, mode);
          setMessages((prev) => [
            ...prev,
            { id: crypto.randomUUID(), role: "assistant", content: reply },
          ]);
        }
      } catch {
        // Voice errors are silent to avoid disrupting UX
      } finally {
        setLoading(false);
      }
    },
    [loading, mode]
  );

  const handleModeChange = useCallback(
    (newMode: Mode) => {
      if (newMode === mode) return;
      setMode(newMode);
      setMessages([]);
      resetSession(sessionId.current, newMode);
    },
    [mode]
  );

  const handlePlayTTS = useCallback(async (text: string) => {
    try {
      const audioData = await synthesizeSpeech(text);
      const blob = new Blob([audioData], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.play();
      audio.onended = () => URL.revokeObjectURL(url);
    } catch {
      // silent
    }
  }, []);

  return (
    <main className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <h1 className="text-lg font-bold text-gray-800 dark:text-white tracking-wide">
          🇯🇵 日本語チャット
        </h1>
        <ModeToggle mode={mode} onChange={handleModeChange} />
      </header>

      {/* Messages */}
      <ChatWindow
        messages={messages}
        loading={loading}
        mode={mode}
        onPlayTTS={handlePlayTTS}
      />

      {/* Input bar */}
      <footer className="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
          <VoiceButton onResult={handleVoiceResult} disabled={loading} />
          <input
            className="flex-1 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={
              mode === "conversation"
                ? "日本語でメッセージを入力..."
                : "日本語か中文で入力..."
            }
            disabled={loading}
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-full font-medium text-sm transition-colors"
          >
            送信
          </button>
        </div>
      </footer>
    </main>
  );
}
