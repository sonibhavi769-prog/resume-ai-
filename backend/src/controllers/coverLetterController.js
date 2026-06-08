const GeneratedCoverLetter = require('../models/GeneratedCoverLetter');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const coverLetterService = require('../services/coverLetter.service');
const pdfReportService = require('../services/pdfReport.service');
const docxReportService = require('../services/docxReport.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Generate a tailored 3-paragraph cover letter using resume and JD
 * @route   POST /api/resume/cover-letter/generate
 * @access  Private
 */
const generateCoverLetter = async (req, res, next) => {
  try {
    const { resumeId, companyName, candidateName, jdText } = req.body;

    if (!resumeId || !companyName || !candidateName || !jdText) {
      return sendError(res, 'Resume ID, Company Name, Candidate Name and Job Description are required', 400);
    }

    // Retrieve resume text
    const resumeAnalysis = await ResumeAnalysis.findById(resumeId);
    if (!resumeAnalysis) {
      return sendError(res, 'Resume analysis record not found', 404);
    }

    // Ownership check
    if (resumeAnalysis.userId.toString() !== req.user.id) {
      return sendError(res, 'Not authorized to access this resume data', 403);
    }

    const letterContent = await coverLetterService.generateCoverLetterText(
      resumeAnalysis.extractedText,
      jdText,
      companyName,
      candidateName
    );

    // Save record
    const coverLetterRecord = await GeneratedCoverLetter.create({
      userId: req.user.id,
      companyName,
      candidateName,
      jdText,
      letterContent
    });

    return sendSuccess(res, coverLetterRecord, 201, 'Cover letter generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download generated cover letter as PDF
 * @route   GET /api/resume/cover-letter/download/:id/pdf
 * @access  Private
 */
const downloadCoverLetterPdf = async (req, res, next) => {
  try {
    const letter = await GeneratedCoverLetter.findById(req.params.id);
    if (!letter) {
      return sendError(res, 'Cover letter record not found', 404);
    }

    // Ownership check
    if (letter.userId.toString() !== req.user.id) {
      return sendError(res, 'Not authorized to download this cover letter', 403);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Cover-Letter-${letter.companyName}.pdf"`);

    pdfReportService.generateCoverLetterPdf(letter, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download generated cover letter as Word DOCX
 * @route   GET /api/resume/cover-letter/download/:id/docx
 * @access  Private
 */
const downloadCoverLetterDocx = async (req, res, next) => {
  try {
    const letter = await GeneratedCoverLetter.findById(req.params.id);
    if (!letter) {
      return sendError(res, 'Cover letter record not found', 404);
    }

    // Ownership check
    if (letter.userId.toString() !== req.user.id) {
      return sendError(res, 'Not authorized to download this cover letter', 403);
    }

    const buffer = await docxReportService.generateDocxCoverLetter(letter);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="Cover-Letter-${letter.companyName}.docx"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateCoverLetter,
  downloadCoverLetterPdf,
  downloadCoverLetterDocx
};
