'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface TypingStatusProps {
  messages: string[];
  className?: string;
  speed?: number;
}

export function TypingStatus({ messages, className, speed = 40 }: TypingStatusProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentMessage = messages[currentMessageIndex];
    let timer: NodeJS.Timeout;

    if (isDeleting) {
      if (displayedText === '') {
        setIsDeleting(false);
        setCurrentMessageIndex((prev) => (prev + 1) % messages.length);
      } else {
        timer = setTimeout(() => setDisplayedText(displayedText.slice(0, -1)), speed / 2);
      }
    } else {
      if (displayedText === currentMessage) {
        timer = setTimeout(() => setIsDeleting(true), 2000);
      } else {
        timer = setTimeout(() => setDisplayedText(currentMessage.slice(0, displayedText.length + 1)), speed);
      }
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentMessageIndex, messages, speed]);

  return (
    <div className={className}>
      <p className="text-muted-foreground/100 inline-flex min-h-[1.25rem] items-center gap-1 font-mono text-[14px] font-bold tracking-[0.2em]">
        {displayedText}
        <motion.span
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          className="bg-muted-foreground/20 inline-block h-4 w-[2px]"
        />
      </p>
    </div>
  );
}
