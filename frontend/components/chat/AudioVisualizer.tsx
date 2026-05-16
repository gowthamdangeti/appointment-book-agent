'use client';

import { motion } from 'framer-motion';

export const AudioVisualizer = ({ active = false }: { active?: boolean }) => {
  return (
    <div className="flex items-center gap-[3px] h-4">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          animate={active ? {
            height: [4, 16, 8, 14, 4],
          } : {
            height: 4
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut"
          }}
          className="w-[3px] bg-indigo-400 rounded-full"
        />
      ))}
    </div>
  );
};
