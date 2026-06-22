import { WeeklyPlan, Division } from '../types';
import { Video, Paintbrush, Film, Layers } from 'lucide-react';

interface DashboardStatsProps {
  activePlan: WeeklyPlan | null;
}

export default function DashboardStats({ activePlan }: DashboardStatsProps) {
  const tasks = activePlan?.tasks || [];
  
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const reviewTasks = tasks.filter(t => t.status === 'review').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;

  const percentComplete = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Division-specific completion
  const divisionsList: { key: Division; label: string; icon: any; color: string; bg: string; text: string }[] = [
    { key: 'video', label: 'Video Production', icon: Video, color: 'bg-indigo-500', bg: 'bg-indigo-50 text-indigo-700 border-indigo-100', text: 'text-indigo-900' },
    { key: 'branding', label: 'Branding & Graphics', icon: Paintbrush, color: 'bg-rose-500', bg: 'bg-rose-50 text-rose-700 border-rose-100', text: 'text-rose-900' },
    { key: 'motion', label: 'Motion Graphics', icon: Film, color: 'bg-amber-500', bg: 'bg-amber-50 text-amber-700 border-amber-100', text: 'text-amber-900' },
    { key: 'marketing', label: 'Marketing (Joint)', icon: Layers, color: 'bg-emerald-500', bg: 'bg-emerald-50 text-emerald-700 border-emerald-100', text: 'text-emerald-950' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
      {/* Overall Progress Widget - Indigo Sleek style */}
      <div id="stats-overall" className="bg-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-150 md:col-span-2 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-1">
            <span className="px-2.5 py-0.5 bg-indigo-500/30 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-100">
              Active Week Status
            </span>
            <span className="text-xs font-mono font-bold text-indigo-200">{completedTasks}/{totalTasks} Done</span>
          </div>
          <h4 className="text-3xl font-display font-black text-white mt-2 mb-3">
            {percentComplete}% Completion
          </h4>
          <div className="w-full bg-indigo-900/40 h-2.5 rounded-full overflow-hidden mb-5">
            <div 
              className="bg-emerald-400 h-full transition-all duration-500 ease-out" 
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono relative z-10">
          <div className="bg-indigo-800/40 p-2 rounded-xl border border-indigo-600/30">
            <p className="font-bold text-indigo-100 text-sm">{pendingTasks}</p>
            <p className="text-indigo-300">Pending</p>
          </div>
          <div className="bg-indigo-800/40 p-2 rounded-xl border border-indigo-600/30">
            <p className="font-bold text-sky-300 text-sm">{inProgressTasks}</p>
            <p className="text-indigo-300">Active</p>
          </div>
          <div className="bg-indigo-805/40 p-2 rounded-xl border border-indigo-600/30">
            <p className="font-bold text-purple-300 text-sm">{reviewTasks}</p>
            <p className="text-indigo-300">Review</p>
          </div>
          <div className="bg-emerald-500/25 p-2 rounded-xl border border-emerald-500/20">
            <p className="font-bold text-emerald-300 text-sm">{completedTasks}</p>
            <p className="text-emerald-200">Passed</p>
          </div>
        </div>

        {/* Glossy decorative background blur circles */}
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl"></div>
      </div>

      {/* Division Cards */}
      {divisionsList.map((div) => {
        const divTasks = tasks.filter(t => t.division === div.key);
        const divComp = divTasks.filter(t => t.status === 'completed').length;
        const divTotal = divTasks.length;
        const divPercent = divTotal > 0 ? Math.round((divComp / divTotal) * 100) : 0;
        const Icon = div.icon;

        return (
          <div 
            id={`division-stat-${div.key}`}
            key={div.key} 
            className="bg-white p-5 rounded-3xl border border-slate-200 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-xl border ${div.bg}`}>
                <Icon size={18} />
              </div>
              <span className="font-mono text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">{div.key}</span>
            </div>
            <div>
              <h5 className="text-sm font-bold text-slate-800 line-clamp-1">{div.label}</h5>
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-xs text-slate-500 font-medium">{divComp} of {divTotal} Cleared</span>
                <span className="text-xs font-bold font-mono text-indigo-650">{divPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
                <div 
                  className={`${div.color} h-full transition-all duration-500`} 
                  style={{ width: `${divPercent}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
