'use client';

import { motion } from 'framer-motion';

export const StreamingMessage = ({ content, isStreaming }: { content: string, isStreaming?: boolean }) => {
  const words = content.split(' ');

  return (
    <div className="flex flex-wrap gap-x-1 gap-y-0 min-h-[1.25rem]">
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            ease: "easeOut"
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
      {isStreaming && (
        <motion.span
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="inline-block w-1 h-4 bg-indigo-500 ml-1 mt-1"
        />
      )}
    </div>
  );
};
