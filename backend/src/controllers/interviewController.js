const InterviewQuestion = require('../models/InterviewQuestion');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const interviewService = require('../services/interview.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Generate interview questions based on resume and target role
 * @route   POST /api/resume/interview/generate
 * @access  Private
 */
const generateQuestions = async (req, res, next) => {
  try {
    const { resumeId, targetRole, jdText } = req.body;

    if (!resumeId || !targetRole) {
      return sendError(res, 'Resume ID and Target Role are required', 400);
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

    const data = await interviewService.generateInterviewQuestions(
      resumeAnalysis.extractedText,
      targetRole,
      jdText
    );

    // Save record
    const interviewRecord = await InterviewQuestion.create({
      userId: req.user.id,
      targetRole,
      jdText: jdText || '',
      technicalQuestions: data.technicalQuestions,
      behavioralQuestions: data.behavioralQuestions,
      resumeQuestions: data.resumeQuestions
    });

    return sendSuccess(res, interviewRecord, 201, 'Interview questions generated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateQuestions
};
