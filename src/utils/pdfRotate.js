const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

/**
 * Rotates pages in a PDF file
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Path where the rotated PDF will be saved
 * @param {number} angle - Rotation angle in degrees (90, 180, 270)
 */
async function rotatePdf(inputPath, outputPath, angle = 90) {
    try {
        // Normalize angle to valid values (90, 180, 270)
        let rotationAngle;
        switch (angle % 360) {
            case 90:
                rotationAngle = 90;
                break;
            case 180:
                rotationAngle = 180;
                break;
            case 270:
                rotationAngle = 270;
                break;
            default:
                rotationAngle = 0;
                break;
        }
        
        // Convert angle to PDF-lib rotation degrees (in 90-degree increments)
        const rotationInRadians = (rotationAngle * Math.PI) / 180;
        const rotationInDegrees = rotationAngle;
        
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        // Get all pages and rotate them
        const pages = pdfDoc.getPages();
        pages.forEach(page => {
            // Update the page's rotation
            const currentRotation = page.getRotation().angle;
            page.setRotation(page.getRotation().rotateClockwise(rotationInDegrees));
        });
        
        // Save the rotated PDF
        const rotatedPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, rotatedPdfBytes);
        
        console.log(`Rotated PDF by ${rotationAngle} degrees, saved to ${outputPath}`);
    } catch (error) {
        console.error('Error rotating PDF:', error);
        throw error;
    }
}

module.exports = { rotatePdf };