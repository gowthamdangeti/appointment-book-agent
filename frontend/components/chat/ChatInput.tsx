'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, Square, Sparkles, Paperclip, Plus } from 'lucide-react';
import { AudioVisualizer } from './AudioVisualizer';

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
    <div className="flex-shrink-0 p-6 bg-slate-950 border-t border-white/5 relative z-20">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Indicators */}
        <AnimatePresence>
          {(isSpeaking || isUserSpeaking) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex justify-center"
            >
              <div className="flex items-center gap-3 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl shadow-xl">
                <AudioVisualizer active={true} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 animate-pulse">
                  {isUserSpeaking ? 'Listening to user...' : 'Agent is speaking...'}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end gap-3">
          <div className="flex items-center gap-2 mb-1">
             <button className="p-2 text-slate-500 hover:text-white transition-colors">
                <Plus size={20} />
             </button>
             <button className="p-2 text-slate-500 hover:text-white transition-colors">
                <Paperclip size={20} />
             </button>
          </div>

          <div className="relative flex-grow group">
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
              placeholder="Ask me to schedule a meeting..."
              className="w-full bg-slate-900/50 text-slate-100 placeholder-slate-600 rounded-[1.5rem] px-5 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 border border-white/5 transition-all resize-none overflow-hidden text-sm shadow-inner"
            />
            
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
              <button
                onClick={handleSend}
                disabled={!text.trim()}
                className={`p-2.5 rounded-2xl transition-all duration-300 ${
                  text.trim() 
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30' 
                    : 'text-slate-700 cursor-not-allowed'
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>

          <button
            onClick={onToggleVoice}
            className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-2xl relative overflow-hidden ${
              isUserSpeaking 
                ? 'bg-red-500 text-white ring-4 ring-red-500/20' 
                : 'bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95'
            }`}
          >
            {isUserSpeaking ? <Square size={20} fill="currentColor" /> : <Mic size={24} />}
            {isUserSpeaking && (
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }} 
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 bg-white/20 -z-10" 
              />
            )}
            {!isUserSpeaking && (
               <div className="absolute top-0 right-0 p-1 opacity-50 group-hover:opacity-100 transition-opacity">
                  <Sparkles size={10} className="text-white/50" />
               </div>
            )}
          </button>
        </div>

        <p className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest">
           Press <span className="text-slate-500">Enter</span> to send • <span className="text-slate-500">Space</span> to speak
        </p>
      </div>
    </div>
  );
};
