'use client';

import { Bot, Settings, LogOut, ShieldCheck, Share2 } from 'lucide-react';
import { useVoiceAssistant } from '@livekit/components-react';
import { StatusBadge } from '../chat/StatusBadge';

export const Header = ({ onEndSession }: { onEndSession: () => void }) => {
  const { state: agentState } = useVoiceAssistant();

  return (
    <header className="h-16 border-b border-white/5 bg-slate-950/40 backdrop-blur-2xl flex items-center justify-between px-6 z-30 sticky top-0">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <Bot className="text-white" size={20} />
          </div>
          <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 ${
            agentState === 'speaking' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
          }`} />
        </div>
        
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-white tracking-tight">AI Receptionist</h1>
            <ShieldCheck size={14} className="text-indigo-400" />
          </div>
          <StatusBadge state={agentState} />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <Share2 size={18} />
        </button>
        <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
          <Settings size={18} />
        </button>
        <div className="w-px h-6 bg-white/5 mx-2" />
        <button 
          onClick={onEndSession}
          className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl transition-all border border-red-500/20 text-xs font-bold"
        >
          <LogOut size={16} />
          <span>Exit</span>
        </button>
      </div>
    </header>
  );
};
