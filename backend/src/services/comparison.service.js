/**
 * Reusable Resume Version Comparison Service.
 * Compares two historical resume analysis database records.
 */

/**
 * Compare two analysis records and compute score differences and skill/keyword changes.
 * 
 * @param {object} analysisA - Version A analysis object
 * @param {object} analysisB - Version B analysis object
 * @returns {object} Comparison analytics diff
 */
const compareResumeVersions = (analysisA, analysisB) => {
  if (!analysisA || !analysisB) {
    throw new Error('Both resume versions A and B are required for comparison');
  }

  // Calculate ATS Score improvement
  const scoreA = analysisA.atsScore || 0;
  const scoreB = analysisB.atsScore || 0;
  const atsImprovement = scoreB - scoreA;

  // Extract skills lists
  const skillsA = getSkillsList(analysisA);
  const skillsB = getSkillsList(analysisB);

  const newSkills = skillsB.filter(skill => !skillsA.includes(skill));
  const removedSkills = skillsA.filter(skill => !skillsB.includes(skill));

  // Extract keywords lists
  const keywordsA = analysisA.keywords || [];
  const keywordsB = analysisB.keywords || [];

  const addedKeywords = keywordsB.filter(kw => !keywordsA.includes(kw));
  const removedKeywords = keywordsA.filter(kw => !keywordsB.includes(kw));

  return {
    atsImprovement,
    scores: {
      versionA: scoreA,
      versionB: scoreB,
      breakdownA: analysisA.breakdown,
      breakdownB: analysisB.breakdown
    },
    skillsDiff: {
      newSkills,
      removedSkills
    },
    keywordsDiff: {
      added: addedKeywords,
      removed: removedKeywords
    },
    metadata: {
      roleA: analysisA.targetRole,
      roleB: analysisB.targetRole,
      dateA: analysisA.createdAt,
      dateB: analysisB.createdAt
    }
  };
};

/**
 * Helper to consolidate skills list from different versions' structures.
 */
const getSkillsList = (analysis) => {
  // Try skillsAnalysis matched list, otherwise fallback to main keywords/breakdown hints
  if (analysis.skillsAnalysis && Array.isArray(analysis.skillsAnalysis.matchedSkills)) {
    return analysis.skillsAnalysis.matchedSkills.map(s => s.toLowerCase());
  }
  
  if (Array.isArray(analysis.keywords)) {
    return analysis.keywords.map(s => s.toLowerCase());
  }
  
  return [];
};

module.exports = {
  compareResumeVersions
};
