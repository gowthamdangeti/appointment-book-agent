'use client';

import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { CalendarCard } from './calendar-card';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'calendar';
  calendarData?: any;
  timestamp: Date;
  streaming?: boolean;
}

import { StreamingMessage } from './StreamingMessage';

export const ChatBubble = ({ message }: { message: Message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex w-full mb-8 ${isAssistant ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`flex max-w-[85%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'} gap-4 group`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-xl transition-transform group-hover:scale-105 ${
          isAssistant 
            ? 'bg-gradient-to-br from-indigo-600 to-blue-600 text-white' 
            : 'bg-slate-800 text-slate-300 border border-white/10'
        }`}>
          {isAssistant ? <Bot size={20} /> : <User size={20} />}
        </div>
        
        {/* Content Wrapper */}
        <div className={`flex flex-col gap-2 ${isAssistant ? 'items-start' : 'items-end'}`}>
          {message.type === 'calendar' ? (
            <CalendarCard {...message.calendarData} />
          ) : (
            <div className={`px-5 py-4 rounded-3xl text-sm leading-relaxed shadow-2xl backdrop-blur-xl border ${
              isAssistant 
                ? 'bg-slate-900/60 text-slate-100 rounded-tl-none border-white/5' 
                : 'bg-indigo-600 text-white rounded-tr-none border-white/10'
            }`}>
              {isAssistant ? (
                <StreamingMessage content={message.content} isStreaming={message.streaming} />
              ) : (
                message.content
              )}
            </div>
          )}
          
          <div className={`flex items-center gap-2 px-2 transition-opacity duration-300 ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">
              {isAssistant ? 'AI Assistant' : 'Gautam'}
            </span>
            <span className="text-[10px] font-bold text-slate-700 tracking-wider">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
