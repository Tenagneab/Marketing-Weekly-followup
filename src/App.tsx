import { useState, useEffect } from 'react';
import { Direction, WeeklyPlan, Task, Division, UserRole, TaskStatus, User } from './types';
import { INITIAL_DIRECTIONS, INITIAL_WEEKLY_PLANS } from './data/mockData';
import DashboardStats from './components/DashboardStats';
import DirectionsSection from './components/DirectionsSection';
import WeeklyPlansSection from './components/WeeklyPlansSection';
import ProgressCheckingSection from './components/ProgressCheckingSection';
import FileStorageSection from './components/FileStorageSection';
import AuthScreen from './components/AuthScreen';
import { api } from './lib/api';
import { ShieldAlert, Users, Layers, Video, Paintbrush, Film, Info, LayoutDashboard, Calendar, Eye, HelpCircle, ExternalLink, BellRing, LogOut, HardDrive } from 'lucide-react';

// Alert/Alarm synthesizer tone generator
const playSynthSound = (type: 'alarm' | 'success') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    if (type === 'alarm') {
      const playBeep = (delay: number, freq: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration - 0.01);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };
      // Sharp ring-ring double alert for urgent checking
      playBeep(0, 880, 0.12);
      playBeep(0.18, 880, 0.12);
      playBeep(0.36, 1100, 0.25);
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    }
  } catch (err) {
    console.warn("Audio feedback blocked or unsupported until interaction", err);
  }
};

export default function App() {
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'alarm'; id: number } | null>(null);

  // Clear toast after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load initial data from localStorage or mock data
  const [directions, setDirections] = useState<Direction[]>(() => {
    const saved = localStorage.getItem('team_directions');
    return saved ? JSON.parse(saved) : INITIAL_DIRECTIONS;
  });

  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>(() => {
    const saved = localStorage.getItem('weekly_plans');
    return saved ? JSON.parse(saved) : INITIAL_WEEKLY_PLANS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('active_authorized_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>('supervisor');
  const [teamDivision, setTeamDivision] = useState<Division | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'plans' | 'directions' | 'reviews' | 'files'>('plans');

  // Verify and sync active session validity check with Database server on component mount
  useEffect(() => {
    async function verifySession() {
      const token = api.getToken();
      if (currentUser) {
        if (!token) {
          handleSignOut();
          return;
        }
        try {
          await api.getMe();
        } catch (err) {
          // Force sign out if session token is expired / invalid
          handleSignOut();
        }
      }
    }
    verifySession();
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('team_directions', JSON.stringify(directions));
  }, [directions]);

  useEffect(() => {
    localStorage.setItem('weekly_plans', JSON.stringify(weeklyPlans));
  }, [weeklyPlans]);

  // Sync currentRole and division with currentUser
  useEffect(() => {
    if (currentUser) {
      setCurrentRole(currentUser.role);
      // Default to user's division, or 'all' if they are supervisor
      setTeamDivision(currentUser.role === 'supervisor' ? 'all' : currentUser.division);
    }
  }, [currentUser]);

  // Auth Handler functions
  const handleLoginSuccess = (user: User) => {
    localStorage.setItem('active_authorized_user', JSON.stringify(user));
    setCurrentUser(user);
    playSynthSound('success');
    setToast({
      message: `🔓 Access Granted! Welcome back, ${user.name}.`,
      type: 'success',
      id: Date.now()
    });
  };

  const handleSignOut = async () => {
    await api.logout();
    localStorage.removeItem('active_authorized_user');
    setCurrentUser(null);
    playSynthSound('success');
    setToast({
      message: `🔒 Signed out successfully. See you next time!`,
      type: 'success',
      id: Date.now()
    });
  };

  // Handler functions
  const handleAddDirection = (newDir: Omit<Direction, 'id' | 'createdAt' | 'supervisorName'>) => {
    const direction: Direction = {
      ...newDir,
      id: `dir_${Date.now()}`,
      createdAt: new Date().toISOString(),
      supervisorName: currentUser?.name || 'Supervisor'
    };
    setDirections(prev => [direction, ...prev]);
  };

  const handleDeleteDirection = (id: string) => {
    setDirections(prev => prev.filter(d => d.id !== id));
  };

  const handleAddTask = (planId: string, newTask: Omit<Task, 'id' | 'status' | 'updatedAt'>) => {
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;
      
      const task: Task = {
        ...newTask,
        id: `task_${Date.now()}`,
        status: 'pending',
        updatedAt: new Date().toISOString()
      };

      return {
        ...plan,
        tasks: [...plan.tasks, task]
      };
    }));
  };

  const handleUpdateTaskStatus = (planId: string, taskId: string, status: TaskStatus) => {
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;
      
      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status,
          isReminded: false, // automatic clear on status update
          updatedAt: new Date().toISOString()
        };
      });

      return {
        ...plan,
        tasks: updatedTasks
      };
    }));
  };

  const handleAddWeeklyPlan = (weekNumber: number, title: string, startDate: string, endDate: string) => {
    // Check if this week already exists
    if (weeklyPlans.some(p => p.weekNumber === weekNumber)) {
      alert(`A weekly plan for Week ${weekNumber} already exists in records.`);
      return;
    }

    const newPlan: WeeklyPlan = {
      id: `week_${Date.now()}`,
      weekNumber,
      year: 2026,
      title,
      startDate,
      endDate,
      isCurrent: true,
      tasks: []
    };

    // Mark previous plans as not current
    setWeeklyPlans(prev => prev.map(p => ({ ...p, isCurrent: false })).concat(newPlan));
  };

  const handleTeamSubmitWork = (planId: string, taskId: string, deliverableUrl: string, deliverableNote: string) => {
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;

      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status: 'review' as TaskStatus,
          deliverableUrl,
          deliverableNote,
          isReminded: false, // auto clear on submit
          updatedAt: new Date().toISOString()
        };
      });

      return {
        ...plan,
        tasks: updatedTasks
      };
    }));
  };

  const handleApproveTask = (planId: string, taskId: string, feedback: string) => {
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;

      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status: 'completed' as TaskStatus,
          feedback,
          isReminded: false,
          updatedAt: new Date().toISOString()
        };
      });

      return {
        ...plan,
        tasks: updatedTasks
      };
    }));
  };

  const handleRejectTask = (planId: string, taskId: string, feedback: string) => {
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;

      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status: 'in_progress' as TaskStatus, // send back to in progress
          feedback, // update feedback explaining requested changes
          isReminded: false,
          updatedAt: new Date().toISOString()
        };
      });

      return {
        ...plan,
        tasks: updatedTasks
      };
    }));
  };

  const handleSendReminder = (planId: string, taskId: string) => {
    let taskTitle = '';
    let assigneeName = '';
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;
      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        taskTitle = task.title;
        assigneeName = task.assignee || 'Specialist';
        return {
          ...task,
          isReminded: true,
          reminderSentAt: new Date().toISOString()
        };
      });
      return { ...plan, tasks: updatedTasks };
    }));
    playSynthSound('alarm');
    setToast({
      message: `🚨 Alarm Reminded! Sent urgent notification to ${assigneeName} for "${taskTitle}"`,
      type: 'alarm',
      id: Date.now()
    });
  };

  const handleAcknowledgeReminder = (planId: string, taskId: string) => {
    let taskTitle = '';
    setWeeklyPlans(prev => prev.map(plan => {
      if (plan.id !== planId) return plan;
      const updatedTasks = plan.tasks.map(task => {
        if (task.id !== taskId) return task;
        taskTitle = task.title;
        return {
          ...task,
          isReminded: false
        };
      });
      return { ...plan, tasks: updatedTasks };
    }));
    playSynthSound('success');
    setToast({
      message: `🔔 Alarm Acknowledged for "${taskTitle}". Keep up the great work!`,
      type: 'success',
      id: Date.now()
    });
  };

  const activePlan = weeklyPlans.find(p => p.isCurrent) || weeklyPlans[weeklyPlans.length - 1] || null;

  // Active reviews pending counter
  const pendingReviewsCount = weeklyPlans.reduce((acc, plan) => {
    return acc + plan.tasks.filter(t => t.status === 'review').length;
  }, 0);

  if (!currentUser) {
    return (
      <div id="auth-main-wrapper" className="relative min-h-screen bg-slate-100">
        {toast && (
          <div 
            key={toast.id}
            className="fixed top-4 right-4 z-50 flex items-center gap-3.5 px-5 py-4 rounded-2xl border transition-all duration-300 animate-fade-in shadow-xl max-w-sm bg-slate-900 border-slate-800 text-white shadow-slate-950/25"
          >
            <div className="text-xl animate-bounce shrink-0">🔔</div>
            <div className="flex-1 text-xs font-bold">
              <p className="leading-snug">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast(null)} 
              className="text-white hover:opacity-70 p-1 font-bold cursor-pointer transition select-none text-sm"
            >
              ×
            </button>
          </div>
        )}
        <AuthScreen onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16 antialiased relative">
      {/* Premium Notification Floating Toast Alert */}
      {toast && (
        <div 
          key={toast.id}
          className={`fixed top-4 right-4 z-50 flex items-center gap-3.5 px-5 py-4 rounded-2xl border transition-all duration-300 animate-fade-in shadow-xl max-w-sm ${
            toast.type === 'alarm' 
              ? 'bg-orange-600 border-orange-500 text-white shadow-orange-950/20' 
              : 'bg-slate-900 border-slate-800 text-white shadow-slate-950/25'
          }`}
        >
          <div className="text-xl animate-bounce shrink-0">{toast.type === 'alarm' ? '🚨' : '🔔'}</div>
          <div className="flex-1">
            <h5 className="font-extrabold text-[10px] uppercase tracking-wider opacity-90">{toast.type === 'alarm' ? 'Priority Alarm' : 'Success'}</h5>
            <p className="text-[10px] font-bold leading-relaxed mt-0.5">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)} 
            className="text-white hover:opacity-70 p-1 font-bold cursor-pointer transition select-none text-sm"
          >
            ×
          </button>
        </div>
      )}



      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Brand/App Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-100 shrink-0">
              <span className="text-white font-bold text-xl font-display">C</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-display font-bold text-slate-800 tracking-tight">CreativeOps Portal</h1>
                <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-md text-[9px] font-bold font-mono uppercase tracking-wider">v2.2</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Video Production • Branding/Graphics • Motion Graphics • Joint Marketing</p>
            </div>
          </div>

          {/* User Profile Info & View Simulator / Switcher & Sign Out */}
          <div className="flex flex-wrap items-center gap-3 justify-start lg:justify-end">
            
            {/* Active User Card Details */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-250 px-3 py-1.5 rounded-2xl shadow-xs">
              <div className="w-7 h-7 bg-orange-655 text-orange-600 bg-orange-100 rounded-lg flex items-center justify-center font-extrabold text-xs border border-orange-200">
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-800 leading-none">{currentUser?.name}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`px-1.5 py-0.5 text-[8.5px] font-mono leading-none rounded font-extrabold uppercase tracking-wide ${
                    currentUser?.role === 'supervisor' ? 'bg-orange-100 text-orange-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {currentUser?.role}
                  </span>
                  {currentUser?.role === 'team' && (
                    <span className="text-[9px] text-slate-400 capitalize font-mono font-bold">
                      {currentUser?.division} scope
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Role simulator for supervisors */}
            {currentUser?.role === 'supervisor' ? (
              <div className="bg-slate-100 p-1 rounded-2xl border border-slate-200 flex items-center gap-1 shadow-xs">
                <button
                  id="role-switch-supervisor"
                  onClick={() => {
                    setCurrentRole('supervisor');
                    setTeamDivision('all');
                  }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                    currentRole === 'supervisor'
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Simulate Supervisor Administration Screen"
                >
                  <ShieldAlert size={12} />
                  <span>Supervisor View</span>
                </button>
                <button
                  id="role-switch-team"
                  onClick={() => {
                    setCurrentRole('team');
                    setTeamDivision('video');
                  }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                    currentRole === 'team'
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Simulate Team Member Workspace screen"
                >
                  <Users size={12} />
                  <span>Team Portal</span>
                </button>
              </div>
            ) : null}

            {/* Division Selector if they are in Team view */}
            {currentRole === 'team' && (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-extrabold font-mono uppercase tracking-wider">Scope:</span>
                <select
                  id="select-team-division-scope"
                  value={teamDivision}
                  onChange={(e) => setTeamDivision(e.target.value as Division | 'all')}
                  className="px-2.5 py-1.5 border border-slate-200 bg-white rounded-xl text-xs font-bold font-display focus:ring-1 focus:ring-orange-500 outline-none capitalize shadow-sm text-slate-700"
                >
                  <option value="video">🎥 Video Production</option>
                  <option value="branding">🎨 Branding & Graphics</option>
                  <option value="motion">🎬 Motion Graphics</option>
                  <option value="marketing">🌐 Marketing & Joint</option>
                  <option value="all">👁️ General Oversight</option>
                </select>
              </div>
            )}

            {/* Sign Out Action Button */}
            <button
              id="auth-logout-btn"
              onClick={handleSignOut}
              className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-orange-655 hover:border-orange-300 rounded-xl transition flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shadow-xs hover:bg-orange-50/50"
              title="Sign Out of Portal"
            >
              <LogOut size={13} className="text-slate-400 hover:text-orange-600" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Core View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Dynamic Interactive Stats bar matching current selections */}
        <DashboardStats activePlan={activePlan} />

        {/* Section Navigation Tabs */}
        <div id="navigation-tabs" className="flex border-b border-slate-200 mb-8 overflow-x-auto pb-px gap-8">
          <button
            id="tab-btn-plans"
            onClick={() => setActiveTab('plans')}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 hover:border-orange-600 hover:text-orange-600 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'plans' 
                ? 'border-orange-600 text-orange-700 font-extrabold' 
                : 'border-transparent text-slate-400'
            }`}
          >
            <Calendar size={14} />
            Weekly Schedules
          </button>
          
          <button
            id="tab-btn-directions"
            onClick={() => setActiveTab('directions')}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 hover:border-orange-600 hover:text-orange-600 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'directions' 
                ? 'border-orange-600 text-orange-700 font-extrabold' 
                : 'border-transparent text-slate-400'
            }`}
          >
            <Layers size={14} />
            Daily Directives ({directions.length})
          </button>

          <button
            id="tab-btn-reviews"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 hover:border-orange-600 hover:text-orange-600 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'reviews' 
                ? 'border-orange-600 text-orange-700 font-extrabold' 
                : 'border-transparent text-slate-400'
            }`}
          >
            <Eye size={14} />
            QC Review Desk
            {pendingReviewsCount > 0 && (
              <span className="ml-1.5 bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full ring-1 ring-orange-200">
                {pendingReviewsCount}
              </span>
            )}
          </button>

          <button
            id="tab-btn-files"
            onClick={() => setActiveTab('files')}
            className={`pb-3 text-xs font-bold tracking-wider uppercase border-b-2 hover:border-orange-600 hover:text-orange-600 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'files' 
                ? 'border-orange-600 text-orange-700 font-extrabold' 
                : 'border-transparent text-slate-400'
            }`}
          >
            <HardDrive size={14} />
            Private Files Drive
          </button>
        </div>

        {/* Panel renderers depending on selected tab */}
        <div className="animate-fade-in">
          {activeTab === 'plans' && (
            <WeeklyPlansSection
              plans={weeklyPlans}
              role={currentRole}
              selectedDivision={currentRole === 'team' ? teamDivision : 'all'}
              onAddTask={handleAddTask}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onAddWeeklyPlan={handleAddWeeklyPlan}
              onSubmitWork={handleTeamSubmitWork}
              onSendReminder={handleSendReminder}
              onAcknowledgeReminder={handleAcknowledgeReminder}
            />
          )}

          {activeTab === 'directions' && (
            <DirectionsSection
              directions={directions}
              role={currentRole}
              selectedDivision={currentRole === 'team' ? teamDivision : 'all'}
              onAddDirection={handleAddDirection}
              onDeleteDirection={handleDeleteDirection}
            />
          )}

          {activeTab === 'reviews' && (
            <ProgressCheckingSection
              plans={weeklyPlans}
              role={currentRole}
              onApproveTask={handleApproveTask}
              onRejectTask={handleRejectTask}
            />
          )}

          {activeTab === 'files' && currentUser && (
            <FileStorageSection
              currentUser={currentUser}
            />
          )}
        </div>

        {/* Informative Guidance Footer */}
        <div className="mt-8 p-4 bg-white border border-gray-150 rounded-xl flex items-start gap-3 text-xs text-gray-500 animate-fade-in">
          <Info size={16} className="text-gray-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-gray-700">Team Collaboration Workflows Supported:</span>
            <ul className="list-disc list-inside space-y-1 mt-1 font-medium pl-1">
              <li><strong>Directions Tab:</strong> As the supervisor, issue guidelines for specific divisions. Shift back to Team mode to view the guidelines filter dynamically.</li>
              <li><strong>Weekly Schedules:</strong> Set up week overview cycles and assign checklist criteria to specialists (Elena, Marcus, Chloe, etc.).</li>
              <li><strong>Check Progress & Submissions:</strong> Switch to "Team Portal Mode", change status to <em>Active Draft</em>, trigger <em>Submit Work</em> and upload a Figma/Vimeo reference link.</li>
              <li><strong>QC Review Desk:</strong> Toggle back to &ldquo;Supervisor View Mode&rdquo; and click the <em>QC Review Desk</em> tab. Review the deliverable live and provide approval feedback or correction requests instant-synced.</li>
            </ul>
          </div>
        </div>

      </main>
    </div>
  );
}
