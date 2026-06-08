import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import { Linkedin, FileText, AlertCircle, ArrowLeft, CheckCircle2, Award, Sparkles, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';

const LinkedInOptimizer = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [linkedinContent, setLinkedinContent] = useState('');

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await resumeService.getHistory(1, 50);
        setResumes(response.data.history || []);
        if (response.data.history && response.data.history.length > 0) {
          setSelectedResumeId(response.data.history[0]._id);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch resume logs.');
      } finally {
        setIsLoadingResumes(false);
      }
    };
    fetchResumes();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !linkedinContent.trim()) {
      setError('Please select a resume and paste your LinkedIn profile text.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setResult(null);

    try {
      const response = await resumeService.analyzeLinkedInProfile(selectedResumeId, linkedinContent, linkedinUrl);
      setResult(response.data.analysisResult);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while comparing profiles.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-200 dark:border-emerald-800';
    if (score >= 60) return 'text-amber-500 border-amber-200 dark:border-amber-800';
    return 'text-rose-500 border-rose-200 dark:border-rose-800';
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">LinkedIn Profile Optimizer</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Audit timeline alignments, required key roles, and branding consistencies.</p>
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
            You must upload and analyze a resume first before you can compare it against your LinkedIn profile.
          </p>
          <Link to="/upload" className="btn-primary mt-2">
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="space-y-8 max-w-3xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5"
          >
            <div className="flex items-center gap-2 text-slate-800 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg">
                <Linkedin className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Configure Audit</h2>
            </div>

            {/* Note about paste mechanism */}
            <div className="rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-surface-darkBg p-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-3">
              <ShieldAlert className="h-4.5 w-4.5 text-primary dark:text-secondary shrink-0 mt-0.5" />
              <span>
                <strong>Timeline Scans:</strong> Directly scraping LinkedIn profiles is restricted. To audit branding consistencies, copy-paste your public profile details (headlines, about summaries, experience bullets) in the canvas below.
              </span>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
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
                    onChange={(e) => setSelectedResumeId(e.target.value)}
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
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">LinkedIn URL (Optional)</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/johndoe"
                    className="premium-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Paste LinkedIn Profile Text</label>
                <textarea
                  value={linkedinContent}
                  onChange={(e) => setLinkedinContent(e.target.value)}
                  placeholder="Paste LinkedIn headlines, about, and work description blocks here..."
                  className="w-full h-44 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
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
                    Auditing Timelines... (under 10s)
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Audit Branding Consistency
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Results Display */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Dual Scores Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* LinkedIn Profile Strength */}
                <div className="premium-card p-6 flex items-center gap-6 bg-white dark:bg-surface-darkCard">
                  <div className="relative flex items-center justify-center h-20 w-20 shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-100 dark:stroke-slate-800 fill-transparent" strokeWidth="4" />
                      <circle 
                        cx="40" 
                        cy="40" 
                        r="34" 
                        className={`fill-transparent score-ring-path ${getScoreCircle(result.linkedinScore)}`} 
                        strokeWidth="4" 
                        strokeDasharray="213"
                        strokeDashoffset={213 - (213 * result.linkedinScore) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-base font-extrabold text-slate-800 dark:text-white">{result.linkedinScore}%</span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Profile Strength</h3>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                      Audits profile depth, headline formatting, and keyword densities.
                    </p>
                  </div>
                </div>

                {/* Consistency Score */}
                <div className="premium-card p-6 flex items-center gap-6 bg-white dark:bg-surface-darkCard">
                  <div className="relative flex items-center justify-center h-20 w-20 shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" className="stroke-slate-100 dark:stroke-slate-800 fill-transparent" strokeWidth="4" />
                      <circle 
                        cx="40" 
                        cy="40" 
                        r="34" 
                        className={`fill-transparent score-ring-path ${getScoreCircle(result.consistencyScore)}`} 
                        strokeWidth="4" 
                        strokeDasharray="213"
                        strokeDashoffset={213 - (213 * result.consistencyScore) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-base font-extrabold text-slate-800 dark:text-white">{result.consistencyScore}%</span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Timeline Consistency</h3>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                      Checks for overlaps in dates, company roles, and titles with the resume.
                    </p>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-4">
                <h3 className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                  <Sparkles className="h-4 w-4 text-primary dark:text-secondary" />
                  Alignment Recommendations
                </h3>
                <ul className="space-y-3">
                  {result.recommendations && result.recommendations.length > 0 ? (
                    result.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed items-start">
                        <CheckCircle2 className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">Excellent! Resume and public profiles are completely consistent.</p>
                  )}
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default LinkedInOptimizer;
