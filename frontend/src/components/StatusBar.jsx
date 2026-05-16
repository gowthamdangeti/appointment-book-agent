import React from "react";
import { Wifi, WifiOff, Calendar, Volume2, VolumeX } from "lucide-react";

export default function StatusBar({ backendOnline, isPlayingAudio, audioEnabled, onToggleAudio }) {
  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${backendOnline ? "bg-emerald-400" : "bg-red-500"} shadow-sm`} />
        <span className="text-xs text-slate-500">
          {backendOnline ? "Connected" : "Disconnected"}
        </span>
      </div>

      <div className="flex items-center gap-1 text-slate-500">
        <Calendar size={12} />
        <span className="text-xs font-medium tracking-wide">AI Appointment Assistant</span>
      </div>

      <div className="flex items-center gap-2">
        {isPlayingAudio && (
          <div className="flex items-center gap-1 text-violet-400">
            <Volume2 size={12} className="animate-pulse" />
            <span className="text-xs">Playing</span>
          </div>
        )}
        <button
          onClick={onToggleAudio}
          className="text-slate-600 hover:text-slate-300 transition-colors"
          title={audioEnabled ? "Mute audio" : "Enable audio"}
        >
          {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>
      </div>
    </div>
  );
}
