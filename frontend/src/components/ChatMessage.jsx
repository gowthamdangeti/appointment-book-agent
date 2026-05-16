import React from "react";
import { Bot, User, Volume2, AlertCircle } from "lucide-react";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
      <span className="waveform-bar text-violet-400" />
    </div>
  );
}

export default function ChatMessage({ message, onPlayAudio }) {
  const isUser = message.role === "user";
  const isLoading = message.loading;

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} items-end mb-4`}>
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm
          ${isUser
            ? "bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/20"
            : "bg-gradient-to-br from-violet-600 to-purple-700 shadow-lg shadow-violet-500/20"
          }`}
      >
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      <div className={`max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        <span className={`text-xs font-medium ${isUser ? "text-blue-400" : "text-violet-400"} px-1`}>
          {isUser ? "You" : "AI Assistant"}
        </span>

        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed relative group
            ${isUser
              ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-sm shadow-lg shadow-blue-900/30"
              : "bg-gradient-to-br from-slate-800 to-slate-900 text-slate-100 rounded-bl-sm border border-slate-700/50 shadow-lg"
            }`}
        >
          {isLoading ? (
            <TypingIndicator />
          ) : (
            <>
              <p className="whitespace-pre-wrap">{message.text}</p>
              {message.error && (
                <div className="mt-2 flex items-center gap-1 text-xs text-amber-400">
                  <AlertCircle size={12} />
                  <span>{message.error}</span>
                </div>
              )}
            </>
          )}

          {!isUser && !isLoading && message.audio_base64 && (
            <button
              onClick={() => onPlayAudio(message.audio_base64)}
              className="absolute -right-2 -bottom-2 w-6 h-6 bg-violet-600 hover:bg-violet-500 rounded-full 
                         flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity
                         shadow-lg shadow-violet-900/50"
              title="Replay audio"
            >
              <Volume2 size={10} />
            </button>
          )}
        </div>

        <span className="text-xs text-slate-600 px-1">
          {message.timestamp
            ? new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : ""}
        </span>
      </div>
    </div>
  );
}
