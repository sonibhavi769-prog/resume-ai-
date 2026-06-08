import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  ArrowLeft, Calendar, Download, CheckCircle2, AlertTriangle, 
  Lightbulb, ShieldAlert, Award, FileText, ChevronRight, Share2, Sparkles, ChevronDown, ChevronUp, Linkedin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AnalysisResult = () => {
  const { id } = useParams();
  
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLinkedInExpanded, setIsLinkedInExpanded] = useState(false);

  useEffect(() => {
    const fetchAnalysisData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await resumeService.getAnalysis(id);
        setAnalysis(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load resume analysis details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalysisData();
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!analysis) return;
    setIsDownloading(true);
    try {
      const response = await resumeService.downloadPdf(id);
      const dateString = new Date(analysis.createdAt).toISOString().split('T')[0];
      const fileName = `Resume-Analysis-${dateString}.pdf`;

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const fileUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = fileUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      console.error('PDF Download Error:', err);
      alert('Failed to download PDF report. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 stroke-emerald-500';
    if (score >= 60) return 'text-amber-500 stroke-amber-500';
    return 'text-rose-500 stroke-rose-500';
  };

  const getProgressColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-32">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="premium-card border-rose-100 p-8 text-center max-w-md mx-auto bg-white dark:bg-surface-darkCard">
        <p className="text-xs text-rose-500">{error || 'Analysis record not found'}</p>
        <Link 
          to="/" 
          className="btn-primary mt-4 text-xs px-4 py-2"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Consolidated present/missing/recommended skills lists
  const matchedSkills = analysis.skillsAnalysis?.matchedSkills || [];
  const missingSkills = analysis.skillsAnalysis?.missingSkills || analysis.missingSkills || [];
  const partialSkills = analysis.skillsAnalysis?.partialSkills || [];

  return (
    <div className="space-y-10 max-w-[1280px] mx-auto">
      {/* Header and Actions Row */}
      <div className="space-y-4">
        <Link 
          to="/" 
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors w-fit"
        >
          <ArrowLeft className="h-3 w-3" />
          Dashboard
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800 dark:text-white leading-tight">
                {analysis.targetRole}
              </h1>
              <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium">
                <Calendar className="h-3.5 w-3.5" />
                <span>Scanned on {new Date(analysis.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</span>
              </div>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex gap-2.5">
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="btn-primary flex items-center"
            >
              {isDownloading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <Download className="h-4 w-4" />
              )}
              {isDownloading ? 'Generating...' : 'Download PDF Audit'}
            </button>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: ATS Score & Score Breakdown (1/3 Width) */}
        <div className="lg:col-span-1 space-y-6">
          {/* Score Card */}
          <div className="premium-card p-6 flex flex-col items-center justify-center text-center bg-white dark:bg-surface-darkCard space-y-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ATS Score Fit</span>
            
            {/* SVG Circular score viz */}
            <div className="relative flex items-center justify-center h-40 w-40">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Track */}
                <circle 
                  cx="80" 
                  cy="80" 
                  r="68" 
                  className="stroke-slate-100 dark:stroke-slate-800 fill-transparent" 
                  strokeWidth="8" 
                />
                {/* Foreground Progress */}
                <circle 
                  cx="80" 
                  cy="80" 
                  r="68" 
                  className={`fill-transparent score-ring-path ${getScoreColor(analysis.atsScore)}`} 
                  strokeWidth="8" 
                  strokeDasharray="427"
                  strokeDashoffset={427 - (427 * analysis.atsScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              {/* Central Text */}
              <div className="absolute text-center">
                <span className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-white">
                  {analysis.atsScore}
                </span>
                <span className="text-xs text-slate-400 block font-semibold">/100</span>
              </div>
            </div>
            
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Overall fit calculation compared against benchmark standards.
            </p>
          </div>

          {/* Breakdown Card */}
          <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Category Breakdown</span>
            <div className="space-y-4">
              {Object.entries(analysis.breakdown || {}).map(([key, val]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span className="capitalize">{key === 'writing' ? 'Writing Quality' : key}</span>
                    <span>{val}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getProgressColor(val)} transition-all duration-500`} 
                      style={{ width: `${val}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Feedback Panels (2/3 Width) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Strengths & Weaknesses (Distinct layouts!) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Strengths Checklist Card */}
            <div className="premium-card p-6 bg-white dark:bg-surface-darkCard border-l-4 border-l-emerald-500 space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Core Strengths</h3>
              </div>
              <ul className="space-y-3.5 pt-2">
                {analysis.strengths && analysis.strengths.length > 0 ? (
                  analysis.strengths.map((str, i) => (
                    <li key={i} className="flex gap-2.5 items-start text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <span className="text-emerald-500 shrink-0 font-bold mt-0.5">&bull;</span>
                      <span>{str}</span>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No core strengths highlighted.</p>
                )}
              </ul>
            </div>

            {/* Weaknesses Caution Warning Card */}
            <div className="premium-card p-6 bg-white dark:bg-surface-darkCard border-l-4 border-l-rose-500 space-y-4">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Identified Gaps</h3>
              </div>
              <ul className="space-y-3.5 pt-2">
                {analysis.weaknesses && analysis.weaknesses.length > 0 ? (
                  analysis.weaknesses.map((wk, i) => (
                    <li key={i} className="flex gap-2.5 items-start text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <span className="text-rose-500 shrink-0 font-bold mt-0.5">&bull;</span>
                      <span>{wk}</span>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">Perfect scans! No critical gaps identified.</p>
                )}
              </ul>
            </div>
          </div>

          {/* Skill Gap Section (Modern Grouped Chips) */}
          <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-6">
            <div className="flex items-center gap-2 text-slate-800 dark:text-white">
              <Award className="h-5 w-5 text-primary dark:text-secondary" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Skill Gap Audit</h3>
            </div>

            <div className="space-y-5">
              {/* Group 1: Matched Skills */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Matched Skills</span>
                <div className="flex flex-wrap gap-2">
                  {matchedSkills.length > 0 ? (
                    matchedSkills.map((sk, i) => (
                      <span key={i} className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700">
                        {sk.name || sk}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">No matched required skills extracted.</p>
                  )}
                </div>
              </div>

              {/* Group 2: Missing Skills */}
              <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800/40">
                <span className="text-[10px] uppercase font-bold text-rose-500 tracking-wider">Missing Skills (Required)</span>
                <div className="flex flex-wrap gap-2">
                  {missingSkills.length > 0 ? (
                    missingSkills.map((sk, i) => (
                      <span key={i} className="px-3 py-1.5 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
                        {sk}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">Excellent! No missing required skills.</p>
                  )}
                </div>
              </div>

              {/* Group 3: Recommended Skills */}
              {partialSkills.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-50 dark:border-slate-800/40">
                  <span className="text-[10px] uppercase font-bold text-primary dark:text-secondary tracking-wider">Recommended Aliases / Partial Matches</span>
                  <div className="flex flex-wrap gap-2">
                    {partialSkills.map((sk, i) => (
                      <span key={i} className="px-3 py-1.5 text-xs rounded-xl bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary border border-primary/10 dark:border-slate-700">
                        {sk.name || sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recommendations List (Chronological numbered timeline roadmap) */}
          <div className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-6">
            <div className="flex items-center gap-2 text-slate-800 dark:text-white">
              <Lightbulb className="h-5 w-5 text-primary dark:text-secondary" />
              <h3 className="text-sm font-bold uppercase tracking-wider">Optimization Roadmap</h3>
            </div>

            <div className="space-y-4 relative pl-4 border-l border-slate-100 dark:border-slate-800 ml-2 py-1">
              {analysis.recommendations && analysis.recommendations.length > 0 ? (
                analysis.recommendations.map((rec, i) => (
                  <div key={i} className="relative space-y-1">
                    {/* Node number dot */}
                    <span className="absolute -left-[27px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white ring-4 ring-white dark:ring-surface-darkCard">
                      {i + 1}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white">Step {i + 1}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                      {rec}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 pl-2">No recommendations proposed.</p>
              )}
            </div>
          </div>

          {/* Expandable Reserved Section for LinkedIn Integration */}
          <div className="premium-card bg-white dark:bg-surface-darkCard overflow-hidden">
            <button
              onClick={() => setIsLinkedInExpanded(!isLinkedInExpanded)}
              className="w-full px-6 py-5 flex items-center justify-between text-left select-none"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-100 dark:border-blue-900/30">
                  <Linkedin className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold tracking-tight text-slate-800 dark:text-white uppercase">LinkedIn Integration (Expand)</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Audit alignment between your public profile and resume.</p>
                </div>
              </div>
              {isLinkedInExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            <AnimatePresence>
              {isLinkedInExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="px-6 pb-6 pt-1 border-t border-slate-50 dark:border-slate-800/40 bg-slate-50/20 dark:bg-slate-900/10 space-y-4"
                >
                  <div className="rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-surface-darkBg p-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex items-start gap-3">
                    <ShieldAlert className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>
                      LinkedIn profiles contain chronological timelines and skills lists that recruiters check. Consistency checks verify that dates, role headlines, and job tracks on LinkedIn mirror your resume exactly to prevent warning red flags.
                    </span>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Link
                      to="/linkedin"
                      className="btn-outline px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                    >
                      Launch Profile Audit
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
