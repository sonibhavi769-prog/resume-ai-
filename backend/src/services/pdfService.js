const fs = require('fs');
const pdfParse = require('pdf-parse');

/**
 * Extract text from PDF file and clean it.
 * @param {string} filePath - Path to PDF file on disk
 * @returns {Promise<string>} Cleaned text from the PDF
 */
const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    
    // Parse PDF
    const parsedData = await pdfParse(dataBuffer);
    
    if (!parsedData || !parsedData.text) {
      throw new Error('Could not extract text from PDF file. It might be empty or scanned images.');
    }
    
    return cleanText(parsedData.text);
  } catch (error) {
    console.error('PDF Text Extraction Error:', error.message);
    throw new Error(`PDF processing failed: ${error.message}`);
  }
};

/**
 * Clean extracted text: remove formatting noise, normalize whitespace, clean blank lines.
 * @param {string} text - Raw text from PDF
 * @returns {string} Sanitized text
 */
const cleanText = (text) => {
  if (!text) return '';

  return text
    // Normalize newlines to \n
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove formatting noise and duplicate blank lines
    .split('\n')
    .map(line => line.trim())
    // Filter out blank lines
    .filter(line => line.length > 0)
    .join('\n')
    // Normalize spaces (replace multiple spaces/tabs with single space)
    .replace(/[ \t]+/g, ' ');
};

module.exports = {
  extractTextFromPDF,
  cleanText
};
