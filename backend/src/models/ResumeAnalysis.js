const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true // Single index
  },
  targetRole: {
    type: String,
    required: [true, 'Please add a target role'],
    trim: true,
    index: true // Single index
  },
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  breakdown: {
    structure: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    writing: { type: Number, default: 0 }
  },
  strengths: {
    type: [String],
    default: []
  },
  weaknesses: {
    type: [String],
    default: []
  },
  recommendations: {
    type: [String],
    default: []
  },
  missingSkills: {
    type: [String],
    default: []
  },
  keywords: {
    type: [String],
    default: []
  },
  keywordSuggestions: {
    type: [String],
    default: []
  },
  skillsAnalysis: {
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    partialSkills: { type: [String], default: [] },
    matchPercentage: { type: Number, default: 0 }
  },
  extractedText: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // Single index
  }
});

// Compound Index to optimize history list queries (newest first for each user)
resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
