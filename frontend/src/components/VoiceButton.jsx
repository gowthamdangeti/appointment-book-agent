import React from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";

export default function VoiceButton({ isRecording, isProcessing, onClick, disabled }) {
  return (
    <div className="relative flex items-center justify-center">
      {isRecording && (
        <>
          <span className="absolute w-16 h-16 rounded-full bg-red-500/20 animate-ping" />
          <span className="absolute w-20 h-20 rounded-full bg-red-500/10 animate-ping animation-delay-75" />
        </>
      )}

      <button
        onClick={onClick}
        disabled={disabled || isProcessing}
        className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center 
                    font-semibold transition-all duration-200 select-none
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900
                    ${isProcessing
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed focus:ring-slate-600"
                      : isRecording
                      ? "bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl shadow-red-500/40 hover:from-red-400 hover:to-rose-500 active:scale-95 focus:ring-red-500 cursor-pointer"
                      : "bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-xl shadow-violet-500/30 hover:from-violet-500 hover:to-purple-600 active:scale-95 focus:ring-violet-500 cursor-pointer"
                    }
                    ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
      >
        {isProcessing ? (
          <Loader2 size={24} className="animate-spin" />
        ) : isRecording ? (
          <MicOff size={24} />
        ) : (
          <Mic size={24} />
        )}
      </button>

      <span
        className={`absolute -bottom-7 text-xs font-medium transition-all whitespace-nowrap
          ${isProcessing ? "text-amber-400" : isRecording ? "text-red-400" : "text-slate-500"}`}
      >
        {isProcessing ? "Processing…" : isRecording ? "Tap to stop" : "Tap to speak"}
      </span>
    </div>
  );
}
