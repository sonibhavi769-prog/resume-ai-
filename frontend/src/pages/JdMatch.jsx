import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import { Target, FileText, ChevronRight, AlertCircle, ArrowLeft, CheckCircle2, AlertTriangle, Sparkles, Clock } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';

const JdMatch = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jdText, setJdText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [history, setHistory] = useState([]);

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [resResume, resHistory] = await Promise.all([
          resumeService.getHistory(1, 50),
          resumeService.getJdMatchHistory()
        ]);
        setResumes(resResume.data.history || []);
        if (resResume.data.history && resResume.data.history.length > 0) {
          setSelectedResumeId(resResume.data.history[0]._id);
          setTargetRole(resResume.data.history[0].targetRole || '');
        }
        setHistory(resHistory.data || []);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch profile/resume records.');
      } finally {
        setIsLoadingResumes(false);
      }
    };
    fetchInitialData();
  }, []);

  const handleMatch = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !jdText.trim() || !targetRole.trim()) {
      setError('Please select a resume, enter target role, and paste job description.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setResult(null);

    try {
      const response = await resumeService.compareJobDescription(selectedResumeId, jdText, targetRole);
      setResult(response.data.comparisonResult);
      
      const resHistory = await resumeService.getJdMatchHistory();
      setHistory(resHistory.data || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while running JD matchmaking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-200 dark:border-emerald-900/30';
    if (score >= 60) return 'text-amber-500 border-amber-200 dark:border-amber-900/30';
    return 'text-rose-500 border-rose-200 dark:border-rose-900/30';
  };

  const getScoreCircle = (score) => {
    if (score >= 80) return 'stroke-emerald-500 text-emerald-500';
    if (score >= 60) return 'stroke-amber-500 text-amber-500';
    return 'stroke-rose-500 text-rose-500';
  };

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-surface-borderLight dark:border-surface-borderDark pb-5">
        <Link to="/" className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Job Description Matching</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Audit your resume's key alignments directly against targeted job specifications.</p>
        </div>
      </div>

      {isLoadingResumes ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : resumes.length === 0 ? (
        <div className="premium-card p-12 text-center max-w-md mx-auto space-y-4 bg-white dark:bg-surface-darkCard">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">No resumes found</h3>
          <p className="text-xs text-slate-450 leading-relaxed">
            You must upload and analyze a resume first before you can compare it against job descriptions.
          </p>
          <Link to="/upload" className="btn-primary mt-2">
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5"
            >
              <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                <Target className="h-4.5 w-4.5 text-primary dark:text-secondary" />
                Configure Comparison
              </h2>

              <form onSubmit={handleMatch} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/20 p-4 text-xs text-rose-600 flex items-start gap-2.5">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Scanned Resume</label>
                    <select
                      value={selectedResumeId}
                      onChange={(e) => {
                        setSelectedResumeId(e.target.value);
                        const selected = resumes.find(r => r._id === e.target.value);
                        if (selected) setTargetRole(selected.targetRole || '');
                      }}
                      className="premium-select"
                    >
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.targetRole} ({new Date(r.createdAt).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Job Role</label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Frontend Engineer"
                      className="premium-input"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Paste Job Description</label>
                  <textarea
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    placeholder="Paste the full job requirements, skills, and expectations here..."
                    className="w-full h-56 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      Analyzing Gaps... (under 10s)
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Calculate Match Score
                    </>
                  )}
                </button>
              </form>
            </motion.div>

            {/* Results Area */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Score Widget */}
                <div className="premium-card p-6 flex flex-col md:flex-row items-center gap-8 bg-white dark:bg-surface-darkCard">
                  <div className="flex flex-col items-center justify-center shrink-0">
                    <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">JD Match Score</span>
                    
                    <div className="relative flex items-center justify-center h-24 w-24 mt-2">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="48" cy="48" r="40" className="stroke-slate-100 dark:stroke-slate-850 fill-transparent" strokeWidth="6" />
                        <circle 
                          cx="48" 
                          cy="48" 
                          r="40" 
                          className={`fill-transparent score-ring-path ${getScoreCircle(result.matchScore)}`} 
                          strokeWidth="6" 
                          strokeDasharray="251"
                          strokeDashoffset={251 - (251 * result.matchScore) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-xl font-extrabold text-slate-800 dark:text-white">{result.matchScore}</span>
                        <span className="text-[9px] text-slate-400 block font-semibold">/100</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 flex-1">
                    <h3 className="text-base font-bold text-slate-800 dark:text-white">Keywords Match Summary</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed font-medium">
                      Your resume matches <span className="text-primary dark:text-secondary font-bold">{result.matchedKeywords?.length || 0}</span> keywords from the job description.
                      However, we found <span className="text-rose-500 font-bold">{result.missingKeywords?.length || 0}</span> missing key terms or skills that could flag ATS filters.
                    </p>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary dark:bg-secondary transition-all duration-500" style={{ width: `${result.matchScore}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Match Lists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Missing Keywords */}
                  <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-4">
                    <h4 className="text-xs font-bold text-rose-500 dark:text-rose-400 flex items-center gap-2 uppercase tracking-wider">
                      <AlertTriangle className="h-4 w-4" />
                      Missing Keywords
                    </h4>
                    <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {result.missingKeywords && result.missingKeywords.length > 0 ? (
                        result.missingKeywords.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500">Perfect! No missing keywords found.</p>
                      )}
                    </div>
                  </div>

                  {/* Matched Keywords */}
                  <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-4">
                    <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-450 flex items-center gap-2 uppercase tracking-wider">
                      <CheckCircle2 className="h-4 w-4" />
                      Matched Keywords
                    </h4>
                    <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {result.matchedKeywords && result.matchedKeywords.length > 0 ? (
                        result.matchedKeywords.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500">No matching keywords found yet.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Strengths & Improvements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Alignment Strengths</span>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-350 leading-relaxed pt-1">
                      {result.strengths && result.strengths.length > 0 ? (
                        result.strengths.map((str, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-emerald-500 shrink-0">&bull;</span>
                            <span>{str}</span>
                          </li>
                        ))
                      ) : (
                        <p className="text-slate-500">No core strengths highlighted.</p>
                      )}
                    </ul>
                  </div>

                  {/* Improvements */}
                  <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Alignment Improvements</span>
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-350 leading-relaxed pt-1">
                      {result.improvements && result.improvements.length > 0 ? (
                        result.improvements.map((imp, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-primary dark:text-secondary shrink-0">&bull;</span>
                            <span>{imp}</span>
                          </li>
                        ))
                      ) : (
                        <p className="text-slate-500">No improvement recommendations suggested.</p>
                      )}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar History Logs */}
          <div className="space-y-6">
            <div className="premium-card p-5 bg-white dark:bg-surface-darkCard space-y-4">
              <h3 className="text-xs font-bold uppercase text-slate-450 tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Clock className="h-4 w-4" />
                JD Match History
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No previous JD comparisons found.</p>
                ) : (
                  history.map((log) => (
                    <div 
                      key={log._id}
                      className="border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-slate-900/10 p-3.5 rounded-xl space-y-1.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[120px]">
                          {log.targetRole}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getScoreColor(log.comparisonResult?.matchScore || 0)}`}>
                          {log.comparisonResult?.matchScore}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                        <span>{log.comparisonResult?.matchedKeywords?.length || 0} matched</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JdMatch;
