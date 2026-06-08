const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Generate a professional summary using Gemini based on experience and skills.
 */
const generateSummary = async (personalInfo = {}, experience = [], skills = []) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const skillsString = skills.join(', ');
  const rolesString = experience.map(exp => `${exp.role} at ${exp.company}`).join(', ');

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    return `Results-driven Professional with experience as ${rolesString || 'Developer'}. Adept in leveraging skills in ${skillsString || 'Software Engineering'} to optimize full stack application performance and collaborate in agile development lifecycles. Proven record of delivering technical solutions and aligning workflows to industry standards.`;
  }

  const prompt = `You are a professional resume writer. Write a concise, high-impact 3-sentence professional summary for a resume.
Candidate details:
- Roles: ${rolesString}
- Core Skills: ${skillsString}
- Personal Info: Name is ${personalInfo.name || 'Candidate'}

Do NOT include any markdown formatting, wrappers, or introductory phrases. Return only the summary text.`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Gemini Summary Generator Error:', error.message);
    return `Professional with experience as ${rolesString || 'Developer'}. Skilled in ${skillsString || 'Software Engineering'}. Focused on building high-quality, scalable solutions and contributing to collaborative engineering teams.`;
  }
};

/**
 * Generate experience bullet points using strong action verbs.
 */
const generateBulletPoints = async (role, company, descriptionSnippet) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    return [
      `Spearheaded development of core features at ${company} for the ${role} position, increasing system reliability.`,
      `Engineered RESTful APIs and database queries to optimize response latency and ensure application stability.`,
      `Collaborated with cross-functional agile teams to coordinate deployment timelines and clean code integrations.`
    ];
  }

  const prompt = `You are a professional resume writer. Rewrite the following experience description snippet for the role of "${role}" at "${company}" into 3 high-impact, professional resume bullet points.
Each bullet point MUST start with a strong action verb (e.g. Spearheaded, Engineered, Optimized, Collaborated) and highlight quantifiable impact if possible.

Snippet: "${descriptionSnippet}"

Return the results as a STRICT JSON string array. Do not include markdown code block styling.
Expected Format: ["Bullet 1", "Bullet 2", "Bullet 3"]`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    
    // Clean JSON wrappers
    let cleanText = text;
    if (cleanText.startsWith('```json')) cleanText = cleanText.substring(7);
    else if (cleanText.startsWith('```')) cleanText = cleanText.substring(3);
    if (cleanText.endsWith('```')) cleanText = cleanText.substring(0, cleanText.length - 3);

    const bullets = JSON.parse(cleanText.trim());
    if (Array.isArray(bullets)) return bullets.slice(0, 3);
    throw new Error('Not an array');
  } catch (error) {
    console.error('Gemini Bullet Generator Error:', error.message);
    return [
      `Developed and integrated software solutions as a ${role} at ${company}.`,
      `Worked closely with engineering leads to debug codebases and maintain release cycles.`,
      `Implemented best practices to refactor technical debt and resolve customer queries.`
    ];
  }
};

/**
 * Generate a quantifiable achievement statement.
 */
const generateAchievement = async (achievementSnippet) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    return `Optimized application runtime parameters, achieving a 25% reduction in latency and saving approximately 10 hours of weekly developer maintenance overhead.`;
  }

  const prompt = `You are a professional career coach. Rewrite this raw achievement snippet into a high-impact resume achievement bullet.
You MUST add realistic quantifiable metrics (e.g. percentages, hours saved, dollar values) to prove business impact.

Snippet: "${achievementSnippet}"

Return only the single rewritten statement. Do not include introductory text or quotes.`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Gemini Achievement Generator Error:', error.message);
    return `Delivered high-performance technical updates that reduced runtime errors by 15% and accelerated deployment workflows.`;
  }
};

module.exports = {
  generateSummary,
  generateBulletPoints,
  generateAchievement
};
