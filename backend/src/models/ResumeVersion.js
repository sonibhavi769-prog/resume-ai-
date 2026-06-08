const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String },
  current: { type: Boolean, default: false },
  description: { type: [String], default: [] }
});

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: { type: String },
  startDate: { type: String, required: true },
  endDate: { type: String },
  grade: { type: String }
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  role: { type: String },
  description: { type: [String], default: [] },
  url: { type: String },
  technologies: { type: [String], default: [] }
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  issueDate: { type: String },
  url: { type: String }
});

const resumeVersionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    default: 'My Resume Draft'
  },
  personalInfo: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' }
  },
  summary: { type: String, default: '' },
  experience: [experienceSchema],
  education: [educationSchema],
  skills: { type: [String], default: [] },
  projects: [projectSchema],
  certifications: [certificationSchema],
  atsScore: { type: Number, default: 0 },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index to optimize list requests by user (newest first)
resumeVersionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ResumeVersion', resumeVersionSchema);
