import API from './api';

/**
 * Upload resume PDF file and track progress
 * @param {FormData} formData - Contains the file under 'resume'
 * @param {Function} onUploadProgress - Callback for Axios upload progress
 */
export const uploadResume = async (formData, onUploadProgress) => {
  const response = await API.post('/resume/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });
  return response.data;
};

/**
 * Trigger analysis of extracted text against target role
 * @param {string} extractedText - Cleaned text
 * @param {string} targetRole - Targeted job role
 */
export const analyzeResume = async (extractedText, targetRole) => {
  const response = await API.post('/resume/analyze', {
    extractedText,
    targetRole,
  });
  return response.data;
};

/**
 * Get list of previous analyses (Paginated)
 * @param {number} page - Page number to retrieve
 * @param {number} limit - Number of records per page
 */
export const getHistory = async (page = 1, limit = 10) => {
  const response = await API.get(`/resume/history?page=${page}&limit=${limit}`);
  return response.data;
};

/**
 * Get details of a single analysis
 * @param {string} id - Analysis ID
 */
export const getAnalysis = async (id) => {
  const response = await API.get(`/resume/${id}`);
  return response.data;
};

/**
 * Delete a past analysis
 * @param {string} id - Analysis ID
 */
export const deleteAnalysis = async (id) => {
  const response = await API.delete(`/resume/${id}`);
  return response.data;
};

/**
 * Fetch the PDF analysis report from the backend as a binary blob.
 * @param {string} id - Analysis ID
 */
export const downloadPdf = async (id) => {
  const response = await API.get(`/resume/${id}/download`, {
    responseType: 'blob'
  });
  return response;
};

/* --- PHASE 3 PLATFORM INTEGRATION WRAPPERS --- */

/**
 * JD MATCHING
 */
export const compareJobDescription = async (resumeId, jdText, targetRole) => {
  const response = await API.post('/resume/jd-match', { resumeId, jdText, targetRole });
  return response.data;
};

export const getJdMatchHistory = async () => {
  const response = await API.get('/resume/jd-match/history');
  return response.data;
};

/**
 * RESUME BUILDER
 */
export const saveResumeDraft = async (draftData) => {
  const response = await API.post('/resume/builder/save', draftData);
  return response.data;
};

export const getResumeDraft = async () => {
  const response = await API.get('/resume/builder/draft');
  return response.data;
};

export const generateSummary = async (personalInfo, experience, skills) => {
  const response = await API.post('/resume/builder/generate-summary', { personalInfo, experience, skills });
  return response.data;
};

export const generateBullets = async (role, company, descriptionSnippet) => {
  const response = await API.post('/resume/builder/generate-bullets', { role, company, descriptionSnippet });
  return response.data;
};

export const generateAchievements = async (achievementSnippet) => {
  const response = await API.post('/resume/builder/generate-achievements', { achievementSnippet });
  return response.data;
};

export const exportBuilderPdf = async (resumeData) => {
  const response = await API.post('/resume/builder/export/pdf', resumeData, {
    responseType: 'blob'
  });
  return response;
};

export const exportBuilderDocx = async (resumeData) => {
  const response = await API.post('/resume/builder/export/docx', resumeData, {
    responseType: 'blob'
  });
  return response;
};

/**
 * LINKEDIN ANALYSIS
 */
export const analyzeLinkedInProfile = async (resumeId, linkedinContent, linkedinUrl = '') => {
  const response = await API.post('/resume/linkedin/analyze', { resumeId, linkedinContent, linkedinUrl });
  return response.data;
};

/**
 * COVER LETTER GENERATION
 */
export const generateCoverLetter = async (resumeId, companyName, candidateName, jdText) => {
  const response = await API.post('/resume/cover-letter/generate', { resumeId, companyName, candidateName, jdText });
  return response.data;
};

export const downloadCoverLetterPdf = async (id) => {
  const response = await API.get(`/resume/cover-letter/download/${id}/pdf`, {
    responseType: 'blob'
  });
  return response;
};

export const downloadCoverLetterDocx = async (id) => {
  const response = await API.get(`/resume/cover-letter/download/${id}/docx`, {
    responseType: 'blob'
  });
  return response;
};

/**
 * INTERVIEW PREP
 */
export const generateInterviewQuestions = async (resumeId, targetRole, jdText = '') => {
  const response = await API.post('/resume/interview/generate', { resumeId, targetRole, jdText });
  return response.data;
};

/**
 * REPORT COMPARISON
 */
export const compareResumeVersions = async (idA, idB) => {
  const response = await API.get(`/resume/compare/${idA}/${idB}`);
  return response.data;
};
