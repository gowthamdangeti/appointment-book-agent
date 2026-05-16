'use client';

import { type Transition, motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface AnimatedSoundBarsProps {
  className?: string;
  count?: number;
  height?: number;
  color?: string | null;
}

export function AnimatedSoundBars({ className, count = 5, height = 40, color }: AnimatedSoundBarsProps) {
  const barVariants = {
    initial: { height: 8, opacity: 0.3 },
    animate: (i: number) => ({
      height: [8, height, height * 0.4, height * 1.2, 8],
      opacity: [0.3, 1, 0.6, 1, 0.3],
      transition: {
        duration: 4,
        repeat: Infinity,
        delay: i * 0.2,
        ease: 'easeInOut',
      } as Transition,
    }),
  };

  return (
    <div className={`flex items-end justify-center gap-1.5 ${className}`} style={{ height: height * 1.2 }}>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          custom={i}
          variants={barVariants}
          initial="initial"
          animate="animate"
          className={cn('w-2 rounded-full', !color && 'bg-black dark:bg-white')}
          style={color ? { backgroundColor: color } : {}}
        />
      ))}
    </div>
  );
}
