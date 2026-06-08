const express = require('express');
const router = express.Router();
const {
  uploadResume,
  analyzeResumeController,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
  downloadPdfReport
} = require('../controllers/resumeController');

// Phase 3 controllers
const { compareJobDescription, getJdMatchHistory } = require('../controllers/jdController');
const {
  saveResumeDraft,
  getResumeDraft,
  generateSummaryController,
  generateBulletsController,
  generateAchievementsController,
  exportResumePdf,
  exportResumeDocx
} = require('../controllers/builderController');
const { analyzeProfile } = require('../controllers/linkedinController');
const {
  generateCoverLetter,
  downloadCoverLetterPdf,
  downloadCoverLetterDocx
} = require('../controllers/coverLetterController');
const { generateQuestions } = require('../controllers/interviewController');
const { compareReports } = require('../controllers/comparisonController');

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { analyzeLimiter } = require('../middleware/rateLimiter');

// Protect all routes under /api/resume
router.use(protect);

// Existing Phase 1 & 2 routes
router.post('/upload', upload.single('resume'), uploadResume);
router.post('/analyze', analyzeLimiter, analyzeResumeController);
router.get('/history', getAnalysisHistory);

// Phase 3 — JD Match Routes
router.post('/jd-match', analyzeLimiter, compareJobDescription);
router.get('/jd-match/history', getJdMatchHistory);

// Phase 3 — Resume Builder Routes
router.post('/builder/save', saveResumeDraft);
router.get('/builder/draft', getResumeDraft);
router.post('/builder/generate-summary', analyzeLimiter, generateSummaryController);
router.post('/builder/generate-bullets', analyzeLimiter, generateBulletsController);
router.post('/builder/generate-achievements', analyzeLimiter, generateAchievementsController);
router.post('/builder/export/pdf', exportResumePdf);
router.post('/builder/export/docx', exportResumeDocx);

// Phase 3 — LinkedIn Analysis Routes
router.post('/linkedin/analyze', analyzeLimiter, analyzeProfile);

// Phase 3 — Cover Letter Routes
router.post('/cover-letter/generate', analyzeLimiter, generateCoverLetter);
router.get('/cover-letter/download/:id/pdf', downloadCoverLetterPdf);
router.get('/cover-letter/download/:id/docx', downloadCoverLetterDocx);

// Phase 3 — Interview Generator Routes
router.post('/interview/generate', analyzeLimiter, generateQuestions);

// Phase 3 — Comparison Routes
router.get('/compare/:idA/:idB', compareReports);

// Get by ID/Delete should be placed at the end to avoid matching static sub-paths (e.g. /history, /compare) as :id parameters
router.get('/:id', getAnalysisById);
router.delete('/:id', deleteAnalysis);
router.get('/:id/download', downloadPdfReport); // PDF download report route

module.exports = router;
