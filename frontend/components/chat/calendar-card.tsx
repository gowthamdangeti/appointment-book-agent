'use client';

import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, CheckCircle2, Sparkles } from 'lucide-react';

export interface CalendarCardProps {
  type?: string;
  date?: string;
  time?: string;
  timezone?: string;
  status?: string;
}

export const CalendarCard = ({
  type = "Consultation",
  date = "May 20, 2026",
  time = "5:00 PM IST",
  timezone = "Asia/Kolkata",
  status = "Confirmed",
}: CalendarCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-sm w-full bg-slate-950/80 backdrop-blur-2xl border border-indigo-500/20 rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] group"
    >
      <div className="p-5 border-b border-white/5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400/80">Schedule</p>
            <span className="font-bold text-white tracking-tight">Booking Confirmed</span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        </div>
      </div>
      
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Appointment Type</label>
            <p className="text-slate-100 font-bold text-xl leading-tight">{type}</p>
          </div>
          <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
        </div>
        
        <div className="grid grid-cols-2 gap-6 pt-2">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> Date
            </label>
            <p className="text-slate-100 font-bold tracking-tight">{date}</p>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
              <Clock className="w-3 h-3" /> Time
            </label>
            <p className="text-slate-100 font-bold tracking-tight">{time}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-6 border-t border-white/5">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-4 h-4 text-indigo-400" />
            <span>{timezone}</span>
          </div>
          <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">{status}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
