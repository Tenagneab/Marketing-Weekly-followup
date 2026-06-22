import { useState } from 'react';
import { WeeklyPlan, Task, UserRole, TaskStatus } from '../types';
import { CheckSquare, ShieldCheck, ThumbsUp, RefreshCw, Send, AlertTriangle, MessageSquare, ExternalLink, CalendarDays } from 'lucide-react';

interface ProgressCheckingSectionProps {
  plans: WeeklyPlan[];
  role: UserRole;
  onApproveTask: (planId: string, taskId: string, feedback: string) => void;
  onRejectTask: (planId: string, taskId: string, feedback: string) => void;
}

export default function ProgressCheckingSection({
  plans,
  role,
  onApproveTask,
  onRejectTask
}: ProgressCheckingSectionProps) {
  const [feedbackInputs, setFeedbackInputs] = useState<Record<string, string>>({});

  const handleFeedbackChange = (taskId: string, val: string) => {
    setFeedbackInputs(prev => ({
      ...prev,
      [taskId]: val
    }));
  };

  // Find all review-pending tasks across ALL premium cycles
  const reviewTasksList: { planId: string; planTitle: string; task: Task }[] = [];
  
  plans.forEach(plan => {
    plan.tasks.forEach(task => {
      if (task.status === 'review') {
        reviewTasksList.push({
          planId: plan.id,
          planTitle: `Week ${plan.weekNumber} (${plan.title})`,
          task
        });
      }
    });
  });

  const getDivisionLabel = (div: string) => {
    switch (div) {
      case 'video': return 'Video Production';
      case 'branding': return 'Branding & Graphics';
      case 'motion': return 'Motion Graphics';
      case 'marketing': return 'Marketing (Joint)';
      default: return div;
    }
  };

  const getDivisionBadgeColor = (div: string) => {
    switch (div) {
      case 'video': return 'bg-indigo-50 text-indigo-700 border-indigo-150';
      case 'branding': return 'bg-rose-50 text-rose-700 border-rose-150';
      case 'motion': return 'bg-amber-50 text-amber-700 border-amber-150';
      case 'marketing': return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      default: return 'bg-gray-50';
    }
  };

  return (
    <div id="progress-checking-panel" className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm mb-8 animate-fade-in">
      {/* Head section */}
      <div className="border-b border-slate-150 pb-5 mb-6">
        <h3 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
          <ShieldCheck size={20} className="text-indigo-650" />
          Supervisor QC & Collaboration Desk
        </h3>
        <p className="text-xs text-slate-500 mt-1">Review team outputs, provide precise design feedback, and check off completed work items</p>
      </div>

      {role === 'team' ? (
        // Team view: explain dashboard concept & display status grid
        <div className="bg-slate-50/70 rounded-2xl p-6 border border-slate-200 text-xs">
          <h4 className="font-bold text-slate-850 mb-3 flex items-center gap-1.5 font-sans text-sm">
            <CalendarDays size={16} className="text-indigo-500" />
            General Operational Work Board
          </h4>
          <p className="text-slate-500 mb-5 leading-relaxed font-medium">
            As a <strong>Team Member</strong>, your supervisor tracks and checks all assets from this desk. Update task statuses directly under the <strong>Weekly Plans & Schedules</strong> section to trigger review items here for client-ready approval.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <span className="font-bold text-slate-400 font-mono text-[9px] uppercase tracking-widest block mb-2">Queue Pipeline</span>
              <p className="text-2xl font-display font-black text-slate-800">
                {plans.flatMap(p => p.tasks).filter(t => t.status === 'review').length} Items
              </p>
              <p className="text-slate-400 mt-1.5 font-medium">Currently awaiting supervisor validation</p>
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <span className="font-bold text-slate-400 font-mono text-[9px] uppercase tracking-widest block mb-2">Active Blocks</span>
              <p className="text-2xl font-display font-black text-slate-800">
                {plans.flatMap(p => p.tasks).filter(t => t.status === 'in_progress').length} Tasks
              </p>
              <p className="text-slate-400 mt-1.5 font-medium">In active drafting or post-production edits</p>
            </div>
            <div className="p-5 bg-emerald-50/30 border border-emerald-100 rounded-2xl shadow-xs">
              <span className="font-bold text-emerald-650 font-mono text-[9px] uppercase tracking-widest block mb-2">Approved Masters</span>
              <p className="text-2xl font-display font-black text-emerald-800">
                {plans.flatMap(p => p.tasks).filter(t => t.status === 'completed').length} Cleared
              </p>
              <p className="text-emerald-600/75 mt-1.5 font-medium">All QC checks passed successfully</p>
            </div>
          </div>
        </div>
      ) : (
        // Supervisor view: display incoming deliverables for checking
        <div id="review-pending-container">
          {reviewTasksList.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <CheckSquare size={36} className="text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-500">Pristine Inbox</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">There are no deliverables awaiting inspection. Outstanding team submissions will appear right here.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviewTasksList.map(({ planId, planTitle, task }) => (
                <div 
                  id={`review-card-${task.id}`}
                  key={task.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header bar of review card */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-lg text-[9px] font-mono uppercase tracking-wider font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200/50">
                          Awaiting Supervisor Check
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-mono uppercase tracking-wider font-extrabold border ${getDivisionBadgeColor(task.division)}`}>
                          {getDivisionLabel(task.division)}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-slate-400 flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                        Scheduled: {planTitle}
                      </span>
                    </div>

                    <h4 id={`review-title-${task.id}`} className="text-base font-bold text-slate-800 leading-snug mb-1.5 font-display">{task.title}</h4>
                    <p className="text-xs text-slate-500 pr-5 mb-4 font-medium">{task.description}</p>

                    {/* Deliverable info card */}
                    <div className="bg-slate-50/70 border border-indigo-50 rounded-xl p-4 mb-4 text-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-extrabold text-indigo-700 uppercase tracking-widest text-[9px] font-mono">
                          Team Submissions (Asset details)
                        </span>
                        <span className="text-[10px] font-medium text-slate-500">
                          Submitted by: <strong className="text-slate-700">{task.assignee}</strong>
                        </span>
                      </div>
                      
                      <div className="space-y-2 mt-3 font-medium text-slate-700">
                        <div className="flex items-start gap-2">
                          <span className="font-mono text-slate-400 text-[9px] uppercase w-16 shrink-0 pt-0.5 font-extrabold">Reference:</span>
                          <a 
                            id={`review-master-link-${task.id}`}
                            href={task.deliverableUrl?.startsWith('http') ? task.deliverableUrl : '#'} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-indigo-600 font-bold hover:underline hover:text-indigo-800 flex items-center gap-0.5 break-all"
                          >
                            {task.deliverableUrl}
                            <ExternalLink size={11} className="shrink-0" />
                          </a>
                        </div>
                        {task.deliverableNote && (
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-slate-400 text-[9px] uppercase w-16 shrink-0 pt-0.5 font-extrabold">Team note:</span>
                            <span className="text-slate-650 italic leading-relaxed">"{task.deliverableNote}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Feedback inputs & decisions */}
                  <div className="border-t border-slate-100 pt-4 mt-2">
                    <div className="mb-4">
                      <label htmlFor={`feedback-input-${task.id}`} className="block text-xs font-bold text-slate-700 mb-1.5 label text-[10px] uppercase font-mono tracking-wider">
                        Supervisor Feedback & Correction Requests
                      </label>
                      <textarea
                        id={`feedback-input-${task.id}`}
                        rows={2}
                        placeholder="Detail adjustments required. Mention color corrections, animation timeline tweaks, sound levels, etc."
                        value={feedbackInputs[task.id] || ''}
                        onChange={e => handleFeedbackChange(task.id, e.target.value)}
                        className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-white outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-end">
                      <button
                        id={`btn-reject-task-${task.id}`}
                        type="button"
                        onClick={() => {
                          onRejectTask(planId, task.id, feedbackInputs[task.id] || 'Requested corrections. Please review directions.');
                          // clear feedback input
                          handleFeedbackChange(task.id, '');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw size={13} />
                        Request Corrections (Send Back)
                      </button>
                      <button
                        id={`btn-approve-task-${task.id}`}
                        type="button"
                        onClick={() => {
                          onApproveTask(planId, task.id, feedbackInputs[task.id] || 'Outstanding work! Confirmed and completed quality control check.');
                          // clear feedback input
                          handleFeedbackChange(task.id, '');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-100"
                      >
                        <ThumbsUp size={13} />
                        Approve & Mark Completed
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
