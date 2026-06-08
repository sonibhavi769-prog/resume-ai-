const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Set environment variable to avoid crash when loading Gemini API key
process.env.GEMINI_API_KEY = 'mock_key_for_testing';

// Import services to verify
const jdMatchingService = require('./services/jdMatching.service');
const resumeBuilderService = require('./services/resumeBuilder.service');
const linkedinService = require('./services/linkedin.service');
const coverLetterService = require('./services/coverLetter.service');
const interviewService = require('./services/interview.service');
const comparisonService = require('./services/comparison.service');
const docxReportService = require('./services/docxReport.service');

console.log("=========================================");
console.log("RUNNING PHASE 3 UNIT & INTEGRATION TESTS");
console.log("=========================================");

let passes = 0;
let failures = 0;

const it = (description, fn) => {
  try {
    fn();
    console.log(`[PASS] ${description}`);
    passes++;
  } catch (error) {
    console.error(`[FAIL] ${description}`);
    console.error(error);
    failures++;
  }
};

const itAsync = async (description, fn) => {
  try {
    await fn();
    console.log(`[PASS] ${description}`);
    passes++;
  } catch (error) {
    console.error(`[FAIL] ${description}`);
    console.error(error);
    failures++;
  }
};

// Start running assertions
const runTests = async () => {
  // 1. JD Matching Service
  await itAsync('JD Matching should run and parse match statistics', async () => {
    const resumeText = 'Software Engineer with experience in React and Node.js';
    const jdText = 'Looking for a Senior React developer with skills in TypeScript, AWS and REST APIs';
    const result = await jdMatchingService.matchJobDescription(resumeText, jdText, 'Senior Software Engineer');
    
    assert.strictEqual(typeof result.matchScore, 'number', 'Match score should be a number');
    assert.ok(result.matchScore >= 0 && result.matchScore <= 100, 'Score should be between 0 and 100');
    assert.ok(Array.isArray(result.matchedKeywords), 'Matched keywords should be an array');
    assert.ok(Array.isArray(result.missingKeywords), 'Missing keywords should be an array');
    assert.ok(result.missingKeywords.length >= 10, 'Missing keywords must have at least 10 entries as per constraints');
  });

  // 2. Resume Builder Service
  await itAsync('Resume Builder Service should generate mock/AI summaries and bullet details', async () => {
    const personalInfo = { name: 'Alice Smith' };
    const experience = [{ company: 'Microsoft', role: 'Staff Engineer' }];
    const skills = ['React', 'JavaScript', 'System Design'];

    const summary = await resumeBuilderService.generateSummary(personalInfo, experience, skills);
    assert.strictEqual(typeof summary, 'string', 'Summary should return a string');
    assert.ok(summary.length > 20, 'Summary should be non-trivial');

    const bullets = await resumeBuilderService.generateBulletPoints('Staff Engineer', 'Microsoft', 'optimized query time');
    assert.ok(Array.isArray(bullets), 'Bullets should return array');
    assert.strictEqual(bullets.length, 3, 'Should generate exactly 3 bullet points');

    const achievement = await resumeBuilderService.generateAchievement('improved load speed');
    assert.strictEqual(typeof achievement, 'string', 'Achievement should return string');
    assert.ok(achievement.length > 10, 'Achievement should be non-trivial');
  });

  // 3. LinkedIn Auditor Service
  await itAsync('LinkedIn Auditor Service should calculate consistency scoring', async () => {
    const resumeText = 'Software Developer at Netflix from Jan 2023 to Present.';
    const linkedinText = 'Software Developer at Netflix since January 2023.';
    
    const result = await linkedinService.analyzeLinkedInProfile(resumeText, linkedinText, 'https://linkedin.com/in/test');
    
    assert.strictEqual(typeof result.linkedinScore, 'number');
    assert.strictEqual(typeof result.consistencyScore, 'number');
    assert.ok(Array.isArray(result.recommendations));
  });

  // 4. Cover Letter Service
  await itAsync('Cover Letter Service should generate a structured 3-paragraph tailored cover letter', async () => {
    const resumeText = 'Frontend Dev with 5 years React experience';
    const jdText = 'Looking for senior frontend React engineer at Stripe';
    
    const result = await coverLetterService.generateCoverLetterText(resumeText, jdText, 'Stripe', 'Bob Vance');
    
    assert.strictEqual(typeof result, 'string');
    assert.ok(result.length > 100, 'Cover letter text should be non-trivial');
  });

  // 5. Interview Questions Service
  await itAsync('Interview Questions Service should compile technical, behavioral, and resume questions', async () => {
    const resumeText = 'Developer with React skills';
    const jdText = 'Stripe Frontend Role';
    
    const result = await interviewService.generateInterviewQuestions(resumeText, 'Frontend Developer', jdText);
    
    assert.ok(Array.isArray(result.technicalQuestions), 'Technical questions should be an array');
    assert.ok(Array.isArray(result.behavioralQuestions), 'Behavioral questions should be an array');
    assert.ok(Array.isArray(result.resumeQuestions), 'Resume-based questions should be an array');
  });

  // 6. Resume Version Comparison Service
  it('Comparison Service should calculate ATS score improvements and diffs', () => {
    const reportA = {
      targetRole: 'Software Engineer',
      atsScore: 75,
      breakdown: { structure: 80, skills: 70, keywords: 75 },
      keywords: ['javascript', 'react', 'git'],
      createdAt: new Date('2026-06-01')
    };

    const reportB = {
      targetRole: 'Software Engineer',
      atsScore: 88,
      breakdown: { structure: 90, skills: 85, keywords: 90 },
      keywords: ['javascript', 'react', 'git', 'typescript', 'aws'],
      createdAt: new Date('2026-06-08')
    };

    const result = comparisonService.compareResumeVersions(reportA, reportB);
    
    assert.strictEqual(result.atsImprovement, 13, 'Improvement should be 13 (88 - 75)');
    assert.strictEqual(result.scores.versionA, 75);
    assert.strictEqual(result.scores.versionB, 88);
    assert.deepStrictEqual(result.keywordsDiff.added, ['typescript', 'aws']);
  });

  // 7. Word DOCX Report Service
  await itAsync('DOCX Report Service should compile programmatically valid Word files', async () => {
    const mockResumeData = {
      title: 'Alice Resume',
      personalInfo: { name: 'Alice Smith', email: 'alice@gmail.com', phone: '1234567890', location: 'NYC' },
      summary: 'Experienced Developer',
      experience: [{ company: 'Microsoft', role: 'Staff Engineer', startDate: '2020', endDate: '2024', current: false, description: ['Built web portal', 'Enhanced database queries'] }],
      education: [{ institution: 'MIT', degree: 'MS', fieldOfStudy: 'CS', startDate: '2018', endDate: '2020' }],
      skills: ['React', 'JavaScript', 'Node.js'],
      projects: [],
      certifications: []
    };

    const docBuffer = await docxReportService.generateDocxResume(mockResumeData);
    
    assert.ok(Buffer.isBuffer(docBuffer), 'Output should be a Buffer');
    assert.ok(docBuffer.length > 1000, 'Docx buffer should be non-trivial in size');
  });

  // Print Summary & Exit
  console.log("\n=========================================");
  console.log(`TESTS SUMMARY: ${passes} Passed, ${failures} Failed`);
  console.log("=========================================");
  process.exit(failures > 0 ? 1 : 0);
};

// Run the script
runTests().catch(err => {
  console.error("Test Suite Crashed:", err);
  process.exit(1);
});
