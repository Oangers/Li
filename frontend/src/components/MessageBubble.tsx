"use client";

import type { Message, Mode } from "@/types";

// ── Learning-mode section parsing ────────────────────────────────────────────

interface Section {
  title: string;
  content: string;
}

/** Parse **【title】** sections produced by the learning-mode system prompt. */
function parseSections(content: string): Section[] | null {
  const regex = /\*\*【(.+?)】\*\*\n([\s\S]*?)(?=\n\*\*【|$)/g;
  const sections: Section[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    const body = match[2].trim();
    if (body) sections.push({ title: match[1], content: body });
  }
  return sections.length >= 2 ? sections : null;
}

/** Extract only the Japanese sentence for TTS playback. */
function extractJapaneseText(content: string): string {
  const sections = parseSections(content);
  if (sections) {
    const jp = sections.find((s) => s.title.includes("日本語"));
    if (jp) return jp.content;
  }
  return content;
}

// Section accent colours
const SECTION_STYLE: Record<string, string> = {
  "日本語の返答":
    "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-400",
  "中文解释":
    "bg-green-50 dark:bg-green-900/30 border-l-4 border-green-400",
  "语法・词汇笔记":
    "bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-400",
  "纠错提示":
    "bg-red-50 dark:bg-red-900/30 border-l-4 border-red-400",
};

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  message: Message;
  mode: Mode;
  onPlayTTS: (text: string) => void;
}

export default function MessageBubble({ message, mode, onPlayTTS }: Props) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[70%] bg-blue-600 text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-sm">
          <p className="whitespace-pre-wrap text-sm">{message.content}</p>
        </div>
      </div>
    );
  }

  const sections = mode === "learning" ? parseSections(message.content) : null;

  return (
    <div className="flex justify-start">
      <div className="max-w-[82%] bg-white dark:bg-gray-700 rounded-2xl rounded-bl-sm shadow-sm overflow-hidden">
        {sections ? (
          // Learning mode: render each section with its own accent colour
          <div className="divide-y divide-gray-100 dark:divide-gray-600">
            {sections.map((section, i) => (
              <div
                key={i}
                className={`px-4 py-3 ${SECTION_STYLE[section.title] ?? ""}`}
              >
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                  【{section.title}】
                </p>
                <p className="text-gray-800 dark:text-gray-100 whitespace-pre-wrap text-sm leading-relaxed">
                  {section.content}
                </p>
              </div>
            ))}
          </div>
        ) : (
          // Conversation mode: plain text
          <div className="px-4 py-3">
            <p className="text-gray-800 dark:text-gray-100 whitespace-pre-wrap text-sm leading-relaxed">
              {message.content}
            </p>
          </div>
        )}

        {/* TTS play button */}
        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-600 flex justify-end">
          <button
            onClick={() => onPlayTTS(extractJapaneseText(message.content))}
            className="text-xs text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-center gap-1"
            title="日本語音声で読み上げる"
          >
            🔊 読み上げ
          </button>
        </div>
      </div>
    </div>
  );
}
