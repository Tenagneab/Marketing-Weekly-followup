import React, { useState } from 'react';
import { Direction, Division, UserRole } from '../types';
import { Megaphone, AlertCircle, Plus, Filter, Calendar, Trash2, X } from 'lucide-react';

interface DirectionsSectionProps {
  directions: Direction[];
  role: UserRole;
  selectedDivision: Division | 'all';
  onAddDirection: (direction: Omit<Direction, 'id' | 'createdAt' | 'supervisorName'>) => void;
  onDeleteDirection: (id: string) => void;
}

export default function DirectionsSection({
  directions,
  role,
  selectedDivision,
  onAddDirection,
  onDeleteDirection,
}: DirectionsSectionProps) {
  const [filter, setFilter] = useState<Division | 'all' | 'all-divisions'>('all-divisions');
  const [isAdding, setIsAdding] = useState(false);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetDivision, setTargetDivision] = useState<Division | 'all'>('all');
  const [isImportant, setIsImportant] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Please fill out both the title and raw instruction content.');
      return;
    }
    
    onAddDirection({
      title: title.trim(),
      content: content.trim(),
      division: targetDivision,
      isImportant,
    });

    // Reset Form
    setTitle('');
    setContent('');
    setTargetDivision('all');
    setIsImportant(false);
    setIsAdding(false);
    setFormError('');
  };

  // Filter logic
  const filteredDirections = directions.filter(dir => {
    if (filter === 'all-divisions') return true;
    return dir.division === filter;
  });

  const getDivisionBadgeStyle = (div: Division | 'all') => {
    switch (div) {
      case 'video':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'branding':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'motion':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'marketing':
      case 'all':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getDivisionName = (div: Division | 'all') => {
    if (div === 'all') return 'All Divisions';
    if (div === 'marketing') return 'Marketing Joint';
    if (div === 'video') return 'Video';
    if (div === 'branding') return 'Branding';
    if (div === 'motion') return 'Motion';
    return div;
  };

  return (
    <div id="directions-container" className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm mb-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 mb-6 gap-4">
        <div>
          <h3 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            <Megaphone size={20} className="text-indigo-600" />
            Supervisor Directions & Directives
          </h3>
          <p className="text-xs text-slate-500 mt-1">Official guidelines, creative parameters, and operational protocols</p>
        </div>

        {role === 'supervisor' && !isAdding && (
          <button
            id="btn-add-direction"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-indigo-600 transition shadow-lg shadow-slate-200 cursor-pointer"
          >
            <Plus size={16} />
            + Post Directive
          </button>
        )}
      </div>

      {/* Expandable Form (Supervisor Only) */}
      {role === 'supervisor' && isAdding && (
        <form onSubmit={handleSubmit} id="form-new-direction" className="bg-slate-50/70 border border-slate-200 p-6 rounded-2xl mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-mono font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
              Drafting New Instructions
            </h4>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setFormError('');
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
              title="Cancel editing"
            >
              <X size={16} />
            </button>
          </div>

          {formError && (
            <div className="mb-4 p-3 bg-red-100/60 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle size={15} />
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Directive Title</label>
              <input
                id="input-direction-title"
                type="text"
                placeholder="e.g., Export Standards, Typography constraints"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden bg-white text-slate-800"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Division</label>
              <select
                id="select-direction-division"
                value={targetDivision}
                onChange={e => setTargetDivision(e.target.value as Division | 'all')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden bg-white capitalize text-slate-800 font-medium"
              >
                <option value="all">Unassigned / All Divisions</option>
                <option value="video">Video Production Team</option>
                <option value="branding">Branding & Graphics Team</option>
                <option value="motion">Motion Graphics Team</option>
                <option value="marketing">Marketing (Joint Department)</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">Content / Instruction Body</label>
            <textarea
              id="input-direction-content"
              rows={3}
              placeholder="List instructions, aspect ratios, target loudness levels, reference links, etc. Be precise."
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden bg-white text-slate-800"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between items-start gap-4 pt-1 mb-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                id="checkbox-direction-important"
                type="checkbox"
                checked={isImportant}
                onChange={e => setIsImportant(e.target.checked)}
                className="rounded-sm border-slate-300 text-indigo-650 focus:ring-indigo-500"
              />
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                Mark as Highly Important (Red banner highlight)
              </span>
            </label>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-750 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                id="btn-save-direction"
                type="submit"
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-md shadow-indigo-100"
              >
                Publish Directive
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Toolbar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hidden border-b border-slate-100">
        <span className="text-[10px] font-extrabold text-slate-400 flex items-center gap-1 font-mono uppercase tracking-widest mr-2">
          <Filter size={12} /> Filter by scope:
        </span>
        <button
          onClick={() => setFilter('all-divisions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
            filter === 'all-divisions' 
              ? 'bg-indigo-600 border-indigo-650 text-white shadow-sleek' 
              : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
          }`}
        >
          All Instructions
        </button>
        <button
          onClick={() => setFilter('video')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
            filter === 'video' 
              ? 'bg-indigo-600 border-indigo-650 text-white shadow-sleek' 
              : 'bg-indigo-50/50 border-indigo-100 text-indigo-700 hover:bg-indigo-50'
          }`}
        >
          Video Production
        </button>
        <button
          onClick={() => setFilter('branding')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
            filter === 'branding' 
              ? 'bg-rose-600 border-rose-650 text-white shadow-sleek' 
              : 'bg-rose-50/50 border-rose-100 text-rose-700 hover:bg-rose-50'
          }`}
        >
          Branding & Graphics
        </button>
        <button
          onClick={() => setFilter('motion')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
            filter === 'motion' 
              ? 'bg-amber-650 border-amber-650 text-white shadow-sleek' 
              : 'bg-amber-50/50 border-amber-100 text-amber-700 hover:bg-amber-50'
          }`}
        >
          Motion Graphics
        </button>
        <button
          onClick={() => setFilter('marketing')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
            filter === 'marketing' 
              ? 'bg-emerald-600 border-emerald-650 text-white shadow-sleek' 
              : 'bg-emerald-50/50 border-emerald-100 text-emerald-700 hover:bg-emerald-50'
          }`}
        >
          Joint Marketing
        </button>
      </div>

      {/* Directives Cards Deck */}
      {filteredDirections.length === 0 ? (
        <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
          <p className="text-sm text-slate-400 font-medium">No active guidelines issued for this division.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDirections.map((dir) => (
            <div 
              id={`direction-card-${dir.id}`}
              key={dir.id}
              className={`p-6 rounded-2xl border transition-all hover:shadow-md relative flex flex-col justify-between ${
                dir.isImportant 
                  ? 'border-red-200 bg-red-50/20 shadow-xs' 
                  : 'border-slate-200 bg-white shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4 gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider border font-mono ${getDivisionBadgeStyle(dir.division)}`}>
                      {getDivisionName(dir.division)}
                    </span>
                    {dir.isImportant && (
                      <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-lg text-[9px] uppercase font-bold tracking-widest flex items-center gap-0.5 border border-red-200">
                        <AlertCircle size={10} className="stroke-[3]" /> IMPORTANT
                      </span>
                    )}
                  </div>
                  
                  {role === 'supervisor' && (
                    <button
                      id={`btn-delete-direction-${dir.id}`}
                      onClick={() => onDeleteDirection(dir.id)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition cursor-pointer"
                      title="Remove directive guidelines"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <h4 className="text-base font-bold text-slate-800 mb-2 font-display leading-snug">{dir.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium mb-5">{dir.content}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-[10px] text-slate-400 font-mono">
                <span className="font-bold text-slate-500">{dir.supervisorName}</span>
                <span className="flex items-center gap-1"><Calendar size={11} /> {new Date(dir.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
