import React from 'react';
import { Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const MissingSkillsTags = ({ missingSkills = [] }) => {
  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 border border-brand-500/20">
          <Tag className="h-4 w-4 text-brand-400" />
        </div>
        <h3 className="text-lg font-bold text-white">Missing Critical Skills</h3>
      </div>

      <p className="text-xs text-slate-400 mb-4">
        We recommend adding these tools or skills to align your resume with standard job specs:
      </p>

      {missingSkills.length === 0 ? (
        <p className="text-xs text-slate-500 italic">No missing skills detected. Excellent coverage!</p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {missingSkills.map((skill, idx) => (
            <motion.span
              key={idx}
              className="inline-flex items-center gap-1 rounded-full bg-slate-900 border border-brand-500/20 px-3 py-1.5 text-xs font-semibold text-brand-300 hover:bg-brand-500/5 hover:border-brand-500/50 hover:text-brand-200 transition-all duration-200 cursor-default"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ 
                type: 'spring',
                stiffness: 100,
                damping: 15,
                delay: idx * 0.05 
              }}
              whileHover={{ scale: 1.05 }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse-slow"></span>
              {skill}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
};

export default MissingSkillsTags;
