const JobDescription = require('../models/JobDescription');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const jdMatchingService = require('../services/jdMatching.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Compare resume against pasted Job Description
 * @route   POST /api/resume/jd-match
 * @access  Private
 */
const compareJobDescription = async (req, res, next) => {
  try {
    const { resumeId, jdText, targetRole } = req.body;

    if (!resumeId || !jdText || !targetRole) {
      return sendError(res, 'Resume ID, Job Description text, and Target Role are required', 400);
    }

    // Load candidate's resume analysis text
    const resumeAnalysis = await ResumeAnalysis.findById(resumeId);
    if (!resumeAnalysis) {
      return sendError(res, 'Resume analysis record not found', 404);
    }

    if (resumeAnalysis.userId.toString() !== req.user.id) {
      return sendError(res, 'Not authorized to access this resume data', 403);
    }

    const matchAnalysis = await jdMatchingService.matchJobDescription(
      resumeAnalysis.extractedText,
      jdText,
      targetRole
    );

    // Save comparison log to database
    const jdMatchRecord = await JobDescription.create({
      userId: req.user.id,
      targetRole,
      jdText,
      comparisonResult: matchAnalysis
    });

    return sendSuccess(res, jdMatchRecord, 201, 'Job description matched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get JD match comparison history
 * @route   GET /api/resume/jd-match/history
 * @access  Private
 */
const getJdMatchHistory = async (req, res, next) => {
  try {
    const history = await JobDescription.find({ userId: req.user.id })
      .select('targetRole comparisonResult.matchScore createdAt')
      .sort({ createdAt: -1 });

    return sendSuccess(res, history, 200, 'JD match history retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  compareJobDescription,
  getJdMatchHistory
};
