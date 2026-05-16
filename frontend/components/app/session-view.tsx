'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceAssistant } from '@livekit/components-react';
import type { AppConfig } from '@/app-config';
import { useSession } from './session-provider';
import { Sidebar } from '../layout/Sidebar';
import { Header } from '../layout/Header';
import { ChatBubble, type Message } from '../chat/ChatBubble';
import { ChatInput } from '../chat/ChatInput';
import { TypingIndicator } from '../chat/TypingIndicator';
import { useChatScroll } from '@/hooks/useChatScroll';
import { Sparkles, MessageSquare } from 'lucide-react';

interface SessionViewProps {
  appConfig: AppConfig;
}

export const SessionView = ({ appConfig, ...props }: React.ComponentProps<'section'> & SessionViewProps) => {
  const { 
    isSessionActive, 
    messages, 
    isSpeaking, 
    isUserSpeaking, 
    endSession,
    addMessage 
  } = useSession();
  const { state: agentState } = useVoiceAssistant();
  const scrollRef = useChatScroll(messages);

  const handleSendMessage = (text: string) => {
    const newMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    addMessage(newMessage);
  };

  if (!isSessionActive) return null;

  return (
    <section className="fixed inset-0 bg-[#020617] text-slate-100 flex overflow-hidden z-[100]" {...props}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col min-w-0 relative">
        {/* Header */}
        <Header onEndSession={endSession} />

        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px] -z-10" />

        {/* Chat Messages */}
        <main 
          ref={scrollRef}
          className="flex-grow overflow-y-auto px-6 py-10 scroll-smooth"
        >
          <div className="max-w-4xl mx-auto space-y-2">
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-32 text-center"
              >
                <div className="w-20 h-20 rounded-[2.5rem] bg-slate-900 border border-white/5 flex items-center justify-center mb-8 shadow-2xl relative">
                  <MessageSquare size={32} className="text-indigo-500" />
                  <div className="absolute -top-1 -right-1">
                    <Sparkles size={20} className="text-indigo-400 animate-pulse" />
                  </div>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight mb-3">Hello, I'm your Agent.</h2>
                <p className="text-slate-500 font-medium max-w-sm leading-relaxed">
                  I can help you book appointments, manage your schedule, or answer any questions.
                </p>
                
                <div className="grid grid-cols-2 gap-3 mt-12 w-full max-w-md">
                   <QuickAction label="Book Appointment" />
                   <QuickAction label="Check Availability" />
                   <QuickAction label="Cancel Meeting" />
                   <QuickAction label="Change Time" />
                </div>
              </motion.div>
            ) : (
              messages.map((msg) => (
                <ChatBubble key={msg.id} message={msg} />
              ))
            )}
            
            {agentState === 'thinking' && <TypingIndicator />}
          </div>
        </main>

        {/* Footer / Input Bar */}
        <ChatInput 
          onSendMessage={handleSendMessage}
          isSpeaking={isSpeaking}
          isUserSpeaking={isUserSpeaking}
          onToggleVoice={() => {
             // Voice toggle logic is handled by LiveKit automatically when mic is enabled
          }}
        />
      </div>
    </section>
  );
};

const QuickAction = ({ label }: { label: string }) => (
  <button className="px-4 py-3 rounded-2xl bg-slate-900/50 border border-white/5 text-xs font-bold text-slate-400 hover:text-white hover:bg-indigo-600/10 hover:border-indigo-500/30 transition-all text-center uppercase tracking-widest">
    {label}
  </button>
);
