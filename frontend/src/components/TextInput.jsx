import React, { useState } from "react";
import { Send } from "lucide-react";

export default function TextInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={disabled}
        placeholder="Or type a message…"
        className="flex-1 bg-slate-800/60 border border-slate-700/50 text-slate-200 placeholder-slate-600
                   rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/50
                   focus:border-violet-500/50 transition-all disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center
                   transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 flex-shrink-0
                   shadow-lg shadow-violet-900/30"
      >
        <Send size={16} />
      </button>
    </form>
  );
}
