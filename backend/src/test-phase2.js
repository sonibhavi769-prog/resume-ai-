const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Import services to verify
const { analyzeSkillGap } = require('./services/skillGap.service');
const { optimizeKeywords } = require('./services/keyword.service');
const { generatePdfReport } = require('./services/pdfReport.service');

console.log("=========================================");
console.log("RUNNING PHASE 2 UNIT & INTEGRATION TESTS");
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

// ==========================================
// 1. SKILL MATCHING TESTS
// ==========================================
it('Skill Gap Analysis should match skills case-insensitively and resolve aliases', () => {
  const sampleResume = 'Strong skills in React, JS, and Git.';
  const result = analyzeSkillGap(sampleResume, 'Frontend Developer');

  // React is required and present
  // JavaScript is required (alias JS) and present
  // Git is required and present
  // TypeScript is required but missing
  
  assert.ok(result.matchedSkills.includes('React'), 'Should match React');
  assert.ok(result.matchedSkills.includes('JavaScript'), 'Should resolve JS alias to JavaScript');
  assert.ok(result.matchedSkills.includes('Git'), 'Should match Git');
  assert.ok(result.missingSkills.includes('TypeScript'), 'Should identify TypeScript as missing');
  
  assert.ok(result.matchPercentage > 0, 'Match percentage should be greater than zero');
  assert.ok(result.matchPercentage < 100, 'Match percentage should be less than 100 since TypeScript is missing');
});

it('Skill Gap Analysis should detect partial matches for multi-word skills', () => {
  // Required skill 'REST API' (aliases include: 'rest api', 'restful api', 'apis', 'rest apis')
  // If resume has 'API' but not 'REST API', it should partial match
  const sampleResume = 'Worked on building Web APIs for data query.';
  const result = analyzeSkillGap(sampleResume, 'Frontend Developer');

  assert.ok(result.partialSkills.includes('REST API'), 'Should partial match REST API');
  assert.ok(!result.matchedSkills.includes('REST API'), 'Should not exact match REST API');
});

// ==========================================
// 2. KEYWORD ENGINE TESTS
// ==========================================
it('Keyword Engine should identify present and suggest missing keywords', () => {
  const sampleResume = 'Developer experienced in React and Responsive Design.';
  const result = optimizeKeywords(sampleResume, 'Frontend Developer');

  assert.ok(result.detectedKeywords.includes('React'), 'Should detect React keyword');
  assert.ok(result.detectedKeywords.includes('Responsive Design'), 'Should detect Responsive Design keyword');
  assert.ok(result.suggestedKeywords.includes('TypeScript'), 'Should suggest TypeScript keyword');
});

it('Keyword Engine should limit recommendations between 5 and 15', () => {
  const sampleResume = 'A general resume.';
  const result = optimizeKeywords(sampleResume, 'Frontend Developer');

  const count = result.suggestedKeywords.length;
  assert.ok(count >= 5, `Suggestions count (${count}) should be >= 5`);
  assert.ok(count <= 15, `Suggestions count (${count}) should be <= 15`);
});

// ==========================================
// 3. PDF GENERATION TESTS
// ==========================================
it('PDF Service should compile and write valid PDFkit documents to writable streams', (done) => {
  const mockAnalysis = {
    targetRole: 'Senior Frontend Developer',
    atsScore: 82,
    breakdown: {
      structure: 90,
      skills: 80,
      keywords: 85,
      experience: 70,
      writing: 90
    },
    strengths: ['Great work history', 'Expert React skillsets'],
    weaknesses: ['Lacks unit tests', 'No Docker experience'],
    recommendations: ['Incorporate Jest unit tests', 'Deploy with Docker'],
    missingSkills: ['TypeScript', 'Docker', 'Testing'],
    keywordSuggestions: ['Microservices', 'CI/CD Pipelines', 'Figma'],
    createdAt: new Date()
  };

  const outputPath = path.join(__dirname, '../uploads/test-output.pdf');
  const writeStream = fs.createWriteStream(outputPath);

  writeStream.on('finish', () => {
    try {
      assert.ok(fs.existsSync(outputPath), 'PDF file should be created on disk');
      const stats = fs.statSync(outputPath);
      assert.ok(stats.size > 1000, 'PDF file size should be non-trivial');
      
      // Clean up test file
      fs.unlinkSync(outputPath);
      
      console.log('[PASS] PDF Service should compile and write valid PDFkit documents to writable streams');
      passes++;
      checkCompletion();
    } catch (err) {
      console.error('[FAIL] PDF Service failed: ' + err.message);
      failures++;
      checkCompletion();
    }
  });

  writeStream.on('error', (err) => {
    console.error('[FAIL] PDF Write stream error: ' + err.message);
    failures++;
    checkCompletion();
  });

  generatePdfReport(mockAnalysis, writeStream);
});

// Helper completion checker since PDF tests run asynchronously
const expectedTotal = 5;
let completedTests = 4; // 4 synchronous tests + 1 async PDF test

function checkCompletion() {
  completedTests++;
  if (completedTests === expectedTotal) {
    console.log("\n=========================================");
    console.log(`TESTS SUMMARY: ${passes} Passed, ${failures} Failed`);
    console.log("=========================================");
    process.exit(failures > 0 ? 1 : 0);
  }
}

// Trigger initial check for synchronous tests
(() => {
  if (completedTests === expectedTotal) {
    checkCompletion();
  }
})();
