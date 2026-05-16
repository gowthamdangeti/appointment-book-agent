'use client';

import { motion } from 'framer-motion';

export const TypingIndicator = () => {
  return (
    <div className="flex justify-start mb-8">
      <div className="bg-slate-900/60 px-5 py-4 rounded-3xl rounded-tl-none border border-white/5 flex gap-1.5 items-center shadow-2xl">
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0 }}
          className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
        />
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
          className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
        />
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
          className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
        />
      </div>
    </div>
  );
};
