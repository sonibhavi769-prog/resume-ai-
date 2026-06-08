const { ROLE_KEYWORDS_MAP, DEFAULT_KEYWORDS } = require('../config/roleSkillsMap');
const { matchRole } = require('./skillGap.service');

/**
 * Escape regular expressions.
 */
const escapeRegex = (str) => {
  return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
};

/**
 * Create boundary-safe regular expression, supporting optional plurals.
 */
const createBoundaryRegex = (term) => {
  const escaped = escapeRegex(term);
  const startBoundary = /^\w/.test(term) ? '\\b' : '';
  const endBoundary = /\w$/.test(term) ? '(?:s|es)?\\b' : '';
  return new RegExp(startBoundary + escaped + endBoundary, 'i');
};

/**
 * Optimize and recommend ATS keywords for the resume.
 * 
 * @param {string} resumeText - Sanitized resume text
 * @param {string} targetRole - Job role to check against
 * @returns {object} Detected and suggested keywords lists
 */
const optimizeKeywords = (resumeText, targetRole = '') => {
  const matchedRoleKey = matchRole(targetRole);
  const roleKeywords = matchedRoleKey ? ROLE_KEYWORDS_MAP[matchedRoleKey] : DEFAULT_KEYWORDS;
  
  const detectedKeywords = [];
  const candidateSuggestions = [];

  roleKeywords.forEach(kwObj => {
    const regex = createBoundaryRegex(kwObj.keyword);
    if (regex.test(resumeText)) {
      detectedKeywords.push(kwObj.keyword);
    } else {
      candidateSuggestions.push(kwObj);
    }
  });

  // Sort candidate suggestions by weight descending (higher weight is more important)
  candidateSuggestions.sort((a, b) => b.weight - a.weight);

  let suggestedKeywords = candidateSuggestions.map(item => item.keyword);

  // Enforce recommendation limits: min 5, max 15
  if (suggestedKeywords.length < 5) {
    // If we have fewer than 5 suggestions, fill in with default keywords
    const currentSet = new Set(suggestedKeywords);
    const detectedSet = new Set(detectedKeywords);

    for (const item of DEFAULT_KEYWORDS) {
      if (suggestedKeywords.length >= 5) break;
      if (!currentSet.has(item.keyword) && !detectedSet.has(item.keyword)) {
        suggestedKeywords.push(item.keyword);
      }
    }
  }

  // Cap suggestions at 15
  if (suggestedKeywords.length > 15) {
    suggestedKeywords = suggestedKeywords.slice(0, 15);
  }

  return {
    detectedKeywords,
    suggestedKeywords
  };
};

module.exports = {
  optimizeKeywords
};
