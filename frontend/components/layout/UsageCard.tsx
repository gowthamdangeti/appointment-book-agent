'use client';

import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

export const UsageCard = () => {
  return (
    <div className="p-5 rounded-[1.5rem] bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/10 relative overflow-hidden group">
      <div className="absolute -top-4 -right-4 w-16 h-16 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-colors" />
      
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Zap size={14} className="text-white" fill="currentColor" />
        </div>
        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Free Plan</span>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-end">
          <p className="text-xs text-slate-300 font-bold tracking-tight">Monthly Usage</p>
          <p className="text-[10px] text-slate-500 font-bold uppercase">15 / 50</p>
        </div>
        
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '30%' }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-full" 
          />
        </div>
        
        <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
          Upgrade Pro
        </button>
      </div>
    </div>
  );
};
