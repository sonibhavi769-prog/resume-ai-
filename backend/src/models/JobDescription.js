const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  targetRole: {
    type: String,
    required: [true, 'Please add a target role name'],
    trim: true
  },
  jdText: {
    type: String,
    required: [true, 'Please add a job description text'],
  },
  comparisonResult: {
    matchScore: { type: Number, required: true },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] }
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index to optimize list requests by user (newest first)
jobDescriptionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
