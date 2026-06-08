import React from 'react';
import { motion } from 'framer-motion';

const ATSScoreCard = ({ score }) => {
  // Determine color theme based on score range
  const getScoreColor = (val) => {
    if (val >= 80) return { stroke: 'stroke-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Excellent' };
    if (val >= 60) return { stroke: 'stroke-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Good' };
    return { stroke: 'stroke-rose-500', text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', label: 'Needs Improvement' };
  };

  const theme = getScoreColor(score);
  
  // Circumference for stroke dash calculations (r = 45 -> 2 * PI * 45 = 282.7)
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-full">
      <div className={`absolute top-0 right-0 h-24 w-24 rounded-full filter blur-3xl opacity-10 pointer-events-none ${theme.bg}`}></div>
      
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">ATS Fit Score</h3>
      
      {/* Circular Gauge */}
      <div className="relative flex items-center justify-center h-40 w-40">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Animated score progress circle */}
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            className={`score-circle-path ${theme.stroke}`}
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        {/* Core score text centered */}
        <div className="absolute flex flex-col items-center justify-center">
          <motion.span 
            className="text-4xl font-extrabold tracking-tight text-white"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-[10px] uppercase font-bold text-slate-500">of 100</span>
        </div>
      </div>

      {/* Evaluation status pill */}
      <div className={`mt-6 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold border ${theme.bg} ${theme.text} ${theme.border}`}>
        <span className={`h-1.5 w-1.5 rounded-full fill-current ${theme.text.replace('text', 'bg')}`}></span>
        {theme.label}
      </div>

      <p className="mt-4 text-xs text-slate-400 leading-relaxed max-w-[200px]">
        {score >= 80 
          ? 'Your resume shows highly optimized alignment with the target role.'
          : score >= 60 
          ? 'Decent match. Resolving key missing skills will boost your score.'
          : 'Low correlation. Optimize structure and missing skills to pass scanners.'}
      </p>
    </div>
  );
};

export default ATSScoreCard;
