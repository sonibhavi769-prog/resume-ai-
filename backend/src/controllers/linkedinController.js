const LinkedInAnalysis = require('../models/LinkedInAnalysis');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const linkedinService = require('../services/linkedin.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Analyze LinkedIn profile against resume consistency
 * @route   POST /api/resume/linkedin/analyze
 * @access  Private
 */
const analyzeProfile = async (req, res, next) => {
  try {
    const { resumeId, linkedinContent, linkedinUrl } = req.body;

    if (!resumeId || !linkedinContent) {
      return sendError(res, 'Resume ID and LinkedIn profile content are required', 400);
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

    const analysis = await linkedinService.analyzeLinkedInProfile(
      resumeAnalysis.extractedText,
      linkedinContent,
      linkedinUrl
    );

    // Save record
    const linkedInRecord = await LinkedInAnalysis.create({
      userId: req.user.id,
      linkedinUrl: linkedinUrl || '',
      rawContent: linkedinContent,
      analysisResult: analysis
    });

    return sendSuccess(res, linkedInRecord, 201, 'LinkedIn profile analyzed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeProfile
};
