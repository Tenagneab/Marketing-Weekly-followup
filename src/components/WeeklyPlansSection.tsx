import React, { useState } from 'react';
import { WeeklyPlan, Task, Division, UserRole, TaskStatus } from '../types';
import { Calendar, Users, Clock, Plus, FolderSync, PlusCircle, CheckCircle, ChevronRight, X, Sparkles } from 'lucide-react';

interface WeeklyPlansSectionProps {
  plans: WeeklyPlan[];
  role: UserRole;
  selectedDivision: Division | 'all';
  onAddTask: (planId: string, task: Omit<Task, 'id' | 'status' | 'updatedAt'>) => void;
  onUpdateTaskStatus: (planId: string, taskId: string, status: TaskStatus) => void;
  onAddWeeklyPlan: (weekNumber: number, title: string, startDate: string, endDate: string) => void;
  onSubmitWork: (planId: string, taskId: string, deliverableUrl: string, deliverableNote: string) => void;
  onSendReminder?: (planId: string, taskId: string) => void;
  onAcknowledgeReminder?: (planId: string, taskId: string) => void;
}

export default function WeeklyPlansSection({
  plans,
  role,
  selectedDivision,
  onAddTask,
  onUpdateTaskStatus,
  onAddWeeklyPlan,
  onSubmitWork,
  onSendReminder,
  onAcknowledgeReminder
}: WeeklyPlansSectionProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    plans.find(p => p.isCurrent)?.id || plans[0]?.id || ''
  );
  
  // Weekly Plan creation state
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [newPlanWeek, setNewPlanWeek] = useState<number>(27);
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanStart, setNewPlanStart] = useState('2026-06-29');
  const [newPlanEnd, setNewPlanEnd] = useState('2026-07-05');
  const [planError, setPlanError] = useState('');

  // Task creation state
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDiv, setTaskDiv] = useState<Division>('video');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskError, setTaskError] = useState('');

  // Team submission state (for specific task inline review submission)
  const [submittingTaskId, setSubmittingTaskId] = useState<string | null>(null);
  const [submitUrl, setSubmitUrl] = useState('');
  const [submitNote, setSubmitNote] = useState('');
  const [submissionError, setSubmissionError] = useState('');

  const activePlan = plans.find(p => p.id === selectedPlanId) || null;

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) {
      setPlanError('Please enter a week overview summary or title.');
      return;
    }
    onAddWeeklyPlan(newPlanWeek, newPlanTitle.trim(), newPlanStart, newPlanEnd);
    setIsAddingPlan(false);
    setNewPlanTitle('');
    setNewPlanWeek(prev => prev + 1);
    setPlanError('');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskDesc.trim()) {
      setTaskError('Please specify title and short task checklist guidance.');
      return;
    }
    if (!activePlan) return;

    onAddTask(activePlan.id, {
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      division: taskDiv,
      assignee: taskAssignee.trim() || undefined,
      dueDate: taskDueDate || undefined,
    });

    // Reset Form
    setTaskTitle('');
    setTaskDesc('');
    setTaskAssignee('');
    setTaskDueDate('');
    setIsAddingTask(false);
    setTaskError('');
  };

  const handleTeamSubmitWork = (taskId: string) => {
    if (!submitUrl.trim()) {
      setSubmissionError('Please provide a URL or deliverable file representation.');
      return;
    }
    if (!activePlan) return;

    onSubmitWork(activePlan.id, taskId, submitUrl.trim(), submitNote.trim());
    setSubmittingTaskId(null);
    setSubmitUrl('');
    setSubmitNote('');
    setSubmissionError('');
  };

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'review':
        return 'bg-purple-100 text-purple-800 border-purple-200 font-semibold';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending':
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const statusLabels: Record<TaskStatus, string> = {
    pending: 'Pending Intake',
    in_progress: 'Active Draft',
    review: 'Ready for Review',
    completed: 'Checked & Approved'
  };

  const getDivisionColorBorder = (div: Division) => {
    switch (div) {
      case 'video': return 'border-l-indigo-500';
      case 'branding': return 'border-l-rose-500';
      case 'motion': return 'border-l-amber-500';
      case 'marketing': return 'border-l-emerald-500';
    }
  };

  const getDivisionName = (div: Division) => {
    switch (div) {
      case 'video': return 'Video Production';
      case 'branding': return 'Branding & Graphics';
      case 'motion': return 'Motion Design';
      case 'marketing': return 'Marketing (Joint)';
    }
  };

  // Group task lists
  const groupedTasks = activePlan?.tasks.filter(task => {
    if (selectedDivision === 'all') return true;
    return task.division === selectedDivision;
  }) || [];

  const remindedTasks = groupedTasks.filter(task => task.isReminded && task.status !== 'completed' && task.status !== 'review');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Sidebar: Weeks navigator */}
      <div id="weeks-sidebar" className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-150 mb-5">
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Calendar size={14} className="text-indigo-650" /> Schedule Blocks
          </h4>
          {role === 'supervisor' && !isAddingPlan && (
            <button
              onClick={() => setIsAddingPlan(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-indigo-600 transition cursor-pointer"
              title="Add a new weekly plan cycle"
            >
              <PlusCircle size={18} />
            </button>
          )}
        </div>

        {/* Add Weekly Plan form */}
        {role === 'supervisor' && isAddingPlan && (
          <form onSubmit={handleCreatePlan} className="bg-slate-50 border border-slate-205 rounded-2xl p-5 mb-5 animate-fade-in text-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-slate-800">New Week Schedule</span>
              <button type="button" onClick={() => setIsAddingPlan(false)} className="text-slate-400 hover:text-slate-800 cursor-pointer">
                <X size={14} />
              </button>
            </div>
            {planError && <div className="text-red-600 mb-2.5 font-bold">{planError}</div>}
            
            <div className="mb-2.5">
              <label className="block text-slate-500 mb-1 font-semibold">Week Number</label>
              <input 
                type="number" 
                value={newPlanWeek} 
                onChange={e => setNewPlanWeek(parseInt(e.target.value) || 0)}
                className="w-full p-2 border border-slate-200 rounded-xl bg-white text-xs outline-hidden focus:ring-1 focus:ring-indigo-505"
              />
            </div>
            <div className="mb-2.5">
              <label className="block text-slate-500 mb-1 font-semibold">Overview / Focus Title</label>
              <input 
                type="text" 
                placeholder="e.g. Campaign Ramp-Up"
                value={newPlanTitle} 
                onChange={e => setNewPlanTitle(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-xl bg-white text-xs outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">Starts</label>
                <input 
                  type="date" 
                  value={newPlanStart} 
                  onChange={e => setNewPlanStart(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-xl bg-white text-xs outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-850"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1 font-semibold">Ends</label>
                <input 
                  type="date" 
                  value={newPlanEnd} 
                  onChange={e => setNewPlanEnd(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-xl bg-white text-xs outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-855"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition cursor-pointer shadow-sm shadow-indigo-100">
              Create Cycle
            </button>
          </form>
        )}

        <div className="space-y-2.5">
          {plans.map((p) => (
            <button
              id={`btn-plan-tab-${p.id}`}
              key={p.id}
              onClick={() => setSelectedPlanId(p.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between cursor-pointer ${
                selectedPlanId === p.id
                  ? 'bg-indigo-600 border-indigo-650 text-white shadow-md shadow-indigo-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="truncate flex-1">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className={`text-[9px] font-mono uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-md ${
                    selectedPlanId === p.id 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    W{p.weekNumber}
                  </span>
                  {p.isCurrent && (
                    <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                      selectedPlanId === p.id ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      Current Plan
                    </span>
                  )}
                </div>
                <h5 className="text-xs font-bold truncate pr-3">{p.title}</h5>
                <p className={`text-[9px] ${selectedPlanId === p.id ? 'text-indigo-200' : 'text-slate-400'} mt-1 font-mono`}>
                  {p.startDate} to {p.endDate}
                </p>
              </div>
              <ChevronRight size={14} className={selectedPlanId === p.id ? 'text-white translate-x-0.5' : 'text-slate-350'} />
            </button>
          ))}
        </div>
      </div>

      {/* Main tasks container */}
      <div id="weekly-plan-tasks" className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-6 gap-4 border-slate-150">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-display font-bold text-slate-800">
                  {activePlan ? `Week ${activePlan.weekNumber}: ${activePlan.title}` : 'No plan selected'}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">
                {activePlan ? `${activePlan.startDate} to ${activePlan.endDate} • ${activePlan.tasks.length} tasks scheduled` : 'Select a week cycle from the left navigation panel'}
              </p>
            </div>

            {role === 'supervisor' && activePlan && !isAddingTask && (
              <button
                id="btn-trigger-add-task"
                onClick={() => setIsAddingTask(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-900 text-slate-900 text-xs font-bold hover:bg-slate-50 hover:border-indigo-600 hover:text-indigo-600 transition-all cursor-pointer"
              >
                <Plus size={14} />
                Assign Task
              </button>
            )}
          </div>

          {/* Add Task Form */}
          {role === 'supervisor' && isAddingTask && activePlan && (
            <form onSubmit={handleCreateTask} id="form-new-task" className="bg-slate-50/70 border border-slate-200 p-5 rounded-2xl mb-6 animate-fade-in text-xs">
              <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2.5">
                <span className="font-bold text-slate-800 uppercase font-mono tracking-wider">Assign New Task Checklist</span>
                <button type="button" onClick={() => setIsAddingTask(false)} className="text-slate-450 hover:text-slate-800 cursor-pointer">
                  <X size={14} />
                </button>
              </div>
              
              {taskError && <div className="text-red-700 bg-red-50 p-2.5 rounded-lg mb-3 font-semibold">{taskError}</div>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Task Title</label>
                  <input 
                    id="input-task-title"
                    type="text" 
                    placeholder="e.g. Rough Cut Pass 1 assembly"
                    value={taskTitle} 
                    onChange={e => setTaskTitle(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-850"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Technical Division</label>
                  <select 
                    id="select-task-division"
                    value={taskDiv} 
                    onChange={e => setTaskDiv(e.target.value as Division)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden capitalize text-slate-800"
                  >
                    <option value="video">Video Production Team</option>
                    <option value="branding">Branding & Graphics Team</option>
                    <option value="motion">Motion Graphics Team</option>
                    <option value="marketing">Marketing (Joint Department)</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="block text-slate-700 font-bold mb-1">Task Specification / Guideline Requirements</label>
                <textarea 
                  id="input-task-desc"
                  rows={2}
                  placeholder="What should be produced? Provide parameters, aspect ratios, target format outputs, or resources."
                  value={taskDesc} 
                  onChange={e => setTaskDesc(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Assignee Name</label>
                  <input 
                    id="input-task-assignee"
                    type="text" 
                    placeholder="e.g. Chloe Mercer"
                    value={taskAssignee} 
                    onChange={e => setTaskAssignee(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden text-slate-850"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Due Date</label>
                  <input 
                    id="input-task-duedate"
                    type="date" 
                    value={taskDueDate} 
                    onChange={e => setTaskDueDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden text-slate-855"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3.5 pr-1">
                <button 
                  type="button" 
                  onClick={() => setIsAddingTask(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  id="btn-save-task"
                  type="submit" 
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition cursor-pointer shadow-sm shadow-indigo-100"
                >
                  Create and Assign
                </button>
              </div>
            </form>
          )}

          {/* Tasks List */}
          {groupedTasks.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-sm text-slate-400 font-medium">No scheduled tasks for the active selection.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dynamic Confident Orange Priority Check-In Alarm Banner */}
              {role === 'team' && remindedTasks.length > 0 && (
                <div className="p-4 bg-orange-50 border border-orange-250 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse shadow-sm mb-2">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <span className="text-xl">🚨</span>
                    <div>
                      <h4 className="font-extrabold text-orange-950 text-xs font-display">Urgent Action Required: Team Active Alarm</h4>
                      <p className="text-[10.5px] text-orange-800 font-bold leading-normal mt-0.5">The supervisor sent an alert for {remindedTasks.length} pending task(s). Acknowledge or begin them below.</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {remindedTasks.map(t => (
                      <button
                        key={t.id}
                        onClick={() => onAcknowledgeReminder && onAcknowledgeReminder(activePlan!.id, t.id)}
                        className="px-2.5 py-1.5 text-[9px] font-extrabold bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition cursor-pointer font-mono shadow-xs"
                      >
                        ✓ ACK: {t.title.length > 15 ? `${t.title.slice(0, 15)}...` : t.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {groupedTasks.map((task) => (
                <div 
                  id={`task-row-${task.id}`}
                  key={task.id}
                  className={`border rounded-2xl p-5 transition-all hover:shadow-xs border-l-4 ${
                    task.isReminded && role === 'team'
                      ? 'border-orange-500 bg-orange-50/15 ring-1 ring-orange-200 shadow-sm shadow-orange-100'
                      : 'border-slate-200 bg-white'
                  } ${getDivisionColorBorder(task.division)}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-450 bg-slate-100 px-2.5 py-1 rounded-md">
                          {getDivisionName(task.division)}
                        </span>
                        <span className={`text-[8px] px-2.5 py-1 border rounded-lg font-mono font-bold uppercase tracking-wide ${getStatusBadge(task.status)}`}>
                          {statusLabels[task.status]}
                        </span>
                      </div>
                      <h4 id={`task-title-${task.id}`} className="text-sm font-bold text-slate-800 leading-snug">{task.title}</h4>
                    </div>

                    {/* Quick states transition available or button indicator */}
                    <div className="flex gap-2 items-center text-xs">
                      {role === 'team' && (
                        <>
                          {task.isReminded && (
                            <button
                              id={`btn-task-ack-alarm-${task.id}`}
                              onClick={() => onAcknowledgeReminder && onAcknowledgeReminder(activePlan!.id, task.id)}
                              className="px-2.5 py-1.5 text-[9.5px] font-extrabold rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition flex items-center gap-1 cursor-pointer shadow-xs border border-orange-700 animate-pulse animate-pulse-subtle"
                              title="Click to acknowledge this supervisor check-in alarm"
                            >
                              🔔 Acknowledge Alarm
                            </button>
                          )}
                          {task.status !== 'completed' && task.status !== 'review' && (
                            <>
                              {task.status === 'pending' && (
                                <button
                                  id={`btn-task-start-${task.id}`}
                                  onClick={() => onUpdateTaskStatus(activePlan!.id, task.id, 'in_progress')}
                                  className="px-3 py-1.5 text-[10px] font-extrabold rounded-xl border border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 hover:text-indigo-800 transition cursor-pointer"
                                >
                                  Start Task
                                </button>
                              )}
                              {task.status === 'in_progress' && (
                                <button
                                  id={`btn-task-submit-trigger-${task.id}`}
                                  onClick={() => {
                                    setSubmittingTaskId(task.id);
                                    setSubmitUrl('');
                                    setSubmitNote('');
                                  }}
                                  className="px-3 py-1.5 text-[10px] font-extrabold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100"
                                >
                                  Submit Work
                                </button>
                              )}
                            </>
                          )}
                        </>
                      )}

                      {role === 'supervisor' && task.status !== 'completed' && task.status !== 'review' && (
                        <button
                          id={`btn-task-trigger-alarm-${task.id}`}
                          type="button"
                          onClick={() => onSendReminder && onSendReminder(activePlan!.id, task.id)}
                          className={`px-3 py-1.5 text-[10px] font-extrabold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                            task.isReminded
                              ? 'bg-orange-600 text-white hover:opacity-90'
                              : 'bg-white border border-orange-500 text-orange-600 hover:bg-orange-50'
                          }`}
                          title="Trigger/Resend priority checklist check-in reminder and audio chime alert"
                        >
                          🚨 {task.isReminded ? 'Alarm Sent (Resend)' : 'Send Reminder Alarm'}
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-semibold pr-4 mt-2.5">{task.description}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 mt-3.5 text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1 font-bold text-slate-550">
                      <Users size={12} className="text-indigo-500" /> {task.assignee || 'Unspecified Team Member'}
                    </span>
                    {task.dueDate && (
                      <span className="flex items-center gap-1 font-bold text-slate-400">
                        <Clock size={12} className="text-indigo-400" /> Due: {task.dueDate}
                      </span>
                    )}
                  </div>

                  {/* Submit Panel Input Expandable for Team Member */}
                  {role === 'team' && submittingTaskId === task.id && (
                    <div className="border border-slate-200 rounded-2xl p-4.5 bg-slate-50/70 mt-3.5 animate-fade-in text-xs">
                      <span className="font-extrabold text-slate-850 block mb-2 font-display">Configure Deliverable Work Screener</span>
                      {submissionError && <div className="text-red-700 bg-red-50 p-2 rounded-lg font-bold mb-3">{submissionError}</div>}
                      
                      <div className="mb-3">
                        <label className="block text-slate-550 mb-1 font-bold">Deliverable Reference (Vimeo, Drive Link or description)</label>
                        <input
                          id="input-submit-url"
                          type="text"
                          placeholder="https://vimeo.com/... or Google Drive draft link"
                          value={submitUrl}
                          onChange={e => setSubmitUrl(e.target.value)}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden text-slate-800 focus:ring-1 focus:ring-indigo-505"
                        />
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-slate-550 mb-1 font-bold">Message Note or details to supervisor</label>
                        <textarea
                          id="input-submit-note"
                          rows={2}
                          placeholder="e.g. Rendered in H.264 profile, graphics adapted following palette style specs."
                          value={submitNote}
                          onChange={e => setSubmitNote(e.target.value)}
                          className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white outline-hidden text-slate-800"
                        />
                      </div>

                      <div className="flex justify-end gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSubmittingTaskId(null)}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          id={`btn-task-submit-confirm-${task.id}`}
                          type="button"
                          onClick={() => handleTeamSubmitWork(task.id)}
                          className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold hover:bg-indigo-700 transition cursor-pointer"
                        >
                          Submit Draft for Review
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Submission details shown below task card */}
                  {task.deliverableUrl && (
                    <div className="mt-4 p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl text-xs">
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="font-extrabold text-indigo-700 flex items-center gap-1 uppercase tracking-wider text-[9px] font-mono">
                          <Sparkles size={11} className="text-indigo-600 animate-pulse" /> Screener Draft Submitted
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold font-mono">
                          {new Date(task.updatedAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="space-y-1.5 pl-0.5 mt-2 font-medium">
                        <p className="text-slate-700 flex items-baseline gap-1.5">
                          <span className="text-slate-400 uppercase tracking-wide text-[9px] font-extrabold font-mono shrink-0 w-16">Reference:</span>
                          <a 
                            href={task.deliverableUrl.startsWith('http') ? task.deliverableUrl : '#'} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-indigo-600 font-black hover:underline hover:text-indigo-800 flex items-center gap-0.5 break-all"
                          >
                            {task.deliverableUrl}
                          </a>
                        </p>
                        {task.deliverableNote && (
                          <p className="text-slate-600 flex items-baseline gap-1.5">
                            <span className="text-slate-400 uppercase tracking-wide text-[9px] font-extrabold font-mono shrink-0 w-16">Note:</span>
                            <span className="italic">"{task.deliverableNote}"</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Supervisor Feedback displayed */}
                  {task.feedback && (
                    <div className="mt-3 p-4 rounded-xl text-xs border bg-emerald-50/20 border-emerald-100 flex items-start gap-2.5">
                      <CheckCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold text-emerald-850 uppercase font-mono tracking-wider text-[9px] block">Supervisor Quality Check Pass</span>
                        <p className="text-slate-650 mt-1 italic font-medium">"{task.feedback}"</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
