import React from 'react';
import { motion } from 'framer-motion';

const ScoreBreakdown = ({ breakdown = {} }) => {
  // Define metadata for each scoring category
  const categories = [
    {
      key: 'skills',
      name: 'Skill Coverage',
      weight: '30%',
      score: breakdown.skills ?? 0,
      color: 'from-brand-500 to-indigo-500',
      description: 'Presence of role-specific tech & soft skills'
    },
    {
      key: 'keywords',
      name: 'Industry Keywords',
      weight: '25%',
      score: breakdown.keywords ?? 0,
      color: 'from-violet-500 to-fuchsia-500',
      description: 'Alignment with standard job description terminology'
    },
    {
      key: 'structure',
      name: 'Resume Structure',
      weight: '20%',
      score: breakdown.structure ?? 0,
      color: 'from-emerald-500 to-teal-500',
      description: 'Section headers, contact details, layout checks'
    },
    {
      key: 'experience',
      name: 'Experience Quality',
      weight: '15%',
      score: breakdown.experience ?? 0,
      color: 'from-amber-500 to-orange-500',
      description: 'Formatting, timelines, quantifiable achievements'
    },
    {
      key: 'writing',
      name: 'Writing & Impact',
      weight: '10%',
      score: breakdown.writing ?? 0,
      color: 'from-pink-500 to-rose-500',
      description: 'Action verbs, sentence density, and tone'
    }
  ];

  const getSubScoreColor = (val) => {
    if (val >= 80) return 'text-emerald-400';
    if (val >= 60) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      <h3 className="text-lg font-bold text-white mb-1">ATS Score Breakdown</h3>
      <p className="text-xs text-slate-400 mb-6">Weighted evaluations based on scan guidelines</p>
      
      <div className="space-y-5">
        {categories.map((cat, idx) => (
          <div key={cat.key} className="space-y-1.5">
            {/* Header info */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-slate-200">{cat.name}</span>
                <span className="text-[10px] text-slate-500 font-medium">(Weight: {cat.weight})</span>
              </div>
              <span className={`font-bold ${getSubScoreColor(cat.score)}`}>
                {cat.score}<span className="text-slate-500 text-[10px] font-normal">/100</span>
              </span>
            </div>
            
            {/* Progress Track */}
            <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800/40">
              <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${cat.color}`}
                initial={{ width: '0%' }}
                animate={{ width: `${cat.score}%` }}
                transition={{ duration: 1.2, delay: idx * 0.1, ease: 'easeOut' }}
              />
            </div>
            
            {/* Descriptive subtitle */}
            <p className="text-[10px] text-slate-500 leading-tight">
              {cat.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScoreBreakdown;
