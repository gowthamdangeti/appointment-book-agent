'use client';

import { UsageCard } from './UsageCard';
import { 
  MessageSquare, 
  Calendar, 
  Users, 
  Settings, 
  HelpCircle, 
  Zap,
  ChevronLeft,
  MoreVertical
} from 'lucide-react';

export const Sidebar = () => {
  return (
    <aside className="w-20 lg:w-72 h-screen bg-slate-950 border-r border-white/5 flex flex-col transition-all duration-300 z-40">
      <div className="p-8 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-600/20">
          <Zap size={20} className="text-white" fill="currentColor" />
        </div>
        <span className="font-black text-2xl text-white tracking-tighter hidden lg:block">CONVOZENT</span>
      </div>

      <nav className="flex-grow px-4 space-y-2 mt-4">
        <SidebarItem icon={<MessageSquare size={20} />} label="Agent Chat" active />
        <SidebarItem icon={<Calendar size={20} />} label="Calendar" />
        <SidebarItem icon={<Users size={20} />} label="Contacts" />
      </nav>

      <div className="p-4 mt-auto space-y-6">
        <div className="hidden lg:block px-2">
           <UsageCard />
        </div>

        <div className="space-y-1">
          <SidebarItem icon={<Settings size={20} />} label="Settings" />
          <SidebarItem icon={<HelpCircle size={20} />} label="Help Center" />
        </div>
      </div>

      <div className="p-6 hidden lg:flex items-center justify-between border-t border-white/5 bg-slate-900/20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/10 shadow-inner" />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white tracking-tight">Gautam</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Pro Member</span>
          </div>
        </div>
        <button className="p-1.5 text-slate-600 hover:text-white transition-colors">
          <MoreVertical size={18} />
        </button>
      </div>
    </aside>
  );
};

const SidebarItem = ({ icon, label, active = false }: { icon: any, label: string, active?: boolean }) => {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-white/5 text-white shadow-sm' 
        : 'text-slate-400 hover:text-white hover:bg-white/5'
    }`}>
      <div className={`${active ? 'text-indigo-400' : ''}`}>{icon}</div>
      <span className="text-sm font-semibold hidden lg:block tracking-tight">{label}</span>
      {active && <div className="ml-auto w-1 h-4 bg-indigo-500 rounded-full hidden lg:block" />}
    </button>
  );
};
