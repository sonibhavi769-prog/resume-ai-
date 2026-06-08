import React from 'react';
import { motion } from 'framer-motion';
import { Check, Info, Sparkles, HelpCircle } from 'lucide-react';

const KeywordOptimization = ({ detectedKeywords = [], suggestedKeywords = [] }) => {
  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-6 shadow-lg h-full">
      <div className="flex items-center gap-2.5 mb-6 border-b border-slate-800/50 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <Sparkles className="h-5 w-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Keyword Optimization</h3>
          <p className="text-[10px] text-slate-500">Suggested industry-standard search terms</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Detected Keywords */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Detected Keywords ({detectedKeywords.length})</h4>
          </div>

          {detectedKeywords.length === 0 ? (
            <div className="rounded-xl border border-slate-800/50 bg-slate-900/10 p-4 text-center">
              <p className="text-xs text-slate-500 italic">No industry-specific keywords detected in your resume.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {detectedKeywords.map((keyword, idx) => (
                <motion.span
                  key={keyword}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: idx * 0.02 }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/5 border border-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300 font-medium cursor-default"
                >
                  <Check className="h-3 w-3 shrink-0" />
                  {keyword}
                </motion.span>
              ))}
            </div>
          )}
        </div>

        {/* Right: Suggested Optimization Keywords */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Recommended Additions ({suggestedKeywords.length})</h4>
          </div>

          {suggestedKeywords.length === 0 ? (
            <div className="rounded-xl border border-slate-800/50 bg-slate-900/10 p-4 text-center">
              <p className="text-xs text-emerald-400 font-semibold">✓ Awesome! Your resume is highly optimized for keywords.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {suggestedKeywords.map((keyword, idx) => (
                  <motion.span
                    key={keyword}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                    whileHover={{ scale: 1.05 }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/5 border border-indigo-500/20 px-2.5 py-1.5 text-xs text-indigo-300 font-semibold cursor-default hover:bg-indigo-500/10 transition-colors"
                  >
                    <span className="h-1 w-1 rounded-full bg-indigo-400"></span>
                    {keyword}
                  </motion.span>
                ))}
              </div>

              {/* Informative Help Alert */}
              <div className="flex gap-2 rounded-xl bg-slate-900 border border-slate-800 p-3 text-[10px] text-slate-400 leading-relaxed">
                <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Tip:</strong> Incorporating these terms naturally in your experience descriptions will increase search relevance and scores in semantic ATS filters.
                </span>
              </div>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default KeywordOptimization;
