'use client';

import { motion } from 'framer-motion';
import { CalendarCard, type CalendarCardProps } from './calendar-card';
import { User, Bot } from 'lucide-react';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'calendar';
  calendarData?: CalendarCardProps;
  timestamp: Date;
  streaming?: boolean;
}

export const ChatMessage = ({ message }: { message: Message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-6 ${isAssistant ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`flex max-w-[85%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'} gap-3`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg ${
          isAssistant 
            ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
            : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
        }`}>
          {isAssistant ? <Bot size={20} /> : <User size={20} />}
        </div>
        
        {/* Message Content */}
        <div className={`flex flex-col gap-1.5 ${isAssistant ? 'items-start' : 'items-end'}`}>
          {message.type === 'calendar' && message.calendarData ? (
            <CalendarCard {...message.calendarData} />
          ) : (
            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-xl backdrop-blur-md ${
              isAssistant 
                ? 'bg-slate-800/90 text-slate-100 rounded-tl-none border border-white/10' 
                : 'bg-blue-600 text-white rounded-tr-none border border-blue-400/30'
            }`}>
              {message.content}
            </div>
          )}
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest px-1">
            {isAssistant ? 'Agent' : 'You'} • {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
