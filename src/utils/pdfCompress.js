const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

/**
 * Compresses a PDF file by optimizing its content
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Path where the compressed PDF will be saved
 * @param {string} quality - Compression quality ('low', 'medium', 'high')
 */
async function compressPdf(inputPath, outputPath, quality = 'medium') {
    try {
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        // For now, we'll save the PDF again which performs some basic optimization
        // In a real implementation, we would use a more sophisticated compression approach
        let saveOptions = {};
        
        switch (quality) {
            case 'low': // Higher compression, lower quality
                saveOptions = { 
                    useObjectStreams: true,
                    addDefaultPage: false
                };
                break;
            case 'high': // Lower compression, higher quality
                saveOptions = { 
                    useObjectStreams: false,
                    addDefaultPage: false
                };
                break;
            case 'medium':
            default: // Medium compression
                saveOptions = { 
                    useObjectStreams: true,
                    addDefaultPage: false
                };
                break;
        }
        
        // Save the optimized PDF
        const compressedPdfBytes = await pdfDoc.save(saveOptions);
        fs.writeFileSync(outputPath, compressedPdfBytes);
        
        console.log(`Compressed PDF saved to ${outputPath} with ${quality} quality`);
    } catch (error) {
        console.error('Error compressing PDF:', error);
        throw error;
    }
}

module.exports = { compressPdf };