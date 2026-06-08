const { GoogleGenAI, GoogleGenAIFetchError, GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Perform AI resume analysis using Gemini API.
 * Includes retry logic, JSON cleaning, schema validation, and mock fallback mode.
 * 
 * @param {string} resumeText - Extracted text from PDF
 * @param {string} targetRole - Target job title
 * @param {number} retries - Number of retries on failure (default: 3)
 * @returns {Promise<object>} Strict JSON analysis response
 */
const analyzeResume = async (resumeText, targetRole, retries = 3) => {
  const apiKey = process.env.GEMINI_API_KEY;

  // If no API key is provided, run in Mock Mode for developer usability
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY not set. Running resume analysis in Mock Mode.');
    return generateMockAnalysis(resumeText, targetRole);
  }

  const prompt = `You are an expert ATS (Applicant Tracking System) parser and professional career coach.
Analyze the following resume text against the target role: "${targetRole}".

Evaluate the resume in detail. You MUST return a STRICT JSON object containing exactly the fields listed below. Do not include any markdown styling, preambles, or explanations outside the JSON.

Expected JSON Schema:
{
  "atsScore": 75,
  "strengths": [
    "Highlight specific strengths..."
  ],
  "weaknesses": [
    "Highlight specific weaknesses..."
  ],
  "recommendations": [
    "Actionable recommendations to improve the resume..."
  ],
  "missingSkills": [
    "Skills or tools required for the target role that are missing..."
  ],
  "keywords": [
    "Important industry keywords or buzzwords to add..."
  ]
}

Resume Text:
"""
${resumeText}
"""

STRICT JSON Output:`;

  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Initialize Google Generative AI SDK
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json' // Instruct model to return JSON directly
        }
      });

      const responseText = result.response.text();
      const cleanedData = cleanAndParseJson(responseText);

      // Validate the schema fields
      validateSchema(cleanedData);

      return cleanedData;
    } catch (error) {
      lastError = error;
      console.warn(`Gemini analysis attempt ${attempt} failed: ${error.message}`);
      if (attempt < retries) {
        // Wait briefly before retrying
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  console.error('All Gemini analysis attempts failed. Falling back to mock generator.');
  throw new Error(`AI Analysis failed after ${retries} attempts: ${lastError.message}`);
};

/**
 * Cleans markdown formatting blocks (e.g. ```json ... ```) from Gemini's response.
 * @param {string} rawText - Raw string from Gemini API
 * @returns {object} Parsed JSON object
 */
const cleanAndParseJson = (rawText) => {
  let cleanText = rawText.trim();
  
  // Strip ```json and ``` code blocks if they are returned despite prompt instructions
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith('```')) {
    cleanText = cleanText.substring(3);
  }
  
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  
  cleanText = cleanText.trim();
  
  return JSON.parse(cleanText);
};

/**
 * Validates the fields and types in the parsed JSON data to ensure integrity.
 * @param {object} data - Parsed object
 */
const validateSchema = (data) => {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Response is not a valid JSON object');
  }

  const requiredFields = ['atsScore', 'strengths', 'weaknesses', 'recommendations', 'missingSkills', 'keywords'];
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (typeof data.atsScore !== 'number') {
    // Attempt parsing if it's a string
    const parsedScore = parseInt(data.atsScore, 10);
    if (isNaN(parsedScore)) {
      throw new Error('atsScore must be a number');
    }
    data.atsScore = parsedScore;
  }

  // Ensure all other fields are arrays of strings
  const arrayFields = ['strengths', 'weaknesses', 'recommendations', 'missingSkills', 'keywords'];
  for (const field of arrayFields) {
    if (!Array.isArray(data[field])) {
      throw new Error(`${field} must be an array`);
    }
    // Filter and sanitize items
    data[field] = data[field].map(item => String(item).trim()).filter(item => item.length > 0);
  }
};

/**
 * Helper to generate high-quality simulated resume reviews when Gemini API key is missing.
 */
const generateMockAnalysis = (resumeText, targetRole) => {
  const normalizedText = resumeText.toLowerCase();
  const normalizedRole = targetRole.toLowerCase();

  // Basic keyword presence checks to tailor mock responses slightly
  const hasGit = normalizedText.includes('git') || normalizedText.includes('github');
  const hasAgile = normalizedText.includes('agile') || normalizedText.includes('scrum');
  const hasTesting = normalizedText.includes('test') || normalizedText.includes('jest') || normalizedText.includes('cypress');

  // Common skills by target role category
  let missing = [];
  let keywords = [];

  if (normalizedRole.includes('engineer') || normalizedRole.includes('developer') || normalizedRole.includes('software')) {
    missing = ['Docker & Containers', 'CI/CD Pipelines (GitHub Actions/Jenkins)', 'AWS Cloud Services', 'System Architecture Design', 'Unit Testing (Jest/Mocha)'];
    keywords = ['RESTful APIs', 'Microservices', 'Database Optimization', 'Kubernetes', 'Clean Code', 'TypeScript'];
  } else if (normalizedRole.includes('product') || normalizedRole.includes('manager') || normalizedRole.includes('lead')) {
    missing = ['Product Lifecycle Management (PLM)', 'KPI Tracking & Metrics Definition', 'Stakeholder Management', 'A/B Testing & Data Analysis'];
    keywords = ['Roadmap Planning', 'Agile Methodology', 'User Personas', 'Market Research', 'Jira/Confluence'];
  } else {
    missing = ['Industry Standards & Compliance', 'Project Lifecycle Coordination', 'Data-Driven Decision Making', 'Advanced Analytics Tools'];
    keywords = ['Cross-functional Collaboration', 'Stakeholder Communications', 'Strategic Planning', 'Process Optimization'];
  }

  // Filter missing skills if they are already in the resume text
  missing = missing.filter(skill => !normalizedText.includes(skill.toLowerCase().split(' ')[0]));
  keywords = keywords.filter(keyword => !normalizedText.includes(keyword.toLowerCase().split(' ')[0]));

  if (missing.length === 0) missing = ['Advanced Domain Architecture', 'Continuous Deployment Integration'];
  if (keywords.length === 0) keywords = ['Scalability Planning', 'Process Automation'];

  return {
    atsScore: 78,
    strengths: [
      'Strong presentation of educational qualifications and foundational credentials.',
      'Clear, sequential work history with detailed responsibility descriptions.',
      hasGit ? 'Good mention of modern version control toolings (Git/GitHub).' : 'Solid logical structure organizing various professional experiences.'
    ],
    weaknesses: [
      'Lacks quantifiable metrics (e.g. %, $ saved, number of team members managed) to prove direct business impact.',
      'Resume utilizes generic descriptions rather than strong, action-oriented industry verbs.',
      !hasAgile ? 'Missing mentions of industry-standard agile workflow practices.' : 'Resume length or density is slightly unbalanced.'
    ],
    recommendations: [
      'Add numbers and percentages to bullet points. Instead of "developed features", write "developed 15+ features improving engagement by 20%".',
      'Start each experience bullet point with strong action verbs like "Spearheaded", "Engineered", or "Optimized".',
      'Include a dedicated Projects section demonstrating practical applications of your tech stack.'
    ],
    missingSkills: missing.slice(0, 4),
    keywords: keywords.slice(0, 4)
  };
};

module.exports = {
  analyzeResume
};
