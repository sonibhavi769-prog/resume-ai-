/**
 * Reusable ATS Scoring Service
 */

// Common action verbs for resumes
const ACTION_VERBS = [
  'led', 'managed', 'developed', 'designed', 'implemented', 'created', 'built',
  'accelerated', 'analyzed', 'engineered', 'optimized', 'spearheaded', 'executed',
  'collaborated', 'delivered', 'formulated', 'established', 'increased', 'reduced',
  'saved', 'supervised', 'directed', 'coordinated', 'initiated', 'improved', 'resolved'
];

// Common industry keywords grouped by domain
const ROLE_KEYWORDS = {
  software: [
    'software', 'developer', 'engineer', 'code', 'frontend', 'backend', 'fullstack',
    'git', 'github', 'ci/cd', 'agile', 'scrum', 'database', 'sql', 'nosql', 'api',
    'cloud', 'aws', 'docker', 'kubernetes', 'testing', 'debugging', 'architecture',
    'optimization', 'scalability', 'javascript', 'python', 'java', 'react', 'node'
  ],
  management: [
    'management', 'leader', 'strategy', 'roadmap', 'agile', 'scrum', 'budget',
    'stakeholder', 'cross-functional', 'product', 'project', 'kpi', 'metrics',
    'operations', 'collaborate', 'deliverable', 'planning', 'execution', 'lifecycle'
  ],
  design: [
    'design', 'ui', 'ux', 'figma', 'wireframe', 'prototype', 'user research',
    'usability', 'mockup', 'adobe', 'creative', 'branding', 'typography',
    'portfolio', 'interaction', 'visual', 'sketch', 'user flow', 'personas'
  ],
  marketing: [
    'marketing', 'seo', 'sem', 'campaign', 'analytics', 'growth', 'social media',
    'content', 'brand', 'strategy', 'ctr', 'roi', 'conversion', 'audience',
    'digital', 'email', 'ads', 'google analytics', 'crm', 'optimization'
  ],
  finance: [
    'finance', 'budget', 'audit', 'accounting', 'tax', 'forecast', 'model',
    'analysis', 'excel', 'ledger', 'portfolio', 'compliance', 'revenue',
    'risk', 'equity', 'valuation', 'report', 'investment', 'transaction'
  ]
};

// General skills list for fallback matching
const GENERAL_SKILLS = [
  'javascript', 'python', 'java', 'c++', 'html', 'css', 'react', 'node', 'express',
  'mongodb', 'sql', 'mysql', 'postgresql', 'git', 'docker', 'aws', 'gcp', 'azure',
  'project management', 'agile', 'scrum', 'communication', 'leadership', 'problem solving',
  'analytics', 'data analysis', 'excel', 'marketing', 'seo', 'sales', 'design', 'figma',
  'ui/ux', 'writing', 'customer service', 'negotiation', 'teamwork', 'critical thinking'
];

/**
 * Calculate ATS Score and breakdown based on resume text and target role.
 * @param {string} text - Cleaned resume text
 * @param {string} targetRole - Target job title/role
 * @returns {object} Score and detailed breakdown
 */
const calculateAtsScore = (text, targetRole = '') => {
  const normalizedText = text.toLowerCase();
  const normalizedRole = targetRole.toLowerCase();

  // 1. Structure Score (20% weight)
  const structureScore = evaluateStructure(normalizedText);

  // 2. Skill Coverage Score (30% weight)
  const skillsScore = evaluateSkills(normalizedText, normalizedRole);

  // 3. Industry Keywords Score (25% weight)
  const keywordsScore = evaluateKeywords(normalizedText, normalizedRole);

  // 4. Experience Quality Score (15% weight)
  const experienceScore = evaluateExperience(normalizedText);

  // 5. Action Verbs / Writing Quality Score (10% weight)
  const writingScore = evaluateWritingQuality(normalizedText);

  // Calculate weighted total score
  const finalScore = Math.round(
    (structureScore * 0.20) +
    (skillsScore * 0.30) +
    (keywordsScore * 0.25) +
    (experienceScore * 0.15) +
    (writingScore * 0.10)
  );

  return {
    score: Math.min(100, Math.max(0, finalScore)),
    breakdown: {
      structure: structureScore,
      skills: skillsScore,
      keywords: keywordsScore,
      experience: experienceScore,
      writing: writingScore
    }
  };
};

/**
 * Evaluates Resume Structure (Headers presence)
 */
const evaluateStructure = (text) => {
  const sections = {
    contact: /(contact|email|phone|linkedin|github|address|info)/i,
    experience: /(experience|work history|employment|professional history|career history)/i,
    education: /(education|academic|university|college|degree)/i,
    skills: /(skills|technical skills|core competencies|expertise|technologies)/i,
    summary: /(summary|profile|professional summary|objective|about me)/i,
    projects: /(projects|key projects|academic projects|portfolio|certifications|awards)/i
  };

  let foundCount = 0;
  Object.keys(sections).forEach(key => {
    if (sections[key].test(text)) {
      foundCount++;
    }
  });

  // 6 sections checked: 6 = 100, 5 = 85, 4 = 70, 3 = 55, 2 = 40, 1 = 20, 0 = 10
  const scoresMap = { 6: 100, 5: 85, 4: 70, 3: 55, 2: 40, 1: 20, 0: 10 };
  return scoresMap[foundCount] || 10;
};

/**
 * Helper to escape special regex characters.
 */
const escapeRegex = (str) => {
  return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
};

/**
 * Creates a boundary-safe RegExp for skills/keywords that might contain special characters.
 */
const createBoundaryRegex = (term, flags = 'i') => {
  const escaped = escapeRegex(term);
  const startBoundary = /^\w/.test(term) ? '\\b' : '';
  const endBoundary = /\w$/.test(term) ? '\\b' : '';
  return new RegExp(startBoundary + escaped + endBoundary, flags);
};

/**
 * Evaluates Skill Coverage based on target role
 */
const evaluateSkills = (text, targetRole) => {
  // Identify role category
  let category = 'software'; // Default fallback
  if (targetRole.includes('manager') || targetRole.includes('management') || targetRole.includes('lead')) {
    category = 'management';
  } else if (targetRole.includes('design') || targetRole.includes('ux') || targetRole.includes('ui') || targetRole.includes('graphic')) {
    category = 'design';
  } else if (targetRole.includes('market') || targetRole.includes('sales') || targetRole.includes('seo')) {
    category = 'marketing';
  } else if (targetRole.includes('finance') || targetRole.includes('analyst') || targetRole.includes('account')) {
    category = 'finance';
  }

  // Get skills list for this category + some general ones
  const roleSkills = ROLE_KEYWORDS[category] || [];
  const testSkills = [...new Set([...roleSkills, ...GENERAL_SKILLS])];

  let matchedSkillsCount = 0;
  testSkills.forEach(skill => {
    // Word boundary-safe match for skills
    const regex = createBoundaryRegex(skill, 'i');
    if (regex.test(text)) {
      matchedSkillsCount++;
    }
  });

  // Calculate score based on matched skills count
  // 8 or more skills = 100, 6-7 = 90, 4-5 = 75, 2-3 = 55, 1 = 35, 0 = 15
  if (matchedSkillsCount >= 8) return 100;
  if (matchedSkillsCount >= 6) return 90;
  if (matchedSkillsCount >= 4) return 75;
  if (matchedSkillsCount >= 2) return 55;
  if (matchedSkillsCount >= 1) return 35;
  return 15;
};

/**
 * Evaluates Industry Keywords matching target role
 */
const evaluateKeywords = (text, targetRole) => {
  let matchedKeywords = 0;
  
  // Custom keywords list matching target role terms
  const roleTerms = targetRole.split(/\s+/).filter(word => word.length > 3);
  
  // Count role word occurrences
  roleTerms.forEach(term => {
    const regex = createBoundaryRegex(term, 'gi');
    const matches = text.match(regex);
    if (matches) {
      matchedKeywords += matches.length;
    }
  });

  // General industry terms match
  const generalIndustryTerms = ['performance', 'deliver', 'client', 'team', 'results', 'data', 'implement', 'systems', 'collaboration', 'support'];
  generalIndustryTerms.forEach(term => {
    const regex = createBoundaryRegex(term, 'i');
    if (regex.test(text)) {
      matchedKeywords++;
    }
  });

  if (matchedKeywords >= 10) return 100;
  if (matchedKeywords >= 7) return 85;
  if (matchedKeywords >= 4) return 70;
  if (matchedKeywords >= 2) return 50;
  return 30;
};

/**
 * Evaluates Experience Quality (Dates, Bullet points, Quantitative metrics)
 */
const evaluateExperience = (text) => {
  let score = 50; // Base score

  // 1. Detect Year / Date ranges (e.g. 2018-2022, 2021 - Present, Jan 2020)
  const dateRegex = /\b(19|20)\d{2}\b/g;
  const matchesDate = text.match(dateRegex);
  if (matchesDate && matchesDate.length >= 2) {
    score += 20; // Good work history markers
  }

  // 2. Detect Metrics / Quantifiable achievements (percentages, dollar amounts, large numbers)
  const metricsRegex = /(\b\d+%\b|\$\d+|\b\d+\s*(million|billion|k|user|client|employee|dollar)\b)/gi;
  const matchesMetrics = text.match(metricsRegex);
  if (matchesMetrics && matchesMetrics.length >= 2) {
    score += 20; // Evidence of impact
  }

  // 3. Experience section markers (specific keywords check)
  if (/(responsibilities|achievements|accomplished|impact|delivered)/i.test(text)) {
    score += 10;
  }

  return Math.min(100, score);
};

/**
 * Evaluates Action Verbs & general Writing Quality (avoids personal pronouns)
 */
const evaluateWritingQuality = (text) => {
  let score = 60; // Base score

  // Count action verbs
  let actionVerbCount = 0;
  ACTION_VERBS.forEach(verb => {
    const regex = new RegExp(`\\b${verb}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      actionVerbCount += matches.length;
    }
  });

  if (actionVerbCount >= 8) {
    score += 25;
  } else if (actionVerbCount >= 4) {
    score += 15;
  } else if (actionVerbCount >= 1) {
    score += 5;
  }

  // Check for forbidden personal pronouns (I, me, my, we, our in professional bullet points)
  const pronounRegex = /\b(i|me|my|we|our)\b/gi;
  const matchesPronouns = text.match(pronounRegex);
  if (matchesPronouns && matchesPronouns.length > 3) {
    score -= 15; // Deduct for unprofessional phrasing
  } else if (!matchesPronouns || matchesPronouns.length === 0) {
    score += 15; // Bonus for writing in 3rd person/action-oriented
  }

  return Math.min(100, Math.max(0, score));
};

module.exports = {
  calculateAtsScore
};
