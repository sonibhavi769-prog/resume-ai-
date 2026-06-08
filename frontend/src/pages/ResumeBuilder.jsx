import React, { useState, useEffect, useRef } from 'react';
import * as resumeService from '../services/resumeService';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, FileText, Briefcase, GraduationCap, Award, FolderGit, Save, Download, 
  Trash2, Plus, Sparkles, Check, RotateCw, AlertCircle, ArrowLeft, ArrowRight, FileCheck
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const STEPS = [
  { id: 1, label: 'Contact Info', icon: User },
  { id: 2, label: 'Summary', icon: FileText },
  { id: 3, label: 'Experience', icon: Briefcase },
  { id: 4, label: 'Education', icon: GraduationCap },
  { id: 5, label: 'Skills Set', icon: Award },
  { id: 6, label: 'Key Projects', icon: FolderGit },
  { id: 7, label: 'Certifications', icon: Award }
];

const ResumeBuilder = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [resumeData, setResumeData] = useState({
    title: 'My Resume Draft',
    personalInfo: { name: '', email: '', phone: '', linkedin: '', github: '', website: '', location: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    atsScore: 0
  });

  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('saved'); // saved, saving, unsaved
  const [lastSaved, setLastSaved] = useState(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  // AI Helpers loading states
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isGeneratingBullets, setIsGeneratingBullets] = useState(false);
  const [bulletTargetIdx, setBulletTargetIdx] = useState(null);
  const [bulletSnippet, setBulletSnippet] = useState('');
  
  const [isGeneratingAchievement, setIsGeneratingAchievement] = useState(false);
  const [achievementSnippet, setAchievementSnippet] = useState('');
  const [achievementTargetIdx, setAchievementTargetIdx] = useState(null);

  const [newSkill, setNewSkill] = useState('');

  const initialLoadRef = useRef(true);
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    const fetchDraft = async () => {
      try {
        const response = await resumeService.getResumeDraft();
        if (response.data) {
          setResumeData(prev => ({
            ...prev,
            ...response.data,
            personalInfo: { ...prev.personalInfo, ...(response.data.personalInfo || {}) },
            experience: response.data.experience || [],
            education: response.data.education || [],
            skills: response.data.skills || [],
            projects: response.data.projects || [],
            certifications: response.data.certifications || []
          }));
        }
      } catch (err) {
        console.error('Failed to retrieve draft', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDraft();
  }, []);

  const calculateCompletenessScore = (data) => {
    let score = 0;
    if (data.personalInfo.name) score += 5;
    if (data.personalInfo.email) score += 5;
    if (data.personalInfo.phone || data.personalInfo.location) score += 5;

    if (data.summary && data.summary.trim().length > 30) {
      score += 15;
    } else if (data.summary && data.summary.trim().length > 0) {
      score += 5;
    }

    if (data.experience && data.experience.length > 0) {
      score += 15;
      const hasBulletDetails = data.experience.some(exp => exp.description && exp.description.length > 0);
      if (hasBulletDetails) score += 10;
    }

    if (data.education && data.education.length > 0) {
      score += 15;
    }

    if (data.skills && data.skills.length >= 5) {
      score += 15;
    } else if (data.skills && data.skills.length > 0) {
      score += 5;
    }

    if (data.projects && data.projects.length > 0) {
      score += 15;
    }

    return score;
  };

  const liveScore = calculateCompletenessScore(resumeData);

  const handleManualSave = async () => {
    setSaveStatus('saving');
    try {
      const payload = { ...resumeData, atsScore: liveScore };
      await resumeService.saveResumeDraft(payload);
      setSaveStatus('saved');
      setLastSaved(new Date().toLocaleTimeString());
    } catch (err) {
      console.error(err);
      setSaveStatus('unsaved');
    }
  };

  useEffect(() => {
    if (isLoading) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }

    setSaveStatus('unsaved');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const payload = { ...resumeData, atsScore: liveScore };
        await resumeService.saveResumeDraft(payload);
        setSaveStatus('saved');
        setLastSaved(new Date().toLocaleTimeString());
      } catch (err) {
        console.error('Auto save failed', err);
        setSaveStatus('unsaved');
      }
    }, 10000);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [resumeData]);

  const triggerGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const response = await resumeService.generateSummary(
        resumeData.personalInfo,
        resumeData.experience,
        resumeData.skills
      );
      if (response.data && response.data.summary) {
        setResumeData(prev => ({ ...prev, summary: response.data.summary }));
      }
    } catch (err) {
      alert('AI generator offline. Mock fallback loaded.');
      setResumeData(prev => ({
        ...prev,
        summary: `Results-driven Software Engineer with hands-on experience in building scale full stack web platforms. Highly skilled in Javascript, team coordination, and system stability audits.`
      }));
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const triggerGenerateBullets = async (idx) => {
    const exp = resumeData.experience[idx];
    if (!exp.role || !exp.company) {
      alert('Please fill in Role and Company first.');
      return;
    }
    if (!bulletSnippet.trim()) {
      alert('Please enter a brief snippet of what you did.');
      return;
    }

    setIsGeneratingBullets(true);
    setBulletTargetIdx(idx);
    try {
      const response = await resumeService.generateBullets(exp.role, exp.company, bulletSnippet);
      if (response.data && response.data.bullets) {
        setResumeData(prev => {
          const updated = [...prev.experience];
          updated[idx].description = response.data.bullets;
          return { ...prev, experience: updated };
        });
        setBulletSnippet('');
      }
    } catch (err) {
      alert('AI bullet generator offline. Using mock bullets.');
      setResumeData(prev => {
        const updated = [...prev.experience];
        updated[idx].description = [
          `Engineered reliable core systems as a ${exp.role} at ${exp.company}.`,
          `Refactored legacy query handlers to reduce responsiveness delays by 20%.`,
          `Participated in regular code audits to ensure formatting conformance.`
        ];
        return { ...prev, experience: updated };
      });
    } finally {
      setIsGeneratingBullets(false);
      setBulletTargetIdx(null);
    }
  };

  const triggerGenerateAchievement = async (idx) => {
    const exp = resumeData.experience[idx];
    if (!achievementSnippet.trim()) {
      alert('Please enter a brief description of your achievement.');
      return;
    }

    setIsGeneratingAchievement(true);
    setAchievementTargetIdx(idx);
    try {
      const response = await resumeService.generateAchievements(achievementSnippet);
      if (response.data && response.data.achievement) {
        setResumeData(prev => {
          const updated = [...prev.experience];
          updated[idx].description = [...(updated[idx].description || []), response.data.achievement];
          return { ...prev, experience: updated };
        });
        setAchievementSnippet('');
      }
    } catch (err) {
      alert('AI quantifier offline. Mock achievement appended.');
      setResumeData(prev => {
        const updated = [...prev.experience];
        updated[idx].description = [
          ...(updated[idx].description || []),
          `Redesigned integration scripts, reducing deploy latency by 35% and saving 15 engineering maintenance hours weekly.`
        ];
        return { ...prev, experience: updated };
      });
    } finally {
      setIsGeneratingAchievement(false);
      setAchievementTargetIdx(null);
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const payload = { ...resumeData, atsScore: liveScore };
      const response = await resumeService.exportBuilderPdf(payload);
      
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `${resumeData.title.replace(/\s+/g, '-')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to export PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      const payload = { ...resumeData, atsScore: liveScore };
      const response = await resumeService.exportBuilderDocx(payload);
      
      const file = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `${resumeData.title.replace(/\s+/g, '-')}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to export Word DOCX.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const updatePersonalInfo = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !resumeData.skills.includes(newSkill.trim())) {
      setResumeData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        { company: '', role: '', startDate: '', endDate: '', current: false, description: [] }
      ]
    }));
  };

  const updateExperience = (index, field, value) => {
    setResumeData(prev => {
      const updated = [...prev.experience];
      updated[index][field] = value;
      return { ...prev, experience: updated };
    });
  };

  const removeExperience = (index) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', grade: '' }
      ]
    }));
  };

  const updateEducation = (index, field, value) => {
    setResumeData(prev => {
      const updated = [...prev.education];
      updated[index][field] = value;
      return { ...prev, education: updated };
    });
  };

  const removeEducation = (index) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const addProject = () => {
    setResumeData(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: '', role: '', description: [], url: '', technologies: [] }
      ]
    }));
  };

  const updateProject = (index, field, value) => {
    setResumeData(prev => {
      const updated = [...prev.projects];
      if (field === 'technologies') {
        updated[index][field] = typeof value === 'string' ? value.split(',').map(s => s.trim()) : value;
      } else {
        updated[index][field] = value;
      }
      return { ...prev, projects: updated };
    });
  };

  const removeProject = (index) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

  const addCertification = () => {
    setResumeData(prev => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { name: '', issuer: '', issueDate: '', url: '' }
      ]
    }));
  };

  const updateCertification = (index, field, value) => {
    setResumeData(prev => {
      const updated = [...prev.certifications];
      updated[index][field] = value;
      return { ...prev, certifications: updated };
    });
  };

  const removeCertification = (index) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-200 dark:border-emerald-800';
    if (score >= 60) return 'text-amber-500 border-amber-200 dark:border-amber-800';
    return 'text-rose-500 border-rose-200 dark:border-rose-800';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-40">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1280px] mx-auto">
      {/* Title Header with Auto Save indicators */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-surface-borderLight dark:border-surface-borderDark pb-6">
        <div className="space-y-1.5">
          <input
            type="text"
            value={resumeData.title}
            onChange={(e) => setResumeData(prev => ({ ...prev, title: e.target.value }))}
            className="text-2xl font-bold text-slate-800 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-primary focus:outline-none py-1 max-w-[320px]"
          />
          <div className="flex items-center gap-2 text-xs select-none">
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <Check className="h-3.5 w-3.5" /> Saved {lastSaved ? `at ${lastSaved}` : 'locally'}
              </span>
            )}
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1.5 text-primary dark:text-secondary font-medium">
                <RotateCw className="h-3.5 w-3.5 animate-spin" /> Saving draft...
              </span>
            )}
            {saveStatus === 'unsaved' && (
              <span className="flex items-center gap-1.5 text-amber-500 font-medium">
                <AlertCircle className="h-3.5 w-3.5" /> Unsaved changes
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleManualSave}
            className="btn-outline px-4.5 py-2.5 text-xs font-semibold"
          >
            <Save className="h-4 w-4" /> Save
          </button>
          
          <button
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="btn-outline px-4.5 py-2.5 text-xs font-semibold disabled:opacity-40"
          >
            {isExportingPdf ? <RotateCw className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Download PDF
          </button>

          <button
            onClick={handleExportDocx}
            disabled={isExportingDocx}
            className="btn-primary px-4.5 py-2.5 text-xs font-semibold disabled:opacity-40"
          >
            {isExportingDocx ? <RotateCw className="h-4 w-4 animate-spin" /> : <FileCheck className="h-4 w-4" />}
            Download Word
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Step Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="premium-card p-4 bg-white dark:bg-surface-darkCard space-y-3">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block px-2">Sections</span>
            <div className="space-y-1">
              {STEPS.map((step) => {
                const IconComponent = step.icon;
                const active = activeStep === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveStep(step.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all ${
                      active 
                        ? 'bg-primary/5 dark:bg-slate-800 text-primary dark:text-white border border-primary/10 dark:border-slate-700'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent'
                    }`}
                  >
                    <IconComponent className="h-3.5 w-3.5 shrink-0" />
                    {step.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Completeness Tracker Widget */}
          <div className="premium-card p-6 flex flex-col items-center justify-center text-center space-y-4 bg-white dark:bg-surface-darkCard">
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Completeness</span>
            <div className={`inline-flex items-center justify-center h-16 w-16 rounded-full border-2 ${getScoreColor(liveScore)} bg-slate-50/50 dark:bg-slate-900/10`}>
              <span className="text-base font-extrabold">{liveScore}%</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-relaxed max-w-[160px]">
              Fill out all key details to achieve 100% scoring capability.
            </p>
          </div>
        </div>

        {/* Active Step Panel */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.1 }}
              className="premium-card p-6 bg-white dark:bg-surface-darkCard min-h-[460px] flex flex-col justify-between"
            >
              <div className="space-y-6">
                {/* Step Title info */}
                <div>
                  <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    {React.createElement(STEPS[activeStep - 1].icon, { className: 'h-4 w-4 text-primary dark:text-secondary' })}
                    {STEPS[activeStep - 1].label}
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Please configure all matching fields accurately.</p>
                </div>

                {/* STEP 1: Personal Info */}
                {activeStep === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        value={resumeData.personalInfo.name}
                        onChange={(e) => updatePersonalInfo('name', e.target.value)}
                        placeholder="John Doe"
                        className="premium-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        value={resumeData.personalInfo.email}
                        onChange={(e) => updatePersonalInfo('email', e.target.value)}
                        placeholder="johndoe@gmail.com"
                        className="premium-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                      <input
                        type="text"
                        value={resumeData.personalInfo.phone}
                        onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="premium-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location</label>
                      <input
                        type="text"
                        value={resumeData.personalInfo.location}
                        onChange={(e) => updatePersonalInfo('location', e.target.value)}
                        placeholder="New York, NY"
                        className="premium-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">LinkedIn URL</label>
                      <input
                        type="text"
                        value={resumeData.personalInfo.linkedin}
                        onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                        placeholder="linkedin.com/in/johndoe"
                        className="premium-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">GitHub URL</label>
                      <input
                        type="text"
                        value={resumeData.personalInfo.github}
                        onChange={(e) => updatePersonalInfo('github', e.target.value)}
                        placeholder="github.com/johndoe"
                        className="premium-input"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 2: Summary */}
                {activeStep === 2 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Professional Summary</label>
                      <button
                        type="button"
                        onClick={triggerGenerateSummary}
                        disabled={isGeneratingSummary}
                        className="btn-secondary px-3 py-1.5 text-xs flex items-center h-8"
                      >
                        {isGeneratingSummary ? (
                          <>
                            <RotateCw className="h-3 w-3 animate-spin" />
                            Drafting...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 text-primary dark:text-secondary" />
                            AI Write Summary
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      value={resumeData.summary}
                      onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                      placeholder="Write 3-4 professional lines summarizing your background, core competencies, and career goals..."
                      className="w-full h-44 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
                    />
                  </div>
                )}

                {/* STEP 3: Work Experience */}
                {activeStep === 3 && (
                  <div className="space-y-6">
                    {resumeData.experience.map((exp, idx) => (
                      <div key={idx} className="border border-surface-borderLight dark:border-surface-borderDark p-5 rounded-2xl relative bg-slate-50/20 dark:bg-slate-900/10 space-y-4">
                        <button
                          onClick={() => removeExperience(idx)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Company</label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                              placeholder="e.g. Google"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => updateExperience(idx, 'role', e.target.value)}
                              placeholder="e.g. Software Engineer"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Date</label>
                            <input
                              type="text"
                              value={exp.startDate}
                              onChange={(e) => updateExperience(idx, 'startDate', e.target.value)}
                              placeholder="e.g. Jan 2024"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">End Date</label>
                            <input
                              type="text"
                              disabled={exp.current}
                              value={exp.current ? 'Present' : exp.endDate}
                              onChange={(e) => updateExperience(idx, 'endDate', e.target.value)}
                              placeholder="e.g. Dec 2025"
                              className="premium-input disabled:opacity-40"
                            />
                          </div>
                          <div className="flex items-center gap-2 md:col-span-2 py-1 select-none">
                            <input
                              type="checkbox"
                              id={`current-${idx}`}
                              checked={exp.current}
                              onChange={(e) => updateExperience(idx, 'current', e.target.checked)}
                              className="rounded border-slate-300 dark:border-slate-800 bg-white dark:bg-surface-darkBg text-primary focus:ring-primary"
                            />
                            <label htmlFor={`current-${idx}`} className="text-xs text-slate-600 dark:text-slate-300 font-semibold cursor-pointer">I currently work here</label>
                          </div>
                        </div>

                        {/* AI Bullets/Achievements Generators */}
                        <div className="border-t border-surface-borderLight dark:border-surface-borderDark pt-4 space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description Bullet Points</label>
                          
                          <div className="space-y-2">
                            {exp.description && exp.description.map((bullet, bIdx) => (
                              <div key={bIdx} className="flex gap-2.5 items-start">
                                <span className="text-primary dark:text-secondary font-bold shrink-0 mt-1">&bull;</span>
                                <input
                                  type="text"
                                  value={bullet}
                                  onChange={(e) => {
                                    const updatedDesc = [...exp.description];
                                    updatedDesc[bIdx] = e.target.value;
                                    updateExperience(idx, 'description', updatedDesc);
                                  }}
                                  className="flex-1 text-xs text-slate-600 dark:text-slate-300 bg-transparent border-b border-surface-borderLight dark:border-surface-borderDark focus:border-primary focus:outline-none py-1"
                                />
                                <button
                                  onClick={() => {
                                    const updatedDesc = exp.description.filter((_, i) => i !== bIdx);
                                    updateExperience(idx, 'description', updatedDesc);
                                  }}
                                  className="text-slate-400 hover:text-rose-500 transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => {
                                const updatedDesc = [...(exp.description || []), ''];
                                updateExperience(idx, 'description', updatedDesc);
                              }}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 mt-1 transition-colors"
                            >
                              <Plus className="h-3 w-3" /> Add Bullet Line
                            </button>
                          </div>

                          {/* AI Generator Prompts */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-surface-darkBg p-4 rounded-xl border border-surface-borderLight dark:border-surface-borderDark">
                            {/* Generator 1: AI Bullet generator */}
                            <div className="space-y-2">
                              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">AI Bullet Generator</span>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="e.g. optimized query latency"
                                  value={bulletSnippet}
                                  onChange={(e) => setBulletSnippet(e.target.value)}
                                  className="flex-1 rounded-lg border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-surface-darkCard px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => triggerGenerateBullets(idx)}
                                  disabled={isGeneratingBullets}
                                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-[10px] font-bold text-white shrink-0"
                                >
                                  {isGeneratingBullets && bulletTargetIdx === idx ? '...' : 'Generate'}
                                </button>
                              </div>
                            </div>

                            {/* Generator 2: AI Achievement quantifier */}
                            <div className="space-y-2">
                              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Quantify Achievement</span>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="e.g. reduced build time"
                                  value={achievementSnippet}
                                  onChange={(e) => setAchievementSnippet(e.target.value)}
                                  className="flex-1 rounded-lg border border-surface-borderLight dark:border-surface-borderDark bg-slate-50 dark:bg-surface-darkCard px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => triggerGenerateAchievement(idx)}
                                  disabled={isGeneratingAchievement}
                                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-[10px] font-bold text-white shrink-0"
                                >
                                  {isGeneratingAchievement && achievementTargetIdx === idx ? '...' : 'Add Metrics'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={addExperience}
                      className="w-full py-4 border border-dashed border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold text-slate-400 hover:text-slate-600 rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Add Experience Block
                    </button>
                  </div>
                )}

                {/* STEP 4: Education */}
                {activeStep === 4 && (
                  <div className="space-y-6">
                    {resumeData.education.map((edu, idx) => (
                      <div key={idx} className="border border-surface-borderLight dark:border-surface-borderDark p-5 rounded-2xl relative bg-slate-50/20 dark:bg-slate-900/10 space-y-4">
                        <button
                          onClick={() => removeEducation(idx)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Institution Name</label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                              placeholder="e.g. Stanford University"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Degree</label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                              placeholder="e.g. B.S."
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Field of Study</label>
                            <input
                              type="text"
                              value={edu.fieldOfStudy}
                              onChange={(e) => updateEducation(idx, 'fieldOfStudy', e.target.value)}
                              placeholder="e.g. Computer Science"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Grade (GPA)</label>
                            <input
                              type="text"
                              value={edu.grade}
                              onChange={(e) => updateEducation(idx, 'grade', e.target.value)}
                              placeholder="e.g. 3.8 / 4.0"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Date</label>
                            <input
                              type="text"
                              value={edu.startDate}
                              onChange={(e) => updateEducation(idx, 'startDate', e.target.value)}
                              placeholder="e.g. Sep 2020"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Graduation Date</label>
                            <input
                              type="text"
                              value={edu.endDate}
                              onChange={(e) => updateEducation(idx, 'endDate', e.target.value)}
                              placeholder="e.g. Jun 2024"
                              className="premium-input"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={addEducation}
                      className="w-full py-4 border border-dashed border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold text-slate-400 hover:text-slate-600 rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Add Education Block
                    </button>
                  </div>
                )}

                {/* STEP 5: Skills */}
                {activeStep === 5 && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skills Directory</label>
                    <div className="flex gap-2.5">
                      <input
                        type="text"
                        placeholder="Add skill (e.g. TypeScript, React)"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                        className="premium-input"
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="btn-primary py-3 px-5"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-3">
                      {resumeData.skills.length === 0 ? (
                        <p className="text-xs text-slate-450">No skills added. Add at least 5 skills.</p>
                      ) : (
                        resumeData.skills.map((skill, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-surface-borderLight dark:border-surface-borderDark text-xs font-semibold text-slate-600 dark:text-slate-300"
                          >
                            {skill}
                            <button
                              onClick={() => handleRemoveSkill(skill)}
                              className="text-slate-400 hover:text-rose-500 ml-1 transition-colors"
                            >
                              &times;
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 6: Projects */}
                {activeStep === 6 && (
                  <div className="space-y-6">
                    {resumeData.projects.map((proj, idx) => (
                      <div key={idx} className="border border-surface-borderLight dark:border-surface-borderDark p-5 rounded-2xl relative bg-slate-50/20 dark:bg-slate-900/10 space-y-4">
                        <button
                          onClick={() => removeProject(idx)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Title</label>
                            <input
                              type="text"
                              value={proj.title}
                              onChange={(e) => updateProject(idx, 'title', e.target.value)}
                              placeholder="e.g. AI Resume Parser"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technologies (Comma separated)</label>
                            <input
                              type="text"
                              value={proj.technologies ? proj.technologies.join(', ') : ''}
                              onChange={(e) => updateProject(idx, 'technologies', e.target.value)}
                              placeholder="e.g. React, Node, Gemini API"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Link (URL)</label>
                            <input
                              type="text"
                              value={proj.url}
                              onChange={(e) => updateProject(idx, 'url', e.target.value)}
                              placeholder="e.g. github.com/johndoe/resume-parser"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5 md:col-span-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Short Description</label>
                            <textarea
                              value={proj.description ? proj.description.join('\n') : ''}
                              onChange={(e) => updateProject(idx, 'description', e.target.value.split('\n'))}
                              placeholder="Write key achievements or features for the project, one per line..."
                              className="w-full h-24 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-4 py-3 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-secondary resize-none font-sans"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={addProject}
                      className="w-full py-4 border border-dashed border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold text-slate-400 hover:text-slate-600 rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Add Project Block
                    </button>
                  </div>
                )}

                {/* STEP 7: Certifications */}
                {activeStep === 7 && (
                  <div className="space-y-6">
                    {resumeData.certifications.map((cert, idx) => (
                      <div key={idx} className="border border-surface-borderLight dark:border-surface-borderDark p-5 rounded-2xl relative bg-slate-50/20 dark:bg-slate-900/10 space-y-4">
                        <button
                          onClick={() => removeCertification(idx)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Certification Name</label>
                            <input
                              type="text"
                              value={cert.name}
                              onChange={(e) => updateCertification(idx, 'name', e.target.value)}
                              placeholder="e.g. AWS Certified Solutions Architect"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Issuer</label>
                            <input
                              type="text"
                              value={cert.issuer}
                              onChange={(e) => updateCertification(idx, 'issuer', e.target.value)}
                              placeholder="e.g. Amazon Web Services"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Issue Date</label>
                            <input
                              type="text"
                              value={cert.issueDate}
                              onChange={(e) => updateCertification(idx, 'issueDate', e.target.value)}
                              placeholder="e.g. Mar 2024"
                              className="premium-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verification Link (URL)</label>
                            <input
                              type="text"
                              value={cert.url}
                              onChange={(e) => updateCertification(idx, 'url', e.target.value)}
                              placeholder="e.g. credentials.aws.com/123"
                              className="premium-input"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={addCertification}
                      className="w-full py-4 border border-dashed border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold text-slate-400 hover:text-slate-600 rounded-2xl flex items-center justify-center gap-2 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Add Certification Block
                    </button>
                  </div>
                )}
              </div>

              {/* Prev/Next Step buttons */}
              <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-6 mt-8">
                <button
                  type="button"
                  disabled={activeStep === 1}
                  onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
                  className="btn-outline px-4 py-2 text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Prev Section
                </button>

                <button
                  type="button"
                  disabled={activeStep === STEPS.length}
                  onClick={() => setActiveStep(prev => Math.min(STEPS.length, prev + 1))}
                  className="btn-primary px-4.5 py-2.5 text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Next Section
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
