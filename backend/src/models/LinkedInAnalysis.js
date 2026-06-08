const mongoose = require('mongoose');

const linkedInAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  linkedinUrl: {
    type: String,
    default: ''
  },
  rawContent: {
    type: String,
    required: true
  },
  analysisResult: {
    linkedinScore: { type: Number, required: true },
    consistencyScore: { type: Number, required: true },
    recommendations: { type: [String], default: [] }
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index to optimize listing user linkedin scans (newest first)
linkedInAnalysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('LinkedInAnalysis', linkedInAnalysisSchema);
