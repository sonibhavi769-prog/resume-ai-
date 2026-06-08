const ResumeVersion = require('../models/ResumeVersion');
const resumeBuilderService = require('../services/resumeBuilder.service');
const pdfReportService = require('../services/pdfReport.service');
const docxReportService = require('../services/docxReport.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Auto-save or update resume builder draft
 * @route   POST /api/resume/builder/save
 * @access  Private
 */
const saveResumeDraft = async (req, res, next) => {
  try {
    const { title, personalInfo, summary, experience, education, skills, projects, certifications, atsScore } = req.body;

    // We keep a single active draft version for each user in this phase
    let draft = await ResumeVersion.findOne({ userId: req.user.id });

    if (draft) {
      // Update
      draft.title = title || draft.title;
      draft.personalInfo = personalInfo || draft.personalInfo;
      draft.summary = summary !== undefined ? summary : draft.summary;
      draft.experience = experience || draft.experience;
      draft.education = education || draft.education;
      draft.skills = skills || draft.skills;
      draft.projects = projects || draft.projects;
      draft.certifications = certifications || draft.certifications;
      draft.atsScore = atsScore !== undefined ? atsScore : draft.atsScore;
      await draft.save();
    } else {
      // Create new
      draft = await ResumeVersion.create({
        userId: req.user.id,
        title: title || 'My Resume Draft',
        personalInfo,
        summary,
        experience,
        education,
        skills,
        projects,
        certifications,
        atsScore: atsScore || 0
      });
    }

    return sendSuccess(res, draft, 200, 'Resume draft saved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve user's active resume builder draft
 * @route   GET /api/resume/builder/draft
 * @access  Private
 */
const getResumeDraft = async (req, res, next) => {
  try {
    const draft = await ResumeVersion.findOne({ userId: req.user.id });
    if (!draft) {
      // Return a blank template draft instead of 404 so UI loads cleanly
      return sendSuccess(res, {
        title: 'My Resume Draft',
        personalInfo: { name: '', email: '', phone: '', linkedin: '', github: '', website: '', location: '' },
        summary: '',
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        atsScore: 0
      }, 200, 'Empty resume template loaded');
    }
    return sendSuccess(res, draft, 200, 'Resume draft retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI generate professional resume summary
 * @route   POST /api/resume/builder/generate-summary
 * @access  Private
 */
const generateSummaryController = async (req, res, next) => {
  try {
    const { personalInfo, experience, skills } = req.body;
    const summary = await resumeBuilderService.generateSummary(personalInfo, experience, skills);
    return sendSuccess(res, { summary }, 200, 'Summary generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI generate experience bullet points
 * @route   POST /api/resume/builder/generate-bullets
 * @access  Private
 */
const generateBulletsController = async (req, res, next) => {
  try {
    const { role, company, descriptionSnippet } = req.body;
    if (!role || !company || !descriptionSnippet) {
      return sendError(res, 'Role, Company and Description snippet are required', 400);
    }
    const bullets = await resumeBuilderService.generateBulletPoints(role, company, descriptionSnippet);
    return sendSuccess(res, { bullets }, 200, 'Bullets generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI generate quantifiable achievements
 * @route   POST /api/resume/builder/generate-achievements
 * @access  Private
 */
const generateAchievementsController = async (req, res, next) => {
  try {
    const { achievementSnippet } = req.body;
    if (!achievementSnippet) {
      return sendError(res, 'Achievement snippet description is required', 400);
    }
    const achievement = await resumeBuilderService.generateAchievement(achievementSnippet);
    return sendSuccess(res, { achievement }, 200, 'Achievement statement generated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export resume builder data as PDF
 * @route   POST /api/resume/builder/export/pdf
 * @access  Private
 */
const exportResumePdf = async (req, res, next) => {
  try {
    const resumeData = req.body;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Resume-Export.pdf"');
    
    pdfReportService.generateResumePdf(resumeData, res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export resume builder data as Word DOCX
 * @route   POST /api/resume/builder/export/docx
 * @access  Private
 */
const exportResumeDocx = async (req, res, next) => {
  try {
    const resumeData = req.body;
    const buffer = await docxReportService.generateDocxResume(resumeData);
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', 'attachment; filename="Resume-Export.docx"');
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveResumeDraft,
  getResumeDraft,
  generateSummaryController,
  generateBulletsController,
  generateAchievementsController,
  exportResumePdf,
  exportResumeDocx
};
