import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import useAuth from '../hooks/useAuth';
import { Mail, ArrowLeft, AlertCircle, Copy, Check, Download, FileText, Sparkles, RefreshCw, FileCheck } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { motion } from 'framer-motion';

const CoverLetterGenerator = () => {
  const { user } = useAuth();
  
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [candidateName, setCandidateName] = useState(user?.name || '');
  const [jdText, setJdText] = useState('');

  const [isLoadingResumes, setIsLoadingResumes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [coverLetterId, setCoverLetterId] = useState('');
  const [letterContent, setLetterContent] = useState('');
  const [error, setError] = useState('');

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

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

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !companyName.trim() || !candidateName.trim() || !jdText.trim()) {
      setError('All fields are required to tailor your cover letter.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setLetterContent('');
    setCoverLetterId('');

    try {
      const response = await resumeService.generateCoverLetter(selectedResumeId, companyName, candidateName, jdText);
      setLetterContent(response.data.letterContent);
      setCoverLetterId(response.data._id);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while generating cover letter.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letterContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = async () => {
    if (!coverLetterId) return;
    setIsExportingPdf(true);
    try {
      const response = await resumeService.downloadCoverLetterPdf(coverLetterId);
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `Cover-Letter-${companyName.replace(/\s+/g, '-')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to download PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadDocx = async () => {
    if (!coverLetterId) return;
    setIsExportingDocx(true);
    try {
      const response = await resumeService.downloadCoverLetterDocx(coverLetterId);
      const file = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `Cover-Letter-${companyName.replace(/\s+/g, '-')}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to download DOCX.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-surface-borderLight dark:border-surface-borderDark pb-5">
        <Link to="/" className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">AI Cover Letter Generator</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Generate a structured introduction letter customized to specific position specifications.</p>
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
            You must upload and analyze a resume first before you can compile a cover letter.
          </p>
          <Link to="/upload" className="btn-primary mt-2">
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="premium-card p-6 bg-white dark:bg-surface-darkCard space-y-5"
            >
              <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                <Mail className="h-4.5 w-4.5 text-primary dark:text-secondary" />
                Target Specs
              </h2>

              <form onSubmit={handleGenerate} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/20 p-4 text-xs text-rose-600 flex items-start gap-2.5">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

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
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Candidate Name</label>
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Enter your name"
                    className="premium-input"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Company</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Stripe"
                    className="premium-input"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Paste Job Description</label>
                  <textarea
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    placeholder="Paste job details to align keywords..."
                    className="w-full h-40 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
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
                      Tailoring Letter... (under 10s)
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Letter
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Letter Editor Workspace */}
          <div className="lg:col-span-3">
            {letterContent ? (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="premium-card bg-white dark:bg-surface-darkCard shadow-lg overflow-hidden flex flex-col h-full min-h-[500px]"
              >
                {/* Header Workspace Options */}
                <div className="px-6 py-4 border-b border-surface-borderLight dark:border-surface-borderDark bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between gap-4 flex-wrap">
                  <span className="text-[10px] uppercase font-bold text-slate-455">Document Workspace</span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      className="btn-outline px-3.5 py-1.5 text-xs h-8 flex items-center"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownloadPdf}
                      disabled={isExportingPdf}
                      className="btn-outline px-3.5 py-1.5 text-xs h-8 flex items-center disabled:opacity-40"
                    >
                      {isExportingPdf ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                      PDF
                    </button>
                    <button
                      onClick={handleDownloadDocx}
                      disabled={isExportingDocx}
                      className="btn-primary px-4 py-1.5 text-xs h-8 flex items-center disabled:opacity-40"
                    >
                      {isExportingDocx ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <FileCheck className="h-3.5 w-3.5" />}
                      Word
                    </button>
                  </div>
                </div>

                {/* Textarea Canvas */}
                <div className="p-6 flex-1 flex flex-col bg-white dark:bg-surface-darkBg">
                  <textarea
                    value={letterContent}
                    onChange={(e) => setLetterContent(e.target.value)}
                    className="w-full flex-1 bg-transparent border-0 resize-none text-slate-700 dark:text-slate-300 text-xs leading-relaxed focus:ring-0 focus:outline-none min-h-[400px] font-sans"
                  />
                </div>
              </motion.div>
            ) : (
              <div className="premium-card p-12 text-center h-full flex flex-col items-center justify-center gap-3 bg-white dark:bg-surface-darkCard">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Workspace Canvas</h3>
                <p className="text-xs text-slate-450 max-w-sm leading-relaxed">
                  Provide your target specs and paste the job description on the left. Your compiled cover letter pitch will print here.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CoverLetterGenerator;
