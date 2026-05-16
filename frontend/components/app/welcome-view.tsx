'use client';

import { motion } from 'framer-motion';
import { Bot, Calendar, Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeViewProps {
  startButtonText: string;
  onStartConversation?: (values?: Record<string, string>) => void;
}

export function WelcomeView({ startButtonText, onStartConversation }: WelcomeViewProps) {
  const safeStartConversation =
    typeof onStartConversation === 'function' ? onStartConversation : () => {};

  return (
    <section className="fixed inset-0 bg-[#020617] flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full text-center space-y-8"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
          <Sparkles size={14} />
          <span>Next-Gen AI Receptionist</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight">
            Bookings made <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">effortless.</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-lg mx-auto leading-relaxed">
            Experience the future of appointment management with our intelligent voice assistant.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => safeStartConversation()}
            className="group relative px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-500 transition-all shadow-[0_0_30px_rgba(37,99,235,0.4)] flex items-center gap-2"
          >
            {startButtonText}
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="flex items-center gap-4 text-slate-500 text-sm font-semibold">
            <div className="flex items-center gap-1.5">
              <Bot size={18} />
              <span>Voice AI</span>
            </div>
            <div className="w-1 h-1 bg-slate-700 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Calendar size={18} />
              <span>Auto-Booking</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Decorative Cards */}
      <div className="absolute bottom-10 left-10 hidden xl:block opacity-20 hover:opacity-40 transition-opacity">
        <div className="w-64 h-32 bg-slate-800 rounded-2xl border border-white/5 p-4 space-y-3">
          <div className="w-1/2 h-2 bg-slate-700 rounded" />
          <div className="w-3/4 h-2 bg-slate-700 rounded" />
          <div className="w-1/3 h-2 bg-blue-600 rounded" />
        </div>
      </div>
    </section>
  );
}
