'use client';

import { motion } from 'framer-motion';

export const StatusBadge = ({ state }: { state: string }) => {
  const isProcessing = state === 'thinking' || state === 'processing';
  const isSpeaking = state === 'speaking';

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/50 border border-white/5">
      <div className="relative">
        <div className={`w-2 h-2 rounded-full ${
          isProcessing ? 'bg-amber-500' : isSpeaking ? 'bg-emerald-500' : 'bg-blue-500'
        }`} />
        {(isProcessing || isSpeaking) && (
          <div className={`absolute inset-0 rounded-full animate-ping ${
            isProcessing ? 'bg-amber-500/50' : 'bg-emerald-500/50'
          }`} />
        )}
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
        {isProcessing ? 'AI is processing' : isSpeaking ? 'Agent is speaking' : 'System Online'}
      </span>
    </div>
  );
};
