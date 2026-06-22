import React, { useState } from 'react';
import { User, UserRole, Division } from '../types';
import { KeyRound, UserPlus, LogIn, Sparkles, AlertCircle, ShieldAlert, Users, Film, Paintbrush, Layers, Video } from 'lucide-react';

const DEFAULTS: User[] = [
  {
    id: 'user_alex',
    username: 'alex',
    name: 'Supervisor Alex',
    role: 'supervisor',
    division: 'all',
    password: 'password',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_jordan',
    username: 'jordan',
    name: 'Jordan (Video Specialist)',
    role: 'team',
    division: 'video',
    password: 'password',
    createdAt: new Date().toISOString()
  },
  {
    id: 'user_taylor',
    username: 'taylor',
    name: 'Taylor (Branding Designer)',
    role: 'team',
    division: 'branding',
    password: 'password',
    createdAt: new Date().toISOString()
  }
];

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  // General Form States
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [role, setRole] = useState<UserRole>('team');
  const [division, setDivision] = useState<Division>('video');

  // Load existing users or initialize with defaults
  const getStoredUsers = (): User[] => {
    const stored = localStorage.getItem('registered_users');
    if (!stored) {
      localStorage.setItem('registered_users', JSON.stringify(DEFAULTS));
      return DEFAULTS;
    }
    return JSON.parse(stored);
  };

  const [registeredUsers, setRegisteredUsers] = useState<User[]>(getStoredUsers);

  const hasSupervisor = registeredUsers.some(u => u.role === 'supervisor');

  const handleClearSupervisors = () => {
    const currentUsers = getStoredUsers();
    const updated = currentUsers.filter(u => u.role !== 'supervisor');
    localStorage.setItem('registered_users', JSON.stringify(updated));
    setRegisteredUsers(updated);
    setRole('team'); // fallback of chosen option
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const formattedUsername = username.trim().toLowerCase();
    
    if (!formattedUsername || !password) {
      setError('Please fill in both username and password.');
      return;
    }

    const currentUsers = getStoredUsers();

    if (isSignUp) {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }

      // Check username collision
      const exists = currentUsers.some(u => u.username === formattedUsername);
      if (exists) {
        setError('Username is already taken. Please try another one.');
        return;
      }

      // If they tried to submit as a supervisor but one already exists, prevent it
      if (role === 'supervisor' && currentUsers.some(u => u.role === 'supervisor')) {
        setError('A supervisor account already exists. Only one supervisor admin is allowed.');
        return;
      }

      // Register new user
      const newUser: User = {
        id: `user_${Date.now()}`,
        username: formattedUsername,
        name: fullName.trim(),
        role,
        division: role === 'supervisor' ? 'all' : division,
        password: password,
        createdAt: new Date().toISOString()
      };

      const updatedList = [...currentUsers, newUser];
      localStorage.setItem('registered_users', JSON.stringify(updatedList));
      setRegisteredUsers(updatedList);
      onLoginSuccess(newUser);
    } else {
      // Find matching user
      const foundUser = currentUsers.find(
        u => u.username === formattedUsername && u.password === password
      );

      if (!foundUser) {
        setError('Invalid username or password. Check the demo accounts below!');
        return;
      }

      onLoginSuccess(foundUser);
    }
  };

  // Switcher Helper to trigger demo login
  const handleQuickLogin = (demoUser: User) => {
    // Ensure user is present in localized list
    const currentUsers = getStoredUsers();
    if (!currentUsers.some(u => u.username === demoUser.username)) {
      currentUsers.push(demoUser);
      localStorage.setItem('registered_users', JSON.stringify(currentUsers));
      setRegisteredUsers(currentUsers);
    }
    onLoginSuccess(demoUser);
  };

  return (
    <div id="auth-panel-container" className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 md:p-8 antialiased">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-250 shadow-sleek-lg overflow-hidden flex flex-col">
        {/* Banner Top */}
        <div className="bg-orange-600 text-white p-6 relative overflow-hidden flex flex-col gap-1.5 border-b border-orange-700">
          <div className="absolute right-[-10px] bottom-[-20px] text-orange-500 opacity-20 pointer-events-none">
            <Sparkles size={160} />
          </div>
          <div className="flex items-center gap-2.5 z-10">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-lg font-display">
              C
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest bg-white/15 px-2 py-0.5 rounded-md font-bold text-orange-100">
              Active Control Center
            </span>
          </div>
          <h2 className="text-xl font-display font-black tracking-tight mt-1.5 z-10 leading-tight">
            CreativeOps Portal
          </h2>
          <p className="text-orange-100 text-[11px] leading-relaxed max-w-[90%] z-10 font-bold">
            Sign in to access action maps, deliverable milestones, and supervisor alarm channels.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-205">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false);
              setError('');
            }}
            className={`flex-1 py-3 text-center text-xs font-bold leading-none tracking-wider uppercase transition border-b-2 font-display cursor-pointer ${
              !isSignUp 
                ? 'border-orange-600 text-orange-600 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Sign In Account
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true);
              setError('');
            }}
            className={`flex-1 py-3 text-center text-xs font-bold leading-none tracking-wider uppercase transition border-b-2 font-display cursor-pointer ${
              isSignUp 
                ? 'border-orange-600 text-orange-600 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleAuthSubmit} className="p-6 flex-1 flex flex-col gap-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[11px] font-bold rounded-xl flex items-start gap-2 animate-pulse">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest font-mono">
                Full Display Name
              </label>
              <input
                type="text"
                placeholder="e.g., Sarah Connor"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none font-medium h-10 shadow-sm"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest font-mono">
              Username
            </label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none font-medium h-10 shadow-sm lowercase"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest font-mono">
              Secure Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none font-medium h-10 shadow-sm"
            />
          </div>

          {isSignUp && (
            <div className="space-y-3.5 mt-2 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest font-mono block">
                  Assign Portal Role:
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setRole('team')}
                    className={`p-2.5 rounded-xl border transition flex items-center justify-center gap-1.5 select-none cursor-pointer ${
                      role === 'team'
                        ? 'bg-orange-600 border-orange-600 text-white font-extrabold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Users size={13} />
                    Creative Team
                  </button>
                  <button
                    type="button"
                    disabled={hasSupervisor}
                    onClick={() => {
                      if (!hasSupervisor) {
                        setRole('supervisor');
                      }
                    }}
                    className={`p-2.5 rounded-xl border transition flex items-center justify-center gap-1.5 select-none ${
                      role === 'supervisor'
                        ? 'bg-orange-600 border-orange-600 text-white font-extrabold cursor-pointer'
                        : hasSupervisor
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer'
                    }`}
                    title={hasSupervisor ? "A Supervisor account already exists. Click below to reset." : "Register as Supervisor"}
                  >
                    <ShieldAlert size={13} />
                    Supervisor
                  </button>
                </div>
              </div>

              {hasSupervisor && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl space-y-1 text-[10.5px]">
                  <p className="font-extrabold text-orange-950">🚨 Supervisor Role Locked</p>
                  <p className="text-orange-850 font-bold leading-normal">
                    To prevent multiple supervisor accounts, only one supervisor is allowed. Register yourself as the sole admin by resetting the existing one:
                  </p>
                  <button
                    type="button"
                    onClick={handleClearSupervisors}
                    className="mt-1.5 bg-orange-600 hover:bg-orange-700 text-white text-[9.5px] font-extrabold px-2.5 py-1.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1 shadow-xs select-none"
                  >
                    ⚡ Reset Existing Supervisor Account
                  </button>
                </div>
              )}

              {role === 'team' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest font-mono block">
                    Speciality Division:
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value as Division)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-bold focus:ring-1 focus:ring-orange-500 outline-none capitalize text-slate-700 shadow-sm h-10"
                  >
                    <option value="video">🎥 Video Production</option>
                    <option value="branding">🎨 Branding & Graphics</option>
                    <option value="motion">🎬 Motion Graphics</option>
                    <option value="marketing">🌐 Marketing & Comms</option>
                  </select>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs font-display rounded-xl transition shadow-md shadow-orange-950/15 cursor-pointer mt-2 hover:translate-y-[-1px] active:translate-y-[0px] flex items-center justify-center gap-2 h-10 select-none"
          >
            {isSignUp ? <UserPlus size={15} /> : <LogIn size={15} />}
            {isSignUp ? 'Create & Sign In' : 'Sign In Now'}
          </button>
        </form>

        {/* Demo Fast Account Quick link */}
        <div className="px-6 pb-6 pt-2 bg-slate-50/70 border-t border-slate-200/50">
          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest font-mono block mb-2 px-1 text-center">
            🧪 Demo Shortcuts (Skip Registration)
          </span>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin(DEFAULTS[0])}
              className="w-full px-3 py-2 bg-white hover:bg-orange-50 hover:border-orange-350 transition border border-slate-200 rounded-xl flex items-center justify-between text-[11px] font-bold text-slate-700 cursor-pointer select-none"
            >
              <span className="flex items-center gap-1.5">
                <ShieldAlert size={12} className="text-orange-600" />
                <span>Alex (Supervisor)</span>
              </span>
              <span className="text-[9px] font-mono text-slate-400">PW: password</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin(DEFAULTS[1])}
              className="w-full px-3 py-2 bg-white hover:bg-orange-50 hover:border-orange-350 transition border border-slate-200 rounded-xl flex items-center justify-between text-[11px] font-bold text-slate-700 cursor-pointer select-none"
            >
              <span className="flex items-center gap-1.5">
                <Video size={12} className="text-indigo-600" />
                <span>Jordan (Video Specialist)</span>
              </span>
              <span className="text-[9px] font-mono text-slate-400">PW: password</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin(DEFAULTS[2])}
              className="w-full px-3 py-2 bg-white hover:bg-orange-50 hover:border-orange-350 transition border border-slate-200 rounded-xl flex items-center justify-between text-[11px] font-bold text-slate-700 cursor-pointer select-none"
            >
              <span className="flex items-center gap-1.5">
                <Paintbrush size={12} className="text-rose-600" />
                <span>Taylor (Branding Designer)</span>
              </span>
              <span className="text-[9px] font-mono text-slate-400">PW: password</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
