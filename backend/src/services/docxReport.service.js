const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Spacing } = require('docx');

/**
 * Generate a Word .docx document buffer from Resume Builder draft data.
 * 
 * @param {object} resumeData - Resume builder database schema record
 * @returns {Promise<Buffer>} ArrayBuffer/Buffer containing docx data
 */
const generateDocxResume = async (resumeData) => {
  const children = [];

  // 1. Personal Info Header
  const pInfo = resumeData.personalInfo || {};
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: (pInfo.name || 'Candidate Name').toUpperCase(),
          bold: true,
          size: 28, // 14pt
          font: 'Arial'
        })
      ]
    })
  );

  // Sub-header: Contact info line
  const contactParts = [
    pInfo.email,
    pInfo.phone,
    pInfo.location,
    pInfo.website,
    pInfo.linkedin,
    pInfo.github
  ].filter(Boolean);

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: contactParts.join('  |  '),
          size: 19, // 9.5pt
          color: '555555',
          font: 'Arial'
        })
      ]
    })
  );

  // Helper to draw horizontal section dividers
  const addSectionTitle = (title) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: 22, // 11pt
            color: '0F172A',
            font: 'Arial'
          })
        ]
      })
    );
  };

  // 2. Summary
  if (resumeData.summary) {
    addSectionTitle('Professional Summary');
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: resumeData.summary,
            size: 20, // 10pt
            font: 'Arial'
          })
        ]
      })
    );
  }

  // 3. Experience
  if (resumeData.experience && resumeData.experience.length > 0) {
    addSectionTitle('Work Experience');
    resumeData.experience.forEach(exp => {
      // Role & Company line
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${exp.role}  —  ${exp.company}`,
              bold: true,
              size: 20,
              font: 'Arial'
            })
          ]
        })
      );

      // Dates & Location
      const dates = `${exp.startDate} - ${exp.current ? 'Present' : exp.endDate || ''}`;
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: dates,
              italics: true,
              size: 18,
              color: '666666',
              font: 'Arial'
            })
          ]
        })
      );

      // Bullets
      if (exp.description && exp.description.length > 0) {
        exp.description.forEach(bullet => {
          if (bullet.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: bullet.trim(),
                    size: 20,
                    font: 'Arial'
                  })
                ]
              })
            );
          }
        });
      }
    });
  }

  // 4. Skills
  if (resumeData.skills && resumeData.skills.length > 0) {
    addSectionTitle('Technical Skills');
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: resumeData.skills.join(', '),
            size: 20,
            font: 'Arial'
          })
        ]
      })
    );
  }

  // 5. Projects
  if (resumeData.projects && resumeData.projects.length > 0) {
    addSectionTitle('Key Projects');
    resumeData.projects.forEach(proj => {
      const projHeader = proj.role ? `${proj.title} (${proj.role})` : proj.title;
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: projHeader,
              bold: true,
              size: 20,
              font: 'Arial'
            })
          ]
        })
      );

      // Technologies if present
      if (proj.technologies && proj.technologies.length > 0) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `Technologies: ${proj.technologies.join(', ')}`,
                italics: true,
                size: 18,
                color: '555555',
                font: 'Arial'
              })
            ]
          })
        );
      }

      // Project bullets
      if (proj.description && proj.description.length > 0) {
        proj.description.forEach(bullet => {
          if (bullet.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: bullet.trim(),
                    size: 20,
                    font: 'Arial'
                  })
                ]
              })
            );
          }
        });
      }
    });
  }

  // 6. Education
  if (resumeData.education && resumeData.education.length > 0) {
    addSectionTitle('Education');
    resumeData.education.forEach(edu => {
      const eduHeader = edu.fieldOfStudy ? `${edu.degree} in ${edu.fieldOfStudy}` : edu.degree;
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${eduHeader}  —  ${edu.institution}`,
              bold: true,
              size: 20,
              font: 'Arial'
            })
          ]
        })
      );

      const eduDates = `${edu.startDate} - ${edu.endDate || 'Present'}` + (edu.grade ? ` (GPA/Grade: ${edu.grade})` : '');
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: eduDates,
              italics: true,
              size: 18,
              color: '666666',
              font: 'Arial'
            })
          ]
        })
      );
    });
  }

  // 7. Certifications
  if (resumeData.certifications && resumeData.certifications.length > 0) {
    addSectionTitle('Certifications');
    resumeData.certifications.forEach(cert => {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: `${cert.name}  —  issued by ${cert.issuer} (${cert.issueDate || ''})`,
              size: 20,
              font: 'Arial'
            })
          ]
        })
      );
    });
  }

  // Compile document
  const doc = new Document({
    sections: [
      {
        properties: {},
        children
      }
    ]
  });

  return await Packer.toBuffer(doc);
};

/**
 * Generate a Word .docx document buffer from Generated Cover Letter data.
 * 
 * @param {object} letterData - Cover letter DB record details
 * @returns {Promise<Buffer>} Buffer containing docx data
 */
const generateDocxCoverLetter = async (letterData) => {
  const children = [];

  // Candidate Name Header
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: letterData.candidateName.toUpperCase(),
          bold: true,
          size: 26,
          font: 'Arial'
        })
      ]
    })
  );

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Application for ${letterData.companyName}`,
          italics: true,
          size: 18,
          color: '555555',
          font: 'Arial'
        })
      ]
    })
  );

  // Split content by paragraphs and add to children
  const paragraphs = letterData.letterContent.split('\n\n');
  paragraphs.forEach(para => {
    if (para.trim()) {
      children.push(
        new Paragraph({
          spacing: { after: 140 },
          children: [
            new TextRun({
              text: para.trim(),
              size: 21,
              font: 'Arial'
            })
          ]
        })
      );
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children
      }
    ]
  });

  return await Packer.toBuffer(doc);
};

module.exports = {
  generateDocxResume,
  generateDocxCoverLetter
};
