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
      {/* Overall Progress Widget - High-contrast Slate & Orange Style */}
      <div id="stats-overall" className="bg-slate-900 rounded-3xl p-6 text-white shadow-md md:col-span-2 flex flex-col justify-between relative overflow-hidden border border-slate-800">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-1">
            <span className="px-2.5 py-0.5 bg-slate-800 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest text-orange-400">
              Active Week Status
            </span>
            <span className="text-xs font-mono font-semibold text-slate-400">{completedTasks}/{totalTasks} Done</span>
          </div>
          <h4 className="text-3xl font-display font-bold text-white mt-2 mb-3">
            {percentComplete}% Completion
          </h4>
          <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden mb-5 border border-slate-800">
            <div 
              className="bg-orange-500 h-full transition-all duration-550 ease-out" 
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-mono relative z-10">
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <div className="font-bold text-slate-200 text-base">{pendingTasks}</div>
            <div className="text-slate-400 text-[9px]">Pending</div>
          </div>
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <div className="font-bold text-sky-400 text-base">{inProgressTasks}</div>
            <div className="text-slate-400 text-[9px]">Active</div>
          </div>
          <div className="bg-slate-800/40 p-2 rounded-xl border border-slate-800">
            <div className="font-bold text-amber-500 text-base">{reviewTasks}</div>
            <div className="text-slate-400 text-[9px]">Review</div>
          </div>
          <div className="bg-emerald-950/20 p-2 rounded-xl border border-emerald-900/30">
            <div className="font-bold text-emerald-400 text-base">{completedTasks}</div>
            <div className="text-emerald-300 text-[9px]">Passed</div>
          </div>
        </div>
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
              <div className={`p-2 rounded-xl border ${div.bg.replace('text-indigo-700 border-indigo-100', 'text-slate-700 border-slate-100').replace('text-rose-700 border-rose-100', 'text-slate-705 border-slate-100')}`}>
                <Icon size={18} />
              </div>
              <span className="font-mono text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">{div.key}</span>
            </div>
            <div>
              <h5 className="text-sm font-bold text-slate-800 line-clamp-1">{div.label}</h5>
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-xs text-slate-500 font-medium">{divComp} of {divTotal} Cleared</span>
                <span className="text-xs font-bold font-mono text-orange-600">{divPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
                <div 
                  className={`${div.color.replace('indigo-500', 'orange-500')} h-full transition-all duration-500`} 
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
