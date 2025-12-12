const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

/**
 * Protects a PDF with a password
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Path where the protected PDF will be saved
 * @param {string} password - Password to protect the PDF
 */
async function protectPdf(inputPath, outputPath, password) {
    try {
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        // Save with encryption
        const protectedPdfBytes = await pdfDoc.save({
            useObjectStreams: true,
            addDefaultPage: false,
            encrypt: {
                userPassword: password,
                ownerPassword: password,
                userPermissions: [
                    'FillFormFields',
                    'ModifyAnnotations',
                    'Print'
                ]
            }
        });
        
        fs.writeFileSync(outputPath, protectedPdfBytes);
        
        console.log(`Protected PDF saved to ${outputPath}`);
    } catch (error) {
        console.error('Error protecting PDF:', error);
        throw error;
    }
}

/**
 * Unlocks a password-protected PDF
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Path where the unlocked PDF will be saved
 * @param {string} password - Password to unlock the PDF
 */
async function unlockPdf(inputPath, outputPath, password) {
    try {
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document with password
        const pdfDoc = await PDFDocument.load(pdfBytes, {
            password: password
        });
        
        // Save without encryption
        const unlockedPdfBytes = await pdfDoc.save({
            useObjectStreams: true,
            addDefaultPage: false
        });
        
        fs.writeFileSync(outputPath, unlockedPdfBytes);
        
        console.log(`Unlocked PDF saved to ${outputPath}`);
    } catch (error) {
        console.error('Error unlocking PDF:', error);
        throw error;
    }
}

module.exports = { protectPdf, unlockPdf };