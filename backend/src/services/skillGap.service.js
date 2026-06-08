const { ROLE_SKILLS_MAP, DEFAULT_SKILLS } = require('../config/roleSkillsMap');

/**
 * Normalizes input text and escapes characters for safe regex evaluation.
 */
const escapeRegex = (str) => {
  return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
};

/**
 * Creates a boundary-safe RegExp for skills, supporting optional plurals (s/es).
 */
const createBoundaryRegex = (term) => {
  const escaped = escapeRegex(term);
  const startBoundary = /^\w/.test(term) ? '\\b' : '';
  const endBoundary = /\w$/.test(term) ? '(?:s|es)?\\b' : '';
  return new RegExp(startBoundary + escaped + endBoundary, 'i');
};

/**
 * Match a target role name to the closest map key (substring check).
 */
const matchRole = (targetRole) => {
  const normalizedRole = targetRole.toLowerCase();
  const keys = Object.keys(ROLE_SKILLS_MAP);
  
  for (const key of keys) {
    if (normalizedRole.includes(key.toLowerCase()) || key.toLowerCase().includes(normalizedRole)) {
      return key;
    }
  }
  return null;
};

/**
 * Analyze skill gaps between resume text and required role skills.
 * 
 * @param {string} resumeText - Sanitized resume text
 * @param {string} targetRole - Job role to check against
 * @returns {object} Skill gap analysis containing matched, missing, partial lists and match percentage
 */
const analyzeSkillGap = (resumeText, targetRole = '') => {
  const matchedRoleKey = matchRole(targetRole);
  const requiredSkills = matchedRoleKey ? ROLE_SKILLS_MAP[matchedRoleKey] : DEFAULT_SKILLS;
  
  const matchedSkills = [];
  const partialSkills = [];
  const missingSkills = [];

  requiredSkills.forEach(skillObj => {
    let hasExactMatch = false;

    // 1. Check for exact matches on main name or any of the aliases
    const testTerms = [skillObj.name, ...(skillObj.aliases || [])];
    for (const term of testTerms) {
      const regex = createBoundaryRegex(term);
      if (regex.test(resumeText)) {
        hasExactMatch = true;
        break;
      }
    }

    if (hasExactMatch) {
      matchedSkills.push(skillObj.name);
      return;
    }

    // 2. Check for partial matches (for multi-word skills like "REST API", check if "REST" or "API" exists as a separate word)
    const isMultiWord = skillObj.name.includes(' ') || skillObj.name.includes('&') || skillObj.name.includes('/');
    if (isMultiWord) {
      const parts = skillObj.name
        .split(/[\s&/]+/)
        .map(p => p.trim())
        .filter(p => p.length > 2); // Only match words of length > 2

      const matchedParts = [];
      parts.forEach(part => {
        const regex = createBoundaryRegex(part);
        if (regex.test(resumeText)) {
          matchedParts.push(part);
        }
      });

      // If at least one significant part matches, label as Partial Match
      if (matchedParts.length > 0) {
        partialSkills.push({
          name: skillObj.name,
          matchedParts
        });
        return;
      }
    }

    // 3. Otherwise, it is missing
    missingSkills.push(skillObj.name);
  });

  // Calculate matching percentage: Present = 1.0, Partial = 0.5, Missing = 0.0
  const presentCount = matchedSkills.length;
  const partialCount = partialSkills.length;
  const totalSkills = requiredSkills.length;

  const matchPercentage = totalSkills > 0 
    ? Math.round(((presentCount + (partialCount * 0.5)) / totalSkills) * 100)
    : 0;

  return {
    matchedSkills,
    partialSkills: partialSkills.map(p => p.name), // Simplify to string list for response consistency
    missingSkills,
    matchPercentage
  };
};

module.exports = {
  analyzeSkillGap,
  matchRole
};
