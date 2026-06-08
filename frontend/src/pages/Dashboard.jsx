import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import useAuth from '../hooks/useAuth';
import { 
  Play, FileText, Trash2, Calendar, Award, BarChart3, History, 
  ArrowRight, Eye, ChevronLeft, ChevronRight, X, AlertTriangle, 
  Sparkles, Linkedin, Target, Mail, HelpCircle, GitCompare, Search, Clock
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user } = useAuth();
  
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Metrics Stats
  const [metrics, setMetrics] = useState({
    totalScans: 0,
    averageScore: 0,
    highestScore: 0
  });

  // Modals States
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [analysisToDelete, setAnalysisToDelete] = useState(null);

  const fetchHistoryData = async (targetPage = 1) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await resumeService.getHistory(targetPage, 10);
      setHistory(res.data.history || []);
      setPagination(res.data.pagination || {});
      setMetrics(res.data.stats || { totalScans: 0, averageScore: 0, highestScore: 0 });
      setPage(targetPage);
    } catch (err) {
      console.error(err);
      setError('Failed to load scan history. Please reload.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData(1);
  }, []);

  const handlePrevPage = () => {
    if (pagination.hasPrevPage) {
      fetchHistoryData(page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.hasNextPage) {
      fetchHistoryData(page + 1);
    }
  };

  const handleOpenDetails = async (id) => {
    try {
      const res = await resumeService.getAnalysis(id);
      setSelectedAnalysis(res.data);
    } catch (err) {
      alert('Failed to load analysis details.');
    }
  };

  const executeDelete = async () => {
    if (!analysisToDelete) return;
    try {
      await resumeService.deleteAnalysis(analysisToDelete._id);
      setAnalysisToDelete(null);
      const newPage = (history.length === 1 && page > 1) ? page - 1 : page;
      fetchHistoryData(newPage);
    } catch (err) {
      alert('Delete failed. Please try again.');
    }
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
    if (score >= 60) return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
  };

  const getScoreDotColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Filter history based on target role
  const filteredHistory = history.filter(item => 
    item.targetRole.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Career Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>. Audit and build your industry authority.
          </p>
        </div>
        
        <Link
          to="/upload"
          className="btn-primary inline-flex items-center"
        >
          <Play className="h-4 w-4 fill-current" />
          Scan Resume
        </Link>
      </div>

      {/* Metrics Grid */}
      {!isLoading && metrics.totalScans > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total scans */}
          <div className="premium-card p-6 flex items-center gap-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Total Scans</span>
              <h4 className="text-2xl font-bold mt-0.5 text-slate-800 dark:text-white">{metrics.totalScans}</h4>
            </div>
          </div>

          {/* Average Score */}
          <div className="premium-card p-6 flex items-center gap-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Average Score</span>
              <h4 className="text-2xl font-bold mt-0.5 text-slate-800 dark:text-white">{metrics.averageScore}%</h4>
            </div>
          </div>

          {/* Highest Score */}
          <div className="premium-card p-6 flex items-center gap-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Highest Score</span>
              <h4 className="text-2xl font-bold mt-0.5 text-slate-800 dark:text-white">{metrics.highestScore}%</h4>
            </div>
          </div>
        </div>
      )}

      {/* AI Career Toolkit */}
      <div className="space-y-5">
        <div>
          <h3 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest">AI Career Toolkit</h3>
          <p className="text-xs text-slate-500 mt-1">Specialized instruments for optimizing every phase of your job search.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Resume Builder (Highlighted / Visual Hierarchy) */}
          <Link
            to="/builder"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48 bg-gradient-to-br from-white to-secondary/10 dark:from-surface-darkCard dark:to-slate-800/10 border-primary/20"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-[9px] uppercase font-bold tracking-widest text-primary dark:text-secondary bg-primary/5 dark:bg-slate-800 px-2 py-0.5 rounded-md">Creator</span>
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">Resume Builder</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Draft and optimize chronological sections with live ATS scoring and inline suggestions.
              </p>
            </div>
          </Link>

          {/* Card 2: JD Matcher */}
          <Link
            to="/jd-match"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Target className="h-4 w-4" />
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">Job Match Score</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Audit keyword gaps and compare your resume text against role specifications.
              </p>
            </div>
          </Link>

          {/* Card 3: LinkedIn Auditor */}
          <Link
            to="/linkedin"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Linkedin className="h-4 w-4" />
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">LinkedIn Auditor</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Check personal branding and timeline alignment between your LinkedIn copy and resume.
              </p>
            </div>
          </Link>

          {/* Card 4: Cover Letter AI */}
          <Link
            to="/cover-letter"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Mail className="h-4 w-4" />
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">Cover Letter AI</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Draft highly personalized introduction pitches mapped to target positions.
              </p>
            </div>
          </Link>

          {/* Card 5: Interview Prep Coach */}
          <Link
            to="/interview-prep"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <HelpCircle className="h-4 w-4" />
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">Interview Coach</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Simulate targeted technical, behavioral, and resume questions with framework outlines.
              </p>
            </div>
          </Link>

          {/* Card 6: Resume Comparison */}
          <Link
            to="/compare"
            className="premium-card p-6 premium-card-hover group flex flex-col justify-between h-48"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <GitCompare className="h-4 w-4" />
            </div>
            <div className="space-y-1.5 mt-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">Version Compare</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Track chronological metrics, skill progression, and scoring improvements.
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Timeline Scan History */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-400 dark:text-slate-500 tracking-widest">Chronological Scan History</h3>
            <p className="text-xs text-slate-500 mt-1">Review optimization audits and version edits.</p>
          </div>

          {/* Timeline filter / Search */}
          {!isLoading && history.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-600" />
              <input
                type="text"
                placeholder="Search target role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary"
              />
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="premium-card p-8 text-center max-w-md mx-auto">
            <p className="text-xs text-rose-500">{error}</p>
            <button 
              onClick={() => fetchHistoryData(page)} 
              className="btn-outline px-4 py-2 mt-4 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="premium-card p-12 text-center max-w-lg mx-auto flex flex-col items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400">
              <History className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">No scans compiled</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Upload your resume to calculate your score, analyze skill gaps, and get recommendations.
              </p>
            </div>
            <Link
              to="/upload"
              className="btn-primary mt-2"
            >
              Upload Resume
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Timeline Wrapper */}
            <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 ml-4 space-y-8 py-2">
              {filteredHistory.map((item) => (
                <div key={item._id} className="relative group">
                  {/* Dot Node Indicator */}
                  <span className={`absolute -left-[30px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-4 border-surface-light dark:border-surface-darkBg ${getScoreDotColor(item.atsScore)} ring-4 ring-white dark:ring-surface-darkBg transition-transform group-hover:scale-125 duration-150`}></span>

                  {/* Card Panel */}
                  <div className="premium-card p-5 premium-card-hover flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-surface-darkCard">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md border ${getScoreBadgeColor(item.atsScore)}`}>
                          {item.atsScore}%
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition-colors">
                          {item.targetRole}
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-4 text-[10px] text-slate-400 dark:text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(item.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {/* Timeline Controls */}
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <button
                        onClick={() => handleOpenDetails(item._id)}
                        className="btn-outline px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1 h-8 bg-slate-50 dark:bg-slate-800/40"
                        title="Overview details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <Link
                        to={`/analysis/${item._id}`}
                        className="btn-outline px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5 h-8"
                      >
                        Full Audit
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        onClick={() => setAnalysisToDelete(item)}
                        className="h-8 w-8 rounded-xl border border-surface-borderLight dark:border-surface-borderDark hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-all"
                        title="Delete log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-2 py-4">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Page <span className="text-slate-700 dark:text-slate-200">{page}</span> / {pagination.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={!pagination.hasPrevPage}
                    className="inline-flex items-center justify-center p-2 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkCard disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleNextPage}
                    disabled={!pagination.hasNextPage}
                    className="inline-flex items-center justify-center p-2 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkCard disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* QUICK VIEW DETAILS MODAL */}
      <AnimatePresence>
        {selectedAnalysis && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="relative w-full max-w-xl bg-white dark:bg-surface-darkCard border border-surface-borderLight dark:border-surface-borderDark rounded-2xl p-6 shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto"
            >
              {/* Close */}
              <button 
                onClick={() => setSelectedAnalysis(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/5 dark:bg-slate-800 text-primary dark:text-secondary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{selectedAnalysis.targetRole}</h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    Scanned on {new Date(selectedAnalysis.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Score breakdown metrics grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-slate-50 dark:bg-surface-darkBg border border-surface-borderLight dark:border-surface-borderDark rounded-2xl p-4">
                <div className="flex flex-col items-center justify-center sm:border-r border-slate-200 dark:border-slate-800 pb-4 sm:pb-0">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Overall Score</span>
                  <div className={`mt-2.5 inline-flex items-center justify-center h-14 w-14 rounded-full border-2 ${getScoreBadgeColor(selectedAnalysis.atsScore)}`}>
                    <span className="text-lg font-extrabold">{selectedAnalysis.atsScore}</span>
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Category Breakdown</span>
                  <div className="space-y-2">
                    {Object.entries(selectedAnalysis.breakdown || {}).map(([key, val]) => (
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                          <span className="capitalize">{key === 'writing' ? 'Writing Quality' : key}</span>
                          <span>{val}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full ${getScoreDotColor(val)}`} style={{ width: `${val}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommendation preview */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Top Recommendation</h4>
                <div className="rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-surface-darkBg p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {selectedAnalysis.recommendations?.[0] || 'Incorporate quantifiable achievements in work descriptions.'}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-800 pt-4">
                <button
                  onClick={() => setSelectedAnalysis(null)}
                  className="btn-outline px-4 py-2 text-xs font-semibold"
                >
                  Close
                </button>
                <Link
                  to={`/analysis/${selectedAnalysis._id}`}
                  className="btn-primary px-4 py-2 text-xs font-semibold"
                >
                  Full Report
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CUSTOM DELETE CONFIRMATION */}
      <AnimatePresence>
        {analysisToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="relative w-full max-w-sm bg-white dark:bg-surface-darkCard border border-surface-borderLight dark:border-surface-borderDark rounded-2xl p-6 shadow-2xl text-center space-y-4"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500">
                <AlertTriangle className="h-5 w-5" />
              </div>
              
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete Analysis Log?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Are you sure you want to permanently delete: 
                  <strong className="text-slate-800 dark:text-slate-200 block mt-1">"{analysisToDelete.targetRole}"</strong>
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setAnalysisToDelete(null)}
                  className="flex-1 btn-outline py-2.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={executeDelete}
                  className="flex-1 btn-primary bg-rose-600 hover:bg-rose-500 py-2.5 text-xs font-semibold"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
