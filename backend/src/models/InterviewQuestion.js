const mongoose = require('mongoose');

const questionItemSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard']
  },
  answerFramework: {
    type: String,
    required: true
  },
  keyConcepts: {
    type: [String],
    default: []
  }
});

const interviewQuestionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  targetRole: {
    type: String,
    required: true,
    trim: true
  },
  jdText: {
    type: String,
    default: ''
  },
  technicalQuestions: [questionItemSchema],
  behavioralQuestions: [questionItemSchema],
  resumeQuestions: [questionItemSchema],
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index to optimize listing interview preps by user (newest first)
interviewQuestionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewQuestion', interviewQuestionSchema);
