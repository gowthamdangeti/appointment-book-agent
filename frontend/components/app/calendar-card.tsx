'use client';

import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export interface CalendarCardProps {
  type: string;
  date: string;
  time: string;
  timezone: string;
  status: string;
}

export const CalendarCard = ({
  type,
  date,
  time,
  timezone,
  status,
}: CalendarCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="max-w-sm w-full bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
    >
      <div className="p-4 border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-400" />
          <span className="font-semibold text-white tracking-tight">Appointment Confirmed</span>
        </div>
        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
      </div>
      
      <div className="p-5 space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Type</label>
          <p className="text-slate-100 font-medium text-lg">{type}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Date
            </label>
            <p className="text-slate-100 font-medium">{date}</p>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3" /> Time
            </label>
            <p className="text-slate-100 font-medium">{time}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{timezone}</span>
          </div>
          <div className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
            <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">{status}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
