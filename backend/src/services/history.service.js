const ResumeAnalysis = require('../models/ResumeAnalysis');

/**
 * Get user analysis history with pagination and global aggregate metrics.
 * 
 * @param {string} userId - ID of the logged-in user
 * @param {number} page - Current page number (1-indexed)
 * @param {number} limit - Number of records per page
 * @returns {Promise<object>} Paginated list of analyses, stats, and metadata
 */
const getUserHistory = async (userId, page = 1, limit = 10) => {
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  
  const skip = (pageNum - 1) * limitNum;
  const query = { userId };

  // 1. Fetch all scores to calculate global metrics (efficient query selecting only score)
  const allScores = await ResumeAnalysis.find(query).select('atsScore').lean();
  
  const totalItems = allScores.length;
  let averageScore = 0;
  let highestScore = 0;

  if (totalItems > 0) {
    const scores = allScores.map(item => item.atsScore);
    averageScore = Math.round(scores.reduce((sum, val) => sum + val, 0) / totalItems);
    highestScore = Math.max(...scores);
  }

  // 2. Fetch paginated details sorted by newest first
  const history = await ResumeAnalysis.find(query)
    .select('targetRole atsScore createdAt')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const totalPages = Math.ceil(totalItems / limitNum);

  return {
    history,
    stats: {
      totalScans: totalItems,
      averageScore,
      highestScore
    },
    pagination: {
      totalItems,
      totalPages,
      currentPage: pageNum,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1
    }
  };
};

/**
 * Retrieve a specific analysis record after ownership validation.
 * 
 * @param {string} analysisId - ID of the analysis
 * @param {string} userId - User ID requesting retrieval
 * @returns {Promise<object>} Full analysis object
 */
const getAnalysisDetails = async (analysisId, userId) => {
  const analysis = await ResumeAnalysis.findById(analysisId);

  if (!analysis) {
    const error = new Error('Resume analysis record not found');
    error.statusCode = 404;
    throw error;
  }

  // Ownership security check
  if (analysis.userId.toString() !== userId.toString()) {
    const error = new Error('Not authorized to access this analysis record');
    error.statusCode = 403;
    throw error;
  }

  return analysis;
};

/**
 * Delete a specific analysis record after ownership validation.
 * 
 * @param {string} analysisId - ID of the analysis to delete
 * @param {string} userId - User ID requesting deletion
 * @returns {Promise<object>} Status output
 */
const deleteAnalysisRecord = async (analysisId, userId) => {
  const analysis = await ResumeAnalysis.findById(analysisId);

  if (!analysis) {
    const error = new Error('Resume analysis record not found');
    error.statusCode = 404;
    throw error;
  }

  // Ownership security check
  if (analysis.userId.toString() !== userId.toString()) {
    const error = new Error('Not authorized to delete this analysis record');
    error.statusCode = 403;
    throw error;
  }

  await ResumeAnalysis.deleteOne({ _id: analysisId });
  return { id: analysisId };
};

module.exports = {
  getUserHistory,
  getAnalysisDetails,
  deleteAnalysisRecord
};
