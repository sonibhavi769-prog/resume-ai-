import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import { ArrowLeft, GitCompare, AlertCircle, ArrowUpRight, ArrowDownRight, RefreshCw, Calendar, Sparkles, Plus, Minus } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';

const CompareReports = () => {
  const [resumes, setResumes] = useState([]);
  const [idA, setIdA] = useState('');
  const [idB, setIdB] = useState('');

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await resumeService.getHistory(1, 100);
        setResumes(response.data.history || []);
        if (response.data.history && response.data.history.length >= 2) {
          setIdA(response.data.history[1]._id);
          setIdB(response.data.history[0]._id);
        } else if (response.data.history && response.data.history.length > 0) {
          setIdA(response.data.history[0]._id);
          setIdB(response.data.history[0]._id);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load scan history.');
      } finally {
        setIsLoadingResumes(false);
      }
    };
    fetchResumes();
  }, []);

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!idA || !idB) {
      setError('Please select two resume versions to compare.');
      return;
    }
    if (idA === idB) {
      setError('Please select two different resume scans to view comparison metrics.');
      return;
    }

    setIsComparing(true);
    setError('');
    setResult(null);

    try {
      const response = await resumeService.compareResumeVersions(idA, idB);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while comparing reports.');
    } finally {
      setIsComparing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getBadgeColor = (val) => {
    if (val > 0) return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
    if (val < 0) return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
    return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700/35';
  };

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-surface-borderLight dark:border-surface-borderDark pb-5">
        <Link to="/" className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Resume Version Comparison</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Audit scoring shifts, skill extensions, and keyword alterations side-by-side.</p>
        </div>
      </div>

      {isLoadingResumes ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : resumes.length < 2 ? (
        <div className="premium-card p-12 text-center max-w-md mx-auto space-y-4 bg-white dark:bg-surface-darkCard">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Multiple scans required</h3>
          <p className="text-xs text-slate-450 leading-relaxed">
            You need at least two historical scan reports to run a side-by-side comparison. Upload a revised version to start tracking improvements.
          </p>
          <Link to="/upload" className="btn-primary mt-2">
            Upload Second Version
          </Link>
        </div>
      ) : (
        <div className="space-y-8 max-w-4xl mx-auto">
          {/* selectors */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5"
          >
            <div className="flex items-center gap-2 text-slate-800 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              <div className="p-2 bg-purple-50 dark:bg-purple-950/20 text-purple-650 dark:text-purple-400 rounded-lg">
                <GitCompare className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Select Scans</h2>
            </div>

            <form onSubmit={handleCompare} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/20 p-4 text-xs text-rose-600 flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Version A */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Version A (Older / Base)</label>
                  <select
                    value={idA}
                    onChange={(e) => setIdA(e.target.value)}
                    className="premium-select"
                  >
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.targetRole} — {new Date(r.createdAt).toLocaleDateString()} ({r.atsScore}%)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Version B */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Version B (Newer / Revised)</label>
                  <select
                    value={idB}
                    onChange={(e) => setIdB(e.target.value)}
                    className="premium-select"
                  >
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.targetRole} — {new Date(r.createdAt).toLocaleDateString()} ({r.atsScore}%)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isComparing}
                className="btn-primary w-full"
              >
                {isComparing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Running comparison...
                  </>
                ) : (
                  <>
                    <GitCompare className="h-4 w-4" />
                    Compare Reports
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Results Comparison View */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Overall Score Improvement Card */}
              <div className="premium-card p-6 bg-white dark:bg-surface-darkCard flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  {/* Score circle A */}
                  <div className="text-center">
                    <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Version A</span>
                    <div className="mt-1 text-xl font-extrabold text-slate-650 bg-slate-50 dark:bg-slate-900 border border-surface-borderLight dark:border-surface-borderDark h-14 w-14 rounded-full flex items-center justify-center">
                      {result.scores.versionA}
                    </div>
                  </div>
                  
                  {/* Arrow Indicator */}
                  <div className="flex flex-col items-center">
                    {result.atsImprovement > 0 ? (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30">
                        <ArrowUpRight className="h-5 w-5" />
                      </div>
                    ) : result.atsImprovement < 0 ? (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30">
                        <ArrowDownRight className="h-5 w-5" />
                      </div>
                    ) : (
                      <span className="text-slate-400 text-[10px] font-bold font-mono">==</span>
                    )}
                    <span className={`text-[10px] font-bold mt-1.5 px-2 py-0.5 rounded border ${getBadgeColor(result.atsImprovement)}`}>
                      {result.atsImprovement > 0 ? `+${result.atsImprovement}` : result.atsImprovement < 0 ? `${result.atsImprovement}` : '0'} pts
                    </span>
                  </div>

                  {/* Score circle B */}
                  <div className="text-center">
                    <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Version B</span>
                    <div className="mt-1 text-xl font-extrabold text-primary dark:text-secondary bg-primary/5 dark:bg-slate-900 border border-primary/10 dark:border-surface-borderDark h-14 w-14 rounded-full flex items-center justify-center">
                      {result.scores.versionB}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 md:text-right max-w-sm">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">Scoring Shift Trend</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed font-medium">
                    {result.atsImprovement > 0 
                      ? 'Congratulations! The revised resume shows positive improvements in category scoring and keyword coverage.' 
                      : result.atsImprovement < 0 
                      ? 'Warning: The revised resume has a lower overall score. Verify key details were not deleted.'
                      : 'No score difference detected. Verify core experiences and technical keywords match target spec weights.'}
                  </p>
                </div>
              </div>

              {/* Category Breakdown Side-By-Side */}
              {result.scores.breakdownA && result.scores.breakdownB && (
                <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5">
                  <h3 className="text-xs font-bold uppercase text-slate-800 dark:text-white flex items-center gap-2 tracking-wider">
                    <Sparkles className="h-4 w-4 text-primary dark:text-secondary" />
                    Section Comparison
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {Object.keys(result.scores.breakdownA).map((key) => {
                      const valA = result.scores.breakdownA[key] || 0;
                      const valB = result.scores.breakdownB[key] || 0;
                      const diff = valB - valA;
                      return (
                        <div key={key} className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <span className="capitalize">{key === 'writing' ? 'Writing Quality' : key}</span>
                            <span className="flex gap-2">
                              <span>A: {valA}%</span>
                              <span className="text-slate-400">|</span>
                              <span className="text-primary dark:text-secondary">B: {valB}%</span>
                              {diff !== 0 && (
                                <span className={`font-bold ml-1 ${diff > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                  ({diff > 0 ? `+${diff}` : diff}%)
                                </span>
                              )}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            {/* Version A Bar */}
                            <div className="space-y-1">
                              <span className="text-[9px] text-slate-400 uppercase font-semibold">Version A</span>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${getScoreBarColor(valA)}`} style={{ width: `${valA}%` }}></div>
                              </div>
                            </div>
                            {/* Version B Bar */}
                            <div className="space-y-1">
                              <span className="text-[9px] text-slate-400 uppercase font-semibold">Version B</span>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${getScoreBarColor(valB)}`} style={{ width: `${valB}%` }}></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Skills Diff Panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Skills Added/Removed */}
                <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-4">
                  <h3 className="text-xs font-bold uppercase text-slate-800 dark:text-white flex items-center gap-2 tracking-wider">
                    <Plus className="h-4.5 w-4.5 text-emerald-500" />
                    Skills Changes
                  </h3>
                  
                  {/* New Skills */}
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-bold text-slate-400">Added Skills</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.skillsDiff.newSkills && result.skillsDiff.newSkills.length > 0 ? (
                        result.skillsDiff.newSkills.map((sk, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/30">
                            {sk}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">No new skills added.</p>
                      )}
                    </div>
                  </div>

                  {/* Removed Skills */}
                  <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-rose-500">Removed Skills</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.skillsDiff.removedSkills && result.skillsDiff.removedSkills.length > 0 ? (
                        result.skillsDiff.removedSkills.map((sk, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30">
                            {sk}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">No skills removed.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Keywords Added/Removed */}
                <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-4">
                  <h3 className="text-xs font-bold uppercase text-slate-800 dark:text-white flex items-center gap-2 tracking-wider">
                    <Minus className="h-4.5 w-4.5 text-primary dark:text-secondary" />
                    Keywords Changes
                  </h3>
                  
                  {/* Added Keywords */}
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-bold text-slate-400">Added Keywords</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.keywordsDiff.added && result.keywordsDiff.added.length > 0 ? (
                        result.keywordsDiff.added.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary border border-primary/10 dark:border-slate-700">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">No new keywords identified.</p>
                      )}
                    </div>
                  </div>

                  {/* Removed Keywords */}
                  <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Removed Keywords</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.keywordsDiff.removed && result.keywordsDiff.removed.length > 0 ? (
                        result.keywordsDiff.removed.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded bg-slate-50 dark:bg-slate-900 border border-surface-borderLight dark:border-surface-borderDark text-slate-500">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400">No keywords removed.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompareReports;
