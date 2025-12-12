const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

/**
 * Reorders pages in a PDF file according to a specified order
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Path where the organized PDF will be saved
 * @param {Array<number>} pageOrder - Array specifying the new order of pages (1-indexed)
 */
async function organizePages(inputPath, outputPath, pageOrder) {
    try {
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const totalPages = pdfDoc.getPageCount();
        
        // Validate page order array
        if (pageOrder.some(pageNum => pageNum < 1 || pageNum > totalPages)) {
            throw new Error(`Invalid page number in order array. PDF has ${totalPages} pages.`);
        }
        
        // Create a new PDF document for the organized version
        const organizedPdf = await PDFDocument.create();
        
        // Get the pages in the specified order (convert to 0-indexed)
        const pagesToCopy = pageOrder.map(pageNum => pageNum - 1);
        const copiedPages = await organizedPdf.copyPages(pdfDoc, pagesToCopy);
        
        // Add the reordered pages to the new PDF
        copiedPages.forEach(page => organizedPdf.addPage(page));
        
        // Save the organized PDF
        const organizedPdfBytes = await organizedPdf.save();
        fs.writeFileSync(outputPath, organizedPdfBytes);
        
        console.log(`Organized PDF with page order [${pageOrder}], saved to ${outputPath}`);
    } catch (error) {
        console.error('Error organizing PDF pages:', error);
        throw error;
    }
}

module.exports = { organizePages };