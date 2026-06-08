import React from 'react';
import { Award } from 'lucide-react';
import { motion } from 'framer-motion';

const RecommendationsList = ({ recommendations = [] }) => {
  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20">
          <Award className="h-4 w-4 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Improvement Checklist</h3>
          <p className="text-[10px] text-slate-500">Ranked recommendations to increase your ATS score</p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <p className="text-xs text-slate-500 italic">No specific recommendations at this time.</p>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec, idx) => (
            <motion.div
              key={idx}
              className="flex items-start gap-4 rounded-xl bg-slate-900/40 border border-slate-900/80 p-4 hover:border-slate-800 transition-colors duration-200"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
            >
              {/* Number Badge */}
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-500/20 to-indigo-500/20 text-brand-300 font-extrabold text-xs border border-brand-500/10 select-none">
                {String(idx + 1).padStart(2, '0')}
              </div>
              
              {/* Text */}
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-200 leading-relaxed">
                  {rec}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendationsList;
