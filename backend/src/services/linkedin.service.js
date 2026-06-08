const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Compare LinkedIn profile content against resume text to check consistency.
 * 
 * @param {string} resumeText - Candidate's resume text
 * @param {string} linkedinContent - Raw LinkedIn profile text
 * @param {string} linkedinUrl - LinkedIn profile link
 * @returns {Promise<object>} LinkedIn analysis output
 */
const analyzeLinkedInProfile = async (resumeText, linkedinContent, linkedinUrl = '') => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY not set. Running LinkedIn analysis in Mock Mode.');
    return generateMockLinkedInAnalysis(resumeText, linkedinContent);
  }

  const prompt = `You are a professional branding expert and career recruiter.
Compare the candidate's resume text against their LinkedIn profile content. Detect branding gaps, consistency in job titles/dates, and missing skills.

You MUST return a STRICT JSON object containing exactly the fields listed below. Do not wrap in markdown or include preambles.

Expected JSON Schema:
{
  "linkedinScore": 85,
  "consistencyScore": 75,
  "recommendations": [
    "At least 5 recommendations for optimization..."
  ]
}

Candidate Resume:
"""
${resumeText}
"""

Candidate LinkedIn Profile Content:
"""
${linkedinContent}
"""

STRICT JSON Output:`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = result.response.text();
    const data = JSON.parse(responseText.trim());

    // Basic verification checks
    if (typeof data.linkedinScore !== 'number') data.linkedinScore = 80;
    if (typeof data.consistencyScore !== 'number') data.consistencyScore = 80;
    if (!Array.isArray(data.recommendations)) data.recommendations = [];

    // Enforce minimum 5 recommendations
    ensureMinimumRecommendations(data.recommendations);

    return data;
  } catch (error) {
    console.error('Gemini LinkedIn Analysis Error:', error.message);
    return generateMockLinkedInAnalysis(resumeText, linkedinContent);
  }
};

const ensureMinimumRecommendations = (recsList) => {
  const defaultRecs = [
    'Update your LinkedIn headline to target your exact career track, matching your resume summary.',
    'Align job title descriptions to avoid discrepancy flags in background audits.',
    'Add missing technical skills in the LinkedIn skills section to increase search relevance.',
    'Include direct links to projects or portfolios to match the resume projects section.',
    'Expand your LinkedIn "About" section to tell a cohesive story matching your resume objective.'
  ];
  
  let fillIdx = 0;
  while (recsList.length < 5 && fillIdx < defaultRecs.length) {
    const candidate = defaultRecs[fillIdx];
    if (!recsList.includes(candidate)) {
      recsList.push(candidate);
    }
    fillIdx++;
  }
};

const generateMockLinkedInAnalysis = (resumeText, linkedinContent) => {
  const cleanResume = resumeText.toLowerCase();
  const cleanLinkedin = linkedinContent.toLowerCase();

  // Find job titles to check consistency
  let consistencyScore = 90;
  const discrepancies = [];

  // Simple string-match heuristics to mock checks
  const keywords = ['engineer', 'developer', 'manager', 'lead', 'intern', 'analyst'];
  keywords.forEach(kw => {
    const inResume = cleanResume.includes(kw);
    const inLinkedin = cleanLinkedin.includes(kw);
    if (inResume !== inLinkedin) {
      consistencyScore -= 10;
      discrepancies.push(`Discrepancy: Mention of "${kw.toUpperCase()}" roles/skills is inconsistent between resume and LinkedIn.`);
    }
  });

  const recommendations = [
    ...discrepancies,
    'Optimize your LinkedIn headline to emphasize your primary tech stack (e.g. React, Node.js).',
    'Flesh out the descriptions of past jobs on LinkedIn. Currently, your resume has much more detail.',
    'Synchronize your employment dates and job titles to ensure a clean background vetting checks.',
    'Enable the "Open to Work" setting with targets matching your resume\'s target role.',
    'Populate your LinkedIn Projects section with links to the projects listed in your resume.'
  ];

  ensureMinimumRecommendations(recommendations);

  return {
    linkedinScore: Math.min(95, Math.max(50, 95 - recommendations.length * 3)),
    consistencyScore: Math.max(50, consistencyScore),
    recommendations: recommendations.slice(0, 7)
  };
};

module.exports = {
  analyzeLinkedInProfile
};
