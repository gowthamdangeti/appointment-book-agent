'use client';

import { motion } from 'motion/react';
import { AnimatedSoundBars } from '@/components/app/animated-sound-bars';
import { TypingStatus } from '@/components/app/typing-status';

export function LoadingView() {
  const loadingMessages = [
    'Establishing agent connection...',
    'Syncing voice protocols...',
    'Calibrating audio latency...',
    'Waking up the agent...',
    'Finalizing handshake...',
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <div className="flex flex-col items-center space-y-12">
        <AnimatedSoundBars height={36} count={6} />
        <div className="relative flex flex-col items-center space-y-6 text-center">
          <motion.p
            animate={{ backgroundPosition: ['200% 0', '-100% 0'] }}
            transition={{ duration: 6, repeat: Infinity, repeatType: 'loop', ease: 'linear' }}
            className="px-6 font-mono text-xl font-black tracking-[0.2em] text-black uppercase dark:text-white"
            style={{
              backgroundImage: 'var(--connecting-text-gradient)',
              backgroundSize: '300% 100%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Initializing Agent
          </motion.p>
          <TypingStatus messages={loadingMessages} />
        </div>
      </div>
    </div>
  );
}
