import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const StrengthsSection = ({ strengths = [] }) => {
  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        </div>
        <h3 className="text-lg font-bold text-white">Resume Strengths</h3>
      </div>

      {strengths.length === 0 ? (
        <p className="text-xs text-slate-500 italic">No specific strengths identified yet.</p>
      ) : (
        <ul className="space-y-3">
          {strengths.map((strength, idx) => (
            <motion.li
              key={idx}
              className="flex items-start gap-3 text-sm text-slate-300"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.1 }}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 mt-0.5">
                <CheckCircle2 className="h-3 w-3" />
              </span>
              <span className="leading-relaxed">{strength}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default StrengthsSection;
