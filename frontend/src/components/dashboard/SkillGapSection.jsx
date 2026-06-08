import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle, XCircle, Award, ListFilter } from 'lucide-react';

const SkillGapSection = ({ skillsAnalysis = {} }) => {
  const {
    matchedSkills = [],
    missingSkills = [],
    partialSkills = [],
    matchPercentage = 0
  } = skillsAnalysis;

  const [activeTab, setActiveTab] = useState('all');

  const getPercentageColor = (pct) => {
    if (pct >= 80) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (pct >= 50) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
  };

  const getTabClass = (tabId) => {
    const isSelected = activeTab === tabId;
    return `px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
      isSelected 
        ? 'bg-brand-500/10 text-brand-400 border-brand-500/30 shadow-sm'
        : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/40'
    }`;
  };

  const listItems = [
    ...matchedSkills.map(s => ({ name: s, type: 'matched' })),
    ...partialSkills.map(s => ({ name: s, type: 'partial' })),
    ...missingSkills.map(s => ({ name: s, type: 'missing' }))
  ];

  const filteredItems = listItems.filter(item => {
    if (activeTab === 'all') return true;
    return item.type === activeTab;
  });

  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      {/* Header with Match Percentage */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/50 pb-5 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/20">
            <Award className="h-5 w-5 text-brand-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Skill Gap Analysis</h3>
            <p className="text-[10px] text-slate-500">Evaluated against role-specific requirements</p>
          </div>
        </div>

        <div className={`flex items-center gap-2 rounded-full px-4 py-2 border ${getPercentageColor(matchPercentage)}`}>
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">Match Rate:</span>
          <span className="text-sm font-extrabold">{matchPercentage}%</span>
        </div>
      </div>

      {/* Tabs selectors */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button onClick={() => setActiveTab('all')} className={getTabClass('all')}>All Required</button>
        <button onClick={() => setActiveTab('matched')} className={getTabClass('matched')}>
          Matched ({matchedSkills.length})
        </button>
        <button onClick={() => setActiveTab('partial')} className={getTabClass('partial')}>
          Partial ({partialSkills.length})
        </button>
        <button onClick={() => setActiveTab('missing')} className={getTabClass('missing')}>
          Missing ({missingSkills.length})
        </button>
      </div>

      {/* Skill Cards grid */}
      {filteredItems.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-4 text-center">No skills to display in this category.</p>
      ) : (
        <motion.div 
          layout 
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => {
              let config = {
                icon: <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />,
                bg: 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/15',
                text: 'text-emerald-300',
                badge: 'Present'
              };

              if (item.type === 'partial') {
                config = {
                  icon: <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />,
                  bg: 'bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/15',
                  text: 'text-amber-300',
                  badge: 'Partial'
                };
              } else if (item.type === 'missing') {
                config = {
                  icon: <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />,
                  bg: 'bg-rose-500/5 hover:bg-rose-500/10 border-rose-500/15',
                  text: 'text-rose-300',
                  badge: 'Missing'
                };
              }

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={item.name}
                  className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border ${config.bg} transition-colors duration-200 cursor-default`}
                >
                  <div className="flex items-start gap-2.5">
                    {config.icon}
                    <div>
                      <p className="text-xs font-bold text-slate-200">{item.name}</p>
                      {item.type === 'partial' && (
                        <p className="text-[9px] text-slate-500 mt-0.5 leading-none">Partial Match (Contains base matches)</p>
                      )}
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${config.text} px-2 py-0.5 rounded bg-slate-900 border border-slate-800`}>
                    {config.badge}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default SkillGapSection;
