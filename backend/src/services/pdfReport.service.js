const PDFDocument = require('pdfkit');

/**
 * Generate a professional PDF Report from resume analysis data.
 * Pipes the PDF content into any writable target stream (e.g. Express Response or File Stream).
 * 
 * @param {object} analysis - Resume analysis database record
 * @param {stream.Writable} writeStream - Writable stream destination
 */
const generatePdfReport = (analysis, writeStream) => {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 },
    bufferPages: true // Allows multi-page number calculations
  });

  doc.pipe(writeStream);

  // Define Design System Colors
  const colors = {
    primary: '#0F172A',   // Deep Navy Slate
    secondary: '#475569', // Muted Slate
    accent: '#6D28D9',    // Indigo Violet
    background: '#F8FAFC',// Off-white
    divider: '#E2E8F0',   // Light gray
    emerald: '#10B981',   // Strengths Green
    rose: '#EF4444'       // Gaps Red
  };

  // ==========================================
  // PAGE 1: COVER PAGE
  // ==========================================
  
  // Outer Border Box
  doc.rect(25, 25, 545, 792).lineWidth(1.5).stroke(colors.divider);
  
  // Decorative Accent Block
  doc.rect(25, 25, 15, 792).fill(colors.accent);
  
  // Brand Header
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(16)
     .text('ATSRESUME ANALYZER', 70, 70)
     .lineWidth(1)
     .moveTo(70, 90)
     .lineTo(250, 90)
     .stroke(colors.divider);
     
  // Report Title
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(32)
     .text('RESUME FIT & ATS', 70, 180)
     .text('OPTIMIZATION REPORT', 70, 222);

  // Metadata block
  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(12)
     .text('TARGET ROLE:', 70, 310)
     .fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text(analysis.targetRole.toUpperCase(), 70, 328);

  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(12)
     .text('REPORT GENERATED ON:', 70, 380)
     .fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text(new Date(analysis.createdAt).toLocaleDateString(undefined, {
       year: 'numeric',
       month: 'long',
       day: 'numeric'
     }), 70, 398);

  // Overall Score Circle Gauge
  const scoreX = 300;
  const scoreY = 560;
  const scoreRadius = 70;
  
  // Score background circle
  doc.circle(scoreX, scoreY, scoreRadius)
     .fillColor(colors.background)
     .fill();
  doc.circle(scoreX, scoreY, scoreRadius)
     .lineWidth(4)
     .strokeColor(colors.divider)
     .stroke();

  // Score value
  const scoreColor = analysis.atsScore >= 80 ? colors.emerald : analysis.atsScore >= 60 ? '#D97706' : colors.rose;
  doc.circle(scoreX, scoreY, scoreRadius)
     .lineWidth(6)
     .strokeColor(scoreColor)
     .stroke();

  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(48)
     .text(String(analysis.atsScore), scoreX - 45, scoreY - 22, { width: 90, align: 'center' });

  doc.fillColor(colors.secondary)
     .font('Helvetica-Bold')
     .fontSize(10)
     .text('OVERALL ATS SCORE', scoreX - 80, scoreY + 90, { width: 160, align: 'center' });

  // Footer cover
  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(10)
     .text('Confidential Analysis Report • Single-User License', 70, 750);

  // ==========================================
  // PAGE 2: ANALYSIS & SCORE BREAKDOWN
  // ==========================================
  doc.addPage();
  
  drawPageHeader(doc, 'ATS SCORE BREAKDOWN', analysis.targetRole, colors);

  // Category descriptions mapping
  const categoryNames = {
    skills: 'Skill Coverage (30% weight)',
    keywords: 'Industry Keywords (25% weight)',
    structure: 'Resume Structure (20% weight)',
    experience: 'Experience Quality (15% weight)',
    writing: 'Writing & Impact (10% weight)'
  };

  const categoryScores = [
    { key: 'skills', score: analysis.breakdown?.skills ?? 0, desc: 'Matches target role skills maps.' },
    { key: 'keywords', score: analysis.breakdown?.keywords ?? 0, desc: 'Matches industry terms density.' },
    { key: 'structure', score: analysis.breakdown?.structure ?? 0, desc: 'Evaluates format layout tags.' },
    { key: 'experience', score: analysis.breakdown?.experience ?? 0, desc: 'Evaluates duration metrics.' },
    { key: 'writing', score: analysis.breakdown?.writing ?? 0, desc: 'Evaluates action verbs checks.' }
  ];

  let currentY = 110;
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Weighted Category Breakdown', 50, currentY);
  currentY += 25;

  categoryScores.forEach(cat => {
    // Label and Score
    doc.fillColor(colors.primary)
       .font('Helvetica-Bold')
       .fontSize(10)
       .text(categoryNames[cat.key], 50, currentY)
       .fillColor(colors.secondary)
       .text(`${cat.score}/100`, 500, currentY, { align: 'right' });
    
    currentY += 14;

    // Draw Progress Bar
    const trackWidth = 495;
    const fillWidth = (cat.score / 100) * trackWidth;

    // Track
    doc.rect(50, currentY, trackWidth, 8)
       .fillColor('#F1F5F9')
       .fill();
    
    // Fill
    const barFillColor = cat.score >= 80 ? colors.emerald : cat.score >= 60 ? '#F59E0B' : colors.rose;
    doc.rect(50, currentY, fillWidth, 8)
       .fillColor(barFillColor)
       .fill();

    currentY += 18;
  });

  // Strengths and Weaknesses Grid
  currentY += 15;
  doc.moveTo(50, currentY)
     .lineTo(545, currentY)
     .lineWidth(1)
     .strokeColor(colors.divider)
     .stroke();
  currentY += 20;

  // Strengths Column (Left: x=50, width=230)
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Key Strengths', 50, currentY);

  let strengthsY = currentY + 20;
  if (!analysis.strengths || analysis.strengths.length === 0) {
    doc.fillColor(colors.secondary)
       .font('Helvetica-Oblique')
       .fontSize(10)
       .text('No critical strengths listed.', 50, strengthsY);
  } else {
    analysis.strengths.forEach(strength => {
      doc.fillColor(colors.emerald)
         .font('Helvetica-Bold')
         .fontSize(12)
         .text('•', 50, strengthsY)
         .fillColor(colors.primary)
         .font('Helvetica')
         .fontSize(10)
         .text(strength, 65, strengthsY, { width: 215, lineGap: 3 });
      
      const lines = doc.heightOfString(strength, { width: 215 }) + 8;
      strengthsY += lines;
    });
  }

  // Weaknesses Column (Right: x=315, width=230)
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Areas of Gaps', 315, currentY);

  let weaknessesY = currentY + 20;
  if (!analysis.weaknesses || analysis.weaknesses.length === 0) {
    doc.fillColor(colors.secondary)
       .font('Helvetica-Oblique')
       .fontSize(10)
       .text('No critical gaps identified.', 315, weaknessesY);
  } else {
    analysis.weaknesses.forEach(gap => {
      doc.fillColor(colors.rose)
         .font('Helvetica-Bold')
         .fontSize(12)
         .text('•', 315, weaknessesY)
         .fillColor(colors.primary)
         .font('Helvetica')
         .fontSize(10)
         .text(gap, 330, weaknessesY, { width: 215, lineGap: 3 });
      
      const lines = doc.heightOfString(gap, { width: 215 }) + 8;
      weaknessesY += lines;
    });
  }

  // ==========================================
  // PAGE 3: OPTIMIZATIONS & SKILLS GAP
  // ==========================================
  doc.addPage();
  
  drawPageHeader(doc, 'SKILLS GAP & OPTIMIZATIONS', analysis.targetRole, colors);
  currentY = 110;

  // Render Missing Skills Tags
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Missing Target Skills', 50, currentY);
  
  currentY += 20;
  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(9)
     .text('Incorporate these required tools or competencies to boost matches:', 50, currentY);
  
  currentY += 15;
  if (!analysis.missingSkills || analysis.missingSkills.length === 0) {
    doc.fillColor(colors.emerald)
       .font('Helvetica-Bold')
       .fontSize(10)
       .text('✓ Perfect Coverage! No required skills are missing.', 50, currentY);
    currentY += 25;
  } else {
    // Render as a inline tag listing
    const skillsString = analysis.missingSkills.join('   |   ');
    doc.fillColor(colors.accent)
       .font('Helvetica-Bold')
       .fontSize(10)
       .text(skillsString, 50, currentY, { width: 495, lineGap: 6 });
    
    currentY += doc.heightOfString(skillsString, { width: 495 }) + 25;
  }

  // Render Keyword Suggestions
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Keyword Recommendations', 50, currentY);
  
  currentY += 20;
  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(9)
     .text('Suggested industry-relevant keywords to emphasize in your content:', 50, currentY);
  
  currentY += 15;
  const kwList = analysis.keywordSuggestions || [];
  if (kwList.length === 0) {
    doc.fillColor(colors.primary)
       .font('Helvetica-Oblique')
       .fontSize(10)
       .text('No additional keywords recommended.', 50, currentY);
    currentY += 25;
  } else {
    const keywordsString = kwList.join('   •   ');
    doc.fillColor(colors.secondary)
       .font('Helvetica-Bold')
       .fontSize(10)
       .text(keywordsString, 50, currentY, { width: 495, lineGap: 6 });
    
    currentY += doc.heightOfString(keywordsString, { width: 495 }) + 25;
  }

  // Improvement Recommendations Checklist
  doc.moveTo(50, currentY)
     .lineTo(545, currentY)
     .lineWidth(1)
     .strokeColor(colors.divider)
     .stroke();
  currentY += 20;

  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(14)
     .text('Actionable Checklist', 50, currentY);
  
  currentY += 25;
  if (!analysis.recommendations || analysis.recommendations.length === 0) {
    doc.fillColor(colors.secondary)
       .font('Helvetica-Oblique')
       .fontSize(10)
       .text('No recommendations listed.', 50, currentY);
  } else {
    analysis.recommendations.forEach((rec, idx) => {
      // Draw small checkbox
      doc.rect(50, currentY + 1, 10, 10)
         .lineWidth(1)
         .strokeColor(colors.secondary)
         .stroke();

      doc.fillColor(colors.primary)
         .font('Helvetica')
         .fontSize(9.5)
         .text(rec, 70, currentY, { width: 475, lineGap: 3 });

      const height = doc.heightOfString(rec, { width: 475 }) + 10;
      currentY += height;
    });
  }

  // ==========================================
  // PAGE NUMBERS FOOTER PASS
  // ==========================================
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    if (i > range.start) { // Skip cover page
      doc.fillColor(colors.secondary)
         .font('Helvetica')
         .fontSize(8)
         .text(`Page ${i + 1} of ${range.count}`, 50, 785, { align: 'right' });
    }
  }

  // Finalize stream writes
  doc.end();
};

/**
 * Helper to draw a consistent header on analysis report pages.
 */
const drawPageHeader = (doc, title, role, colors) => {
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(11)
     .text(title, 50, 50)
     .fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(9)
     .text(role.toUpperCase(), 500, 50, { align: 'right' });

  doc.moveTo(50, 65)
     .lineTo(545, 65)
     .lineWidth(1)
     .strokeColor(colors.divider)
     .stroke();
};

/**
 * Generate a clean, single-column resume PDF from Builder data.
 * 
 * @param {object} resume - Resume builder draft record details
 * @param {stream.Writable} writeStream - Writable stream destination
 */
const generateResumePdf = (resume, writeStream) => {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 40, bottom: 40, left: 40, right: 40 }
  });

  doc.pipe(writeStream);

  const colors = {
    primary: '#0F172A',
    secondary: '#475569',
    accent: '#6D28D9',
    divider: '#E2E8F0'
  };

  const pInfo = resume.personalInfo || {};

  // 1. Header block
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(22)
     .text(pInfo.name || 'Candidate Name', { align: 'center' });

  // Contact line
  const contactParts = [
    pInfo.email,
    pInfo.phone,
    pInfo.location,
    pInfo.website,
    pInfo.linkedin,
    pInfo.github
  ].filter(Boolean);

  doc.fillColor(colors.secondary)
     .font('Helvetica')
     .fontSize(8.5)
     .text(contactParts.join('  |  '), { align: 'center', lineGap: 4 });

  let currentY = doc.y + 15;

  const drawSectionTitle = (title) => {
    // Add section title
    doc.fillColor(colors.primary)
       .font('Helvetica-Bold')
       .fontSize(11)
       .text(title.toUpperCase(), 40, currentY);

    currentY += 14;

    // Draw horizontal separator line
    doc.moveTo(40, currentY)
       .lineTo(555, currentY)
       .lineWidth(0.8)
       .strokeColor(colors.divider)
       .stroke();

    currentY += 10;
  };

  // 2. Summary
  if (resume.summary) {
    drawSectionTitle('Professional Summary');
    doc.fillColor(colors.primary)
       .font('Helvetica')
       .fontSize(9.5)
       .text(resume.summary, 40, currentY, { width: 515, lineGap: 3 });
    
    currentY += doc.heightOfString(resume.summary, { width: 515 }) + 15;
  }

  // 3. Experience
  if (resume.experience && resume.experience.length > 0) {
    drawSectionTitle('Work Experience');
    resume.experience.forEach(exp => {
      // Role & Company
      doc.fillColor(colors.primary)
         .font('Helvetica-Bold')
         .fontSize(10)
         .text(`${exp.role}   |   ${exp.company}`, 40, currentY);

      // Dates & Location
      const dates = `${exp.startDate} - ${exp.current ? 'Present' : exp.endDate || ''}`;
      doc.fillColor(colors.secondary)
         .font('Helvetica-Oblique')
         .fontSize(8.5)
         .text(dates, 500, currentY, { align: 'right' });
      
      currentY += 12;

      // Bullet descriptions
      if (exp.description && exp.description.length > 0) {
        exp.description.forEach(bullet => {
          if (bullet.trim()) {
            doc.fillColor(colors.primary)
               .font('Helvetica')
               .fontSize(9)
               .text('•', 45, currentY)
               .text(bullet.trim(), 55, currentY, { width: 500, lineGap: 2.5 });
            
            const height = doc.heightOfString(bullet.trim(), { width: 500 }) + 5;
            currentY += height;
          }
        });
      }
      currentY += 8;
    });
    currentY += 5;
  }

  // 4. Skills
  if (resume.skills && resume.skills.length > 0) {
    drawSectionTitle('Technical Skills');
    const skillsText = resume.skills.join(', ');
    doc.fillColor(colors.primary)
       .font('Helvetica')
       .fontSize(9.5)
       .text(skillsText, 40, currentY, { width: 515, lineGap: 3 });
    
    currentY += doc.heightOfString(skillsText, { width: 515 }) + 15;
  }

  // 5. Projects
  if (resume.projects && resume.projects.length > 0) {
    drawSectionTitle('Key Projects');
    resume.projects.forEach(proj => {
      const projHeader = proj.role ? `${proj.title}   (${proj.role})` : proj.title;
      doc.fillColor(colors.primary)
         .font('Helvetica-Bold')
         .fontSize(10)
         .text(projHeader, 40, currentY);

      if (proj.technologies && proj.technologies.length > 0) {
        const techStr = `Technologies: ${proj.technologies.join(', ')}`;
        doc.fillColor(colors.secondary)
           .font('Helvetica-Oblique')
           .fontSize(8.5)
           .text(techStr, 500, currentY, { align: 'right' });
      }

      currentY += 12;

      if (proj.description && proj.description.length > 0) {
        proj.description.forEach(bullet => {
          if (bullet.trim()) {
            doc.fillColor(colors.primary)
               .font('Helvetica')
               .fontSize(9)
               .text('•', 45, currentY)
               .text(bullet.trim(), 55, currentY, { width: 500, lineGap: 2.5 });
            
            const height = doc.heightOfString(bullet.trim(), { width: 500 }) + 5;
            currentY += height;
          }
        });
      }
      currentY += 8;
    });
    currentY += 5;
  }

  // 6. Education
  if (resume.education && resume.education.length > 0) {
    drawSectionTitle('Education');
    resume.education.forEach(edu => {
      const eduHeader = edu.fieldOfStudy ? `${edu.degree} in ${edu.fieldOfStudy}` : edu.degree;
      doc.fillColor(colors.primary)
         .font('Helvetica-Bold')
         .fontSize(10)
         .text(`${eduHeader}   |   ${edu.institution}`, 40, currentY);

      const eduDates = `${edu.startDate} - ${edu.endDate || 'Present'}` + (edu.grade ? ` (GPA: ${edu.grade})` : '');
      doc.fillColor(colors.secondary)
         .font('Helvetica-Oblique')
         .fontSize(8.5)
         .text(eduDates, 500, currentY, { align: 'right' });
      
      currentY += 15;
    });
    currentY += 5;
  }

  // 7. Certifications
  if (resume.certifications && resume.certifications.length > 0) {
    drawSectionTitle('Certifications');
    resume.certifications.forEach(cert => {
      const certText = `${cert.name}  —  issued by ${cert.issuer} (${cert.issueDate || ''})`;
      doc.fillColor(colors.primary)
         .font('Helvetica')
         .fontSize(9.5)
         .text(certText, 40, currentY, { width: 515 });
      
      currentY += 15;
    });
  }

  doc.end();
};

/**
 * Generate a clean Cover Letter PDF document from generation details.
 * 
 * @param {object} letter - Cover letter record details
 * @param {stream.Writable} writeStream - Writable stream destination
 */
const generateCoverLetterPdf = (letter, writeStream) => {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 50, left: 50, right: 50 }
  });

  doc.pipe(writeStream);

  const colors = {
    primary: '#0F172A',
    secondary: '#475569',
    accent: '#6D28D9',
    divider: '#E2E8F0'
  };

  // Header Title
  doc.fillColor(colors.primary)
     .font('Helvetica-Bold')
     .fontSize(20)
     .text(letter.candidateName.toUpperCase(), { align: 'center' });

  doc.fillColor(colors.secondary)
     .font('Helvetica-Oblique')
     .fontSize(9.5)
     .text(`Application for ${letter.companyName}`, { align: 'center', lineGap: 6 });

  doc.moveTo(50, 95)
     .lineTo(545, 95)
     .lineWidth(1)
     .strokeColor(colors.divider)
     .stroke();

  let currentY = 120;

  // Split content by paragraph and write
  const paragraphs = letter.letterContent.split('\n\n');
  paragraphs.forEach(para => {
    if (para.trim()) {
      doc.fillColor(colors.primary)
         .font('Helvetica')
         .fontSize(10)
         .text(para.trim(), 50, currentY, { width: 495, lineGap: 4.5 });
      
      const height = doc.heightOfString(para.trim(), { width: 495 }) + 20;
      currentY += height;
    }
  });

  doc.end();
};

module.exports = {
  generatePdfReport,
  generateResumePdf,
  generateCoverLetterPdf
};
