const ResumeAnalysis = require('../models/ResumeAnalysis');
const comparisonService = require('../services/comparison.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Compare two historical resume analysis reports side-by-side
 * @route   GET /api/resume/compare/:idA/:idB
 * @access  Private
 */
const compareReports = async (req, res, next) => {
  try {
    const { idA, idB } = req.params;

    if (!idA || !idB) {
      return sendError(res, 'Both resume version IDs are required', 400);
    }

    const [analysisA, analysisB] = await Promise.all([
      ResumeAnalysis.findById(idA),
      ResumeAnalysis.findById(idB)
    ]);

    if (!analysisA || !analysisB) {
      return sendError(res, 'One or both of the selected resume reports could not be found', 404);
    }

    // Ownership check on both analyses
    if (analysisA.userId.toString() !== req.user.id || analysisB.userId.toString() !== req.user.id) {
      return sendError(res, 'Not authorized to view these reports', 403);
    }

    const comparisonData = comparisonService.compareResumeVersions(analysisA, analysisB);
    return sendSuccess(res, comparisonData, 200, 'Resume versions compared successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  compareReports
};
