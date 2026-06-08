const mongoose = require('mongoose');

const generatedCoverLetterSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  candidateName: {
    type: String,
    required: true,
    trim: true
  },
  jdText: {
    type: String,
    required: true
  },
  letterContent: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index to optimize listing user cover letters (newest first)
generatedCoverLetterSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('GeneratedCoverLetter', generatedCoverLetterSchema);
