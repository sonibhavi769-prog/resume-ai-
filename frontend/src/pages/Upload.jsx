import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as resumeService from '../services/resumeService';
import { UploadCloud, FileText, AlertTriangle, Play, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Upload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [dragActive, setDragActive] = useState(false);
  
  // Progress states
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [error, setError] = useState('');
  const [loadingStep, setLoadingStep] = useState('');

  // Scanning sequence messages
  const scanningSteps = [
    'Parsing PDF text and normalizing whitespace...',
    'Evaluating resume structure and layout rules...',
    'Performing semantic skill coverage calculations...',
    'Running Google Gemini AI keyword evaluations...',
    'Synthesizing score and compiling recommendations...'
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return false;

    // Check PDF type
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Only PDF resumes are supported.');
      return false;
    }

    // Check size < 5MB
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size limit exceeded. Resumes must be under 5MB.');
      return false;
    }

    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const triggerSelect = () => {
    fileInputRef.current.click();
  };

  const runAnalysisCycle = async () => {
    if (!file || !targetRole.trim()) {
      setError('Please provide both a resume file and a target job role.');
      return;
    }

    setError('');
    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      // Step 1: Upload & Extract Text
      const uploadRes = await resumeService.uploadResume(formData, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      });

      const extractedText = uploadRes.data.extractedText;
      
      // Step 2: Trigger AI Analysis
      setIsUploading(false);
      setIsAnalyzing(true);
      
      // Step through load screens sequentially to show AI work
      let stepIdx = 0;
      setLoadingStep(scanningSteps[0]);
      
      const interval = setInterval(() => {
        if (stepIdx < scanningSteps.length - 1) {
          stepIdx++;
          setLoadingStep(scanningSteps[stepIdx]);
        }
      }, 1800);

      const analyzeRes = await resumeService.analyzeResume(extractedText, targetRole);
      
      clearInterval(interval);
      
      // Redirect to result dashboard
      navigate(`/analysis/${analyzeRes.data._id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Analysis processing failed. Try again.');
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <AnimatePresence mode="wait">
        {/* State A: File input form */}
        {!isUploading && !isAnalyzing && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
          >
            <div>
              <h1 className="text-3xl font-extrabold text-surface-textDark dark:text-white">Scan Resume</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Upload your resume in PDF format, specify your target career role, and get scored.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 p-4 text-sm text-red-600 dark:text-red-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              {/* Target Job Role */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Role / Job Title</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="premium-input"
                  placeholder="e.g. Senior Software Engineer, Product Manager"
                  required
                />
              </div>

              {/* Upload Drag & Drop */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Resume Document (PDF)</label>
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={triggerSelect}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
                    dragActive
                      ? 'border-primary dark:border-secondary bg-primary/5 dark:bg-secondary/5'
                      : file
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-darkCard hover:border-primary/40 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf"
                  />

                  {file ? (
                    <div className="space-y-3">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 dark:bg-secondary/15 border border-primary/20 dark:border-secondary/20">
                        <FileText className="h-7 w-7 text-primary dark:text-secondary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-surface-textDark dark:text-slate-200 max-w-[280px] truncate mx-auto">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB • PDF Document
                        </p>
                      </div>
                      <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-primary dark:text-secondary hover:underline">
                        Change File
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <UploadCloud className="h-7 w-7 text-slate-400 dark:text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-surface-textDark dark:text-slate-200">
                          Drag and drop your resume file here
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                          or click to browse local files (PDF only, max 5MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                onClick={runAnalysisCycle}
                className="btn-primary w-full py-4 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!file || !targetRole.trim()}
              >
                <Play className="h-4 w-4 fill-current" />
                Analyze Resume
              </button>
            </div>
          </motion.div>
        )}

        {/* State B: Upload progress active */}
        {isUploading && (
          <motion.div
            className="flex flex-col items-center justify-center py-20 text-center space-y-6"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="relative h-20 w-20 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
              <div className="absolute h-10 w-10 animate-pulse bg-primary/20 dark:bg-secondary/20 rounded-full flex items-center justify-center">
                <UploadCloud className="h-5 w-5 text-primary dark:text-secondary" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-surface-textDark dark:text-white">Uploading Document</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Transferring your resume to secure text parser...</p>
            </div>
            
            <div className="w-64 space-y-1">
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-250 dark:border-slate-700">
                <div 
                  className="h-full bg-primary dark:bg-secondary transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                <span>PROGRESS</span>
                <span>{uploadProgress}%</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* State C: Analyzing text (AI model active) */}
        {isAnalyzing && (
          <motion.div
            className="flex flex-col items-center justify-center py-20 text-center space-y-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 dark:bg-secondary/15 border border-primary/25 dark:border-secondary/25 shadow-sm-premium">
              <Sparkles className="h-10 w-10 text-primary dark:text-secondary animate-pulse" />
              <div className="absolute -inset-1 rounded-2xl bg-primary/20 dark:bg-secondary/20 filter blur opacity-30 animate-pulse-slow"></div>
            </div>
            
            <div className="space-y-3 max-w-sm">
              <h3 className="text-xl font-extrabold text-surface-textDark dark:text-white">AI Engine Scanning...</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Analysis typically completes in under 10 seconds.</p>
            </div>

            {/* Scanning Progress Indicators */}
            <div className="w-80 premium-card p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 dark:border-slate-800 border-t-primary dark:border-t-secondary"></div>
                <div className="flex-1 text-left">
                  <p className="text-xs font-bold text-surface-textDark dark:text-white">STATUS</p>
                  <p className="text-[10px] text-primary dark:text-secondary font-semibold animate-pulse mt-0.5">
                    {loadingStep}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Upload;
