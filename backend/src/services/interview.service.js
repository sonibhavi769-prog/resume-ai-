const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Generate 10-15 interview prep questions using Gemini.
 * At least 5 technical and 5 behavioral questions.
 * 
 * @param {string} resumeText - Candidate's resume text
 * @param {string} targetRole - Job role
 * @param {string} jdText - Job description (optional)
 * @returns {Promise<object>} Interview questions output matching the schema
 */
const generateInterviewQuestions = async (resumeText, targetRole, jdText = '') => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY not set. Generating interview questions in Mock Mode.');
    return generateMockQuestions(targetRole);
  }

  const prompt = `You are a technical interviewer and career coach.
Generate 10-15 interview preparation questions based on the candidate's resume and target role: "${targetRole}".

You MUST return a STRICT JSON object containing exactly the categories listed below. Do not wrap in markdown or include preambles.

Requirements:
- At least 5 Technical questions.
- At least 5 Behavioral questions.
- At least 2 Resume-based questions.
- Each question item MUST contain fields: "question" (string), "difficulty" (string: Easy, Medium, or Hard), "answerFramework" (string: hint/STAR model guideline), and "keyConcepts" (array of strings).

Expected JSON Schema:
{
  "technicalQuestions": [
    { "question": "...", "difficulty": "Medium", "answerFramework": "...", "keyConcepts": ["Concept A"] }
  ],
  "behavioralQuestions": [
    { "question": "...", "difficulty": "Easy", "answerFramework": "...", "keyConcepts": ["Concept B"] }
  ],
  "resumeQuestions": [
    { "question": "...", "difficulty": "Hard", "answerFramework": "...", "keyConcepts": ["Concept C"] }
  ]
}

Candidate Resume:
"""
${resumeText}
"""

Job Description Context:
"""
${jdText}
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

    // Validation checks
    if (!Array.isArray(data.technicalQuestions)) data.technicalQuestions = [];
    if (!Array.isArray(data.behavioralQuestions)) data.behavioralQuestions = [];
    if (!Array.isArray(data.resumeQuestions)) data.resumeQuestions = [];

    // Enforce limits (min 5 tech, 5 behavioral)
    ensureMinimumQuestionsCount(data, targetRole);

    return data;
  } catch (error) {
    console.error('Gemini Interview Generator Error:', error.message);
    return generateMockQuestions(targetRole);
  }
};

const ensureMinimumQuestionsCount = (data, targetRole) => {
  const mockData = generateMockQuestions(targetRole);
  
  while (data.technicalQuestions.length < 5) {
    data.technicalQuestions.push(mockData.technicalQuestions[data.technicalQuestions.length] || mockData.technicalQuestions[0]);
  }
  
  while (data.behavioralQuestions.length < 5) {
    data.behavioralQuestions.push(mockData.behavioralQuestions[data.behavioralQuestions.length] || mockData.behavioralQuestions[0]);
  }
};

const generateMockQuestions = (targetRole) => {
  return {
    technicalQuestions: [
      {
        question: `Explain how you would handle performance optimizations in a modern app built for ${targetRole}.`,
        difficulty: 'Medium',
        answerFramework: 'Talk about bundle sizing, resource prefetching, lazy-loading routes, Caching layers, and DB queries indexes.',
        keyConcepts: ['Performance tuning', 'Latency optimization', 'Caching']
      },
      {
        question: 'What is the difference between REST APIs and GraphQL, and how do you choose between them?',
        difficulty: 'Medium',
        answerFramework: 'Compare data over-fetching, schema enforcement, payload sizes, and caching. Explain that REST is standard but GraphQL is great for complex dashboards.',
        keyConcepts: ['REST', 'GraphQL', 'Data Fetching']
      },
      {
        question: 'How do database indexes improve query speeds, and when should you avoid creating them?',
        difficulty: 'Hard',
        answerFramework: 'Explain B-Trees, search complexities (O(1) vs O(log n)), and index write penalties. Mention that write-heavy columns should avoid excessive indexes.',
        keyConcepts: ['Indexing', 'MongoDB', 'SQL', 'Write Penalty']
      },
      {
        question: 'Explain the concept of containerization and how tools like Docker help in deployment.',
        difficulty: 'Easy',
        answerFramework: 'Define virtualized OS environments vs standard Virtual Machines. Detail reproducibility, environment alignment, and lightweight footprints.',
        keyConcepts: ['Docker', 'Containers', 'Reproducibility']
      },
      {
        question: 'What are JWTs, and how do you secure session authentication and prevent CSRF/XSS attacks?',
        difficulty: 'Hard',
        answerFramework: 'Define header-payload-signature structures. Highlight HTTPOnly cookies, token expirations, CORS limits, and token rotations.',
        keyConcepts: ['JWT Security', 'XSS Mitigation', 'Token Rotation']
      }
    ],
    behavioralQuestions: [
      {
        question: 'Tell me about a time you encountered a merge collision or architectural disagreement in a team project.',
        difficulty: 'Medium',
        answerFramework: 'Use the STAR model. Describe the technical conflict, explain your objective communications, and focus on the resolved compromise and team bonding.',
        keyConcepts: ['Conflict Resolution', 'Communication', 'Teamwork']
      },
      {
        question: 'Describe a situation where a major bug or service crash occurred in production. How did you react?',
        difficulty: 'Hard',
        answerFramework: 'Explain your emergency triage: rollback strategies, log debugging checks, hotfixes release, and final root-cause analysis post-mortems.',
        keyConcepts: ['Triage', 'Responsibility', 'Incident response']
      },
      {
        question: 'How do you prioritize deliverables when managing multiple project tasks with competing deadlines?',
        difficulty: 'Easy',
        answerFramework: 'Detail prioritization techniques (Eisenhower matrix), clear scoping discussions, and transparent scheduling check-ins with team leads.',
        keyConcepts: ['Time Management', 'Scoping', 'Transparency']
      },
      {
        question: 'Describe a time when you had to learn a completely new technical library or workflow quickly to deliver a feature.',
        difficulty: 'Easy',
        answerFramework: 'Outline your learning path: documentation guides, small sandbox scripts, team peer mentoring, and final production implementation.',
        keyConcepts: ['Rapid Learning', 'Self-reliance', 'Sandbox testing']
      },
      {
        question: 'How do you handle receiving critical constructive feedback on your code reviews?',
        difficulty: 'Medium',
        answerFramework: 'Explain that you welcome code review comments as a path to learning. Focus on objective design patterns, clean code compliance, and refactoring.',
        keyConcepts: ['Adaptability', 'Professionalism', 'Code Review']
      }
    ],
    resumeQuestions: [
      {
        question: 'In your resume, you mention optimizing system configurations. What specific tools and metrics did you track?',
        difficulty: 'Hard',
        answerFramework: 'Prepare a specific story referencing the projects listed on your resume. Mention quantitative results (e.g. % faster, resources saved).',
        keyConcepts: ['Impact mapping', 'Resume verification']
      },
      {
        question: 'You have experience working with database designs. Tell me about the Mongoose/SQL schemas you structured.',
        difficulty: 'Medium',
        answerFramework: 'Explain your collection relations, indexing strategies, and model schemas (such as the ResumeAnalysis schema).',
        keyConcepts: ['Database architecture', 'Schema design']
      }
    ]
  };
};

module.exports = {
  generateInterviewQuestions
};
