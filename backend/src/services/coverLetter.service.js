const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Generate a personalized 3-paragraph cover letter using Gemini.
 * 
 * @param {string} resumeText - Candidate's resume text
 * @param {string} jdText - Job description text
 * @param {string} companyName - Target company name
 * @param {string} candidateName - Candidate name
 * @returns {Promise<string>} Cover letter content
 */
const generateCoverLetterText = async (resumeText, jdText, companyName, candidateName) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY not set. Generating Cover Letter in Mock Mode.');
    return generateMockCoverLetter(companyName, candidateName);
  }

  const prompt = `You are a professional hiring consultant. Write a tailored, high-impact cover letter for the candidate applying to "${companyName}".
You MUST write exactly a 3-paragraph letter:
- Paragraph 1: Strong, enthusiastic introduction mentioning the target company and role.
- Paragraph 2: Core section connecting the candidate's skills and experience to the job requirements listed in the JD.
- Paragraph 3: Actionable closing statement expressing enthusiasm, requesting an interview, and offering next steps.

Do NOT include subject lines, header dates, recipient addresses, or markdown formatting outside standard spacing. Start directly with "Dear Hiring Team," and end with "Sincerely, [Candidate Name]".

Inputs:
- Candidate Name: ${candidateName}
- Target Company: ${companyName}
- Candidate Resume:
"""
${resumeText}
"""
- Job Description:
"""
${jdText}
"""`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 800
      }
    });

    const letter = result.response.text().trim();
    return letter.replace('[Candidate Name]', candidateName);
  } catch (error) {
    console.error('Gemini Cover Letter Error:', error.message);
    return generateMockCoverLetter(companyName, candidateName);
  }
};

const generateMockCoverLetter = (companyName, candidateName) => {
  return `Dear Hiring Manager,

I am writing to express my strong interest in the open Developer position at ${companyName}. With a solid foundation in software engineering, a dedication to clean coding standards, and a passion for building robust full stack solutions, I am excited about the opportunity to contribute directly to your team's upcoming deliverables.

Throughout my career, I have focused on engineering scalable frontend components and optimized backend APIs. My technical experience aligns closely with the requirements for this role. I have a proven record of collaborating in fast-paced agile environments to debug, test, and deploy applications that deliver clear business outcomes and enhance user engagement.

I am highly enthusiastic about the mission of ${companyName} and would welcome the chance to discuss how my technical skills and professional drive can support your team's objectives. Thank you for your time and consideration, and I look forward to the possibility of meeting for an interview.

Sincerely,
${candidateName}`;
};

module.exports = {
  generateCoverLetterText
};
