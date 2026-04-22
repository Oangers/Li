"use client";

import type { Mode } from "@/types";

interface Props {
  mode: Mode;
  onChange: (mode: Mode) => void;
}

export default function ModeToggle({ mode, onChange }: Props) {
  return (
    <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full p-1 gap-1">
      <button
        onClick={() => onChange("conversation")}
        className={`px-3 py-1 text-xs rounded-full transition-all font-medium ${
          mode === "conversation"
            ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        }`}
      >
        会話モード
      </button>
      <button
        onClick={() => onChange("learning")}
        className={`px-3 py-1 text-xs rounded-full transition-all font-medium ${
          mode === "learning"
            ? "bg-white dark:bg-gray-600 text-green-600 dark:text-green-400 shadow"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        }`}
      >
        学習モード
      </button>
    </div>
  );
}
