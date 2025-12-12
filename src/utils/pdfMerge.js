const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

/**
 * Merges multiple PDF files into a single PDF
 * @param {Array} filePaths - Array of paths to PDF files to merge
 * @param {string} outputPath - Path where the merged PDF will be saved
 */
async function mergePdfs(filePaths, outputPath) {
    try {
        // Create a new PDF document
        const mergedPdf = await PDFDocument.create();
        
        for (const filePath of filePaths) {
            // Read the PDF file
            const pdfBytes = fs.readFileSync(filePath);
            
            // Load the PDF document
            const pdfDoc = await PDFDocument.load(pdfBytes);
            
            // Copy all pages from the source PDF to the merged PDF
            const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
            
            // Add the copied pages to the merged PDF
            copiedPages.forEach(page => mergedPdf.addPage(page));
        }
        
        // Save the merged PDF to the output path
        const mergedPdfBytes = await mergedPdf.save();
        fs.writeFileSync(outputPath, mergedPdfBytes);
        
        console.log(`Merged ${filePaths.length} PDFs into ${outputPath}`);
    } catch (error) {
        console.error('Error merging PDFs:', error);
        throw error;
    }
}

module.exports = { mergePdfs };