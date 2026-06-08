const fs = require('fs');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { extractTextFromPDF } = require('../services/pdfService');
const { calculateAtsScore } = require('../services/atsService');
const { analyzeResume } = require('../services/geminiService');
const { analyzeSkillGap } = require('../services/skillGap.service');
const { optimizeKeywords } = require('../services/keyword.service');
const historyService = require('../services/history.service');
const pdfReportService = require('../services/pdfReport.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Upload resume PDF and extract text
 * @route   POST /api/resume/upload
 * @access  Private
 */
const uploadResume = async (req, res, next) => {
  if (!req.file) {
    return sendError(res, 'No resume file uploaded. Please upload a PDF file.', 400);
  }

  const filePath = req.file.path;

  try {
    // Extract text from the PDF file
    const extractedText = await extractTextFromPDF(filePath);

    // Clean up/delete the file from server immediately after text extraction
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return sendSuccess(res, { extractedText }, 200, 'Resume text extracted successfully');
  } catch (error) {
    // Clean up file in case of error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    console.error('Upload controller error:', error.message);
    return sendError(res, `PDF extraction failed: ${error.message}`, 400);
  }
};

/**
 * @desc    Analyze resume text against target role
 * @route   POST /api/resume/analyze
 * @access  Private
 */
const analyzeResumeController = async (req, res, next) => {
  try {
    const { extractedText, targetRole } = req.body;

    if (!extractedText || extractedText.trim() === '') {
      return sendError(res, 'Extracted text is required', 400);
    }

    if (!targetRole || targetRole.trim() === '') {
      return sendError(res, 'Target role is required', 400);
    }

    // 1. Calculate base score breakdown using local heuristics (Structure, Exp, Writing)
    const baseAtsData = calculateAtsScore(extractedText, targetRole);

    // 2. Perform Skill Gap analysis (Feature 2.1)
    const skillsData = analyzeSkillGap(extractedText, targetRole);

    // 3. Run Keyword Optimization scanning (Feature 2.2)
    const keywordData = optimizeKeywords(extractedText, targetRole);

    // 4. Run Gemini AI Resume Analysis for qualitative summaries (strengths, weaknesses, recs)
    const geminiAnalysis = await analyzeResume(extractedText, targetRole);

    // 5. Calculate aligned score based on combined metrics
    const detectedCount = keywordData.detectedKeywords.length;
    const totalKeywords = detectedCount + keywordData.suggestedKeywords.length;
    const keywordScore = totalKeywords > 0 ? Math.round((detectedCount / totalKeywords) * 100) : 0;

    const finalAtsScore = Math.round(
      (baseAtsData.breakdown.structure * 0.20) +
      (skillsData.matchPercentage * 0.30) +
      (keywordScore * 0.25) +
      (baseAtsData.breakdown.experience * 0.15) +
      (baseAtsData.breakdown.writing * 0.10)
    );

    // Create the DB record
    const analysis = await ResumeAnalysis.create({
      userId: req.user.id,
      targetRole: targetRole.trim(),
      atsScore: Math.min(100, Math.max(0, finalAtsScore)),
      breakdown: {
        structure: baseAtsData.breakdown.structure,
        skills: skillsData.matchPercentage,
        keywords: keywordScore,
        experience: baseAtsData.breakdown.experience,
        writing: baseAtsData.breakdown.writing
      },
      strengths: geminiAnalysis.strengths,
      weaknesses: geminiAnalysis.weaknesses,
      recommendations: geminiAnalysis.recommendations,
      missingSkills: skillsData.missingSkills,
      keywords: keywordData.detectedKeywords,
      keywordSuggestions: keywordData.suggestedKeywords,
      skillsAnalysis: {
        matchedSkills: skillsData.matchedSkills,
        missingSkills: skillsData.missingSkills,
        partialSkills: skillsData.partialSkills,
        matchPercentage: skillsData.matchPercentage
      },
      extractedText: extractedText
    });

    return sendSuccess(res, analysis, 201, 'Resume analyzed successfully');
  } catch (error) {
    console.error('Analyze controller error:', error.message);
    return sendError(res, `Analysis failed: ${error.message}`, 500);
  }
};

/**
 * @desc    Get user's resume analysis history (Paginated)
 * @route   GET /api/resume/history
 * @access  Private
 */
const getAnalysisHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const historyData = await historyService.getUserHistory(req.user.id, page, limit);
    return sendSuccess(res, historyData, 200, 'Analysis history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single resume analysis details
 * @route   GET /api/resume/:id
 * @access  Private
 */
const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await historyService.getAnalysisDetails(req.params.id, req.user.id);
    return sendSuccess(res, analysis, 200, 'Analysis details retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resume analysis
 * @route   DELETE /api/resume/:id
 * @access  Private
 */
const deleteAnalysis = async (req, res, next) => {
  try {
    const status = await historyService.deleteAnalysisRecord(req.params.id, req.user.id);
    return sendSuccess(res, status, 200, 'Analysis deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download PDF report of resume analysis
 * @route   GET /api/resume/:id/download
 * @access  Private
 */
const downloadPdfReport = async (req, res, next) => {
  try {
    const analysis = await historyService.getAnalysisDetails(req.params.id, req.user.id);

    // Format filename: Resume-Analysis-YYYY-MM-DD.pdf
    const dateString = new Date(analysis.createdAt).toISOString().split('T')[0];
    const fileName = `Resume-Analysis-${dateString}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    // Stream generation direct to Express client response
    pdfReportService.generatePdfReport(analysis, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  analyzeResumeController,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
  downloadPdfReport
};
