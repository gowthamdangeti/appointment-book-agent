'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, Square, Loader2 } from 'lucide-react';
import { AnimatedSoundBars } from './animated-sound-bars';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isSpeaking: boolean;
  isUserSpeaking: boolean;
  onToggleVoice: () => void;
}

export const ChatInput = ({ 
  onSendMessage, 
  isSpeaking, 
  isUserSpeaking,
  onToggleVoice 
}: ChatInputProps) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (text.trim()) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  return (
    <div className="p-4 bg-slate-900/80 backdrop-blur-2xl border-t border-white/10">
      <div className="max-w-4xl mx-auto flex items-end gap-3">
        <button
          onClick={onToggleVoice}
          className={`group relative flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
            isUserSpeaking 
              ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' 
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
          }`}
        >
          {isUserSpeaking ? <Square size={20} fill="currentColor" /> : <Mic size={22} />}
          {isUserSpeaking && (
            <div className="absolute inset-0 rounded-full animate-ping bg-red-500/30 -z-10" />
          )}
        </button>

        <div className="relative flex-grow">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message or use voice..."
            className="w-full bg-slate-800/50 text-slate-100 placeholder-slate-500 rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500/50 border border-white/5 transition-all resize-none overflow-hidden text-sm"
          />
          
          <div className="absolute right-2 bottom-2">
            <button
              onClick={handleSend}
              disabled={!text.trim()}
              className={`p-2 rounded-xl transition-all ${
                text.trim() 
                  ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20' 
                  : 'text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {(isSpeaking || isUserSpeaking) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-3 flex justify-center items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-400"
          >
            <div className="flex gap-1">
              <AnimatedSoundBars active={true} />
            </div>
            <span>{isUserSpeaking ? 'User is speaking' : 'AI is speaking'}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
