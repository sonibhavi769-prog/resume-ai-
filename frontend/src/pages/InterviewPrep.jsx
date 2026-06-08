import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import { HelpCircle, ArrowLeft, AlertCircle, ChevronDown, ChevronUp, Sparkles, BookOpen, Key } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const InterviewPrep = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jdText, setJdText] = useState('');

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('technical');
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await resumeService.getHistory(1, 50);
        setResumes(response.data.history || []);
        if (response.data.history && response.data.history.length > 0) {
          setSelectedResumeId(response.data.history[0]._id);
          setTargetRole(response.data.history[0].targetRole || '');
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !targetRole.trim()) {
      setError('Resume selection and target role are required.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setResult(null);
    setExpandedIndex(null);

    try {
      const response = await resumeService.generateInterviewQuestions(selectedResumeId, targetRole, jdText);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while compiling prep guide.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (diff) => {
    const d = diff?.toLowerCase();
    if (d === 'hard') return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
    if (d === 'medium') return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
  };

  const getQuestionsList = () => {
    if (!result) return [];
    if (activeTab === 'technical') return result.technicalQuestions || [];
    if (activeTab === 'behavioral') return result.behavioralQuestions || [];
    return result.resumeQuestions || [];
  };

  const currentQuestions = getQuestionsList();

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-surface-borderLight dark:border-surface-borderDark pb-5">
        <Link to="/" className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">AI Interview Prep Coach</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Compile targeted technical, behavioral, and resume-focused prep outlines.</p>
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
            You must upload and analyze a resume first before you can compile customized interview questions.
          </p>
          <Link to="/upload" className="btn-primary mt-2">
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="space-y-8 max-w-3xl mx-auto">
          {/* Settings form */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5"
          >
            <div className="flex items-center gap-2 text-slate-800 dark:text-white border-b border-slate-50 dark:border-slate-800 pb-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-lg">
                <HelpCircle className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-sm font-bold uppercase tracking-wider">Configure Coach</h2>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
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
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Job Description (Optional)</label>
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste job specifications to customize questions..."
                  className="w-full h-32 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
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
                    Assembling Coach Outlines... (under 10s)
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Compile Prep Guide
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Prep Accordion Result */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Category Tab Row */}
              <div className="flex border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkCard p-1 rounded-xl gap-1.5">
                {['technical', 'behavioral', 'resume'].map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveTab(category);
                      setExpandedIndex(null);
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                      activeTab === category
                        ? 'bg-primary/5 dark:bg-slate-800 text-primary dark:text-white border border-primary/10 dark:border-slate-700'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    {category === 'resume' ? 'Resume Specific' : `${category} Questions`}
                  </button>
                ))}
              </div>

              {/* Accordion List */}
              <div className="space-y-3.5">
                {currentQuestions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No questions generated for this category.</p>
                ) : (
                  currentQuestions.map((q, idx) => {
                    const expanded = expandedIndex === idx;
                    return (
                      <div 
                        key={idx}
                        className="premium-card bg-white dark:bg-surface-darkCard overflow-hidden shadow-sm"
                      >
                        {/* Question Header */}
                        <button
                          onClick={() => setExpandedIndex(expanded ? null : idx)}
                          className="w-full px-5 py-4.5 flex items-center justify-between gap-4 text-left select-none"
                        >
                          <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <span className={`inline-flex items-center rounded px-2 py-0.5 text-[9px] font-extrabold uppercase border ${getDifficultyColor(q.difficulty)}`}>
                              {q.difficulty || 'Medium'}
                            </span>
                            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-250 leading-snug">{q.question}</h4>
                          </div>
                          {expanded ? (
                            <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                        </button>

                        {/* Expandable Framework */}
                        <AnimatePresence>
                          {expanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.1 }}
                            >
                              <div className="px-5 pb-5 pt-1 border-t border-slate-50 dark:border-slate-800/40 bg-slate-50/20 dark:bg-slate-900/10 space-y-4">
                                {/* Key Concepts */}
                                {q.keyConcepts && q.keyConcepts.length > 0 && (
                                  <div className="space-y-1">
                                    <span className="text-[9px] uppercase font-bold text-slate-450 flex items-center gap-1.5">
                                      <Key className="h-3 w-3" /> Tested Concepts
                                    </span>
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      {q.keyConcepts.map((concept, i) => (
                                        <span key={i} className="px-2 py-0.5 text-[10px] rounded bg-slate-50 dark:bg-slate-900 border border-surface-borderLight dark:border-surface-borderDark text-slate-550 dark:text-slate-400 font-semibold">
                                          {concept}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Suggested Answer Framework */}
                                <div className="space-y-1">
                                  <span className="text-[9px] uppercase font-bold text-slate-455 flex items-center gap-1.5">
                                    <BookOpen className="h-3 w-3" /> Framework Outline Guide
                                  </span>
                                  <div className="rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                                    {q.answerFramework || 'Map your experiences using the STAR method (Situation, Task, Action, Result). Highlight quantifiable metrics if available.'}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default InterviewPrep;
