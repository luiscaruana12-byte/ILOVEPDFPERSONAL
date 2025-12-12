const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const archiver = require('archiver');

/**
 * Splits a PDF file into multiple PDFs based on page ranges
 * @param {string} inputPath - Path to the input PDF file
 * @param {string} outputPath - Base path for output files (will create multiple files and a zip)
 * @param {number} startPage - Starting page number (1-indexed)
 * @param {number} endPage - Ending page number (1-indexed)
 */
async function splitPdf(inputPath, outputPath, startPage, endPage) {
    try {
        // Read the input PDF file
        const pdfBytes = fs.readFileSync(inputPath);
        
        // Load the PDF document
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const totalPages = pdfDoc.getPageCount();
        
        // Validate page numbers
        if (startPage < 1 || endPage > totalPages || startPage > endPage) {
            throw new Error(`Invalid page range. Total pages: ${totalPages}, requested: ${startPage}-${endPage}`);
        }
        
        // Create a new PDF document for the split section
        const splitPdf = await PDFDocument.create();
        
        // Get the pages to copy (convert to 0-indexed)
        const pagesToCopy = [];
        for (let i = startPage - 1; i < endPage; i++) {
            pagesToCopy.push(i);
        }
        
        // Copy the specified pages
        const copiedPages = await splitPdf.copyPages(pdfDoc, pagesToCopy);
        copiedPages.forEach(page => splitPdf.addPage(page));
        
        // Save the split PDF
        const splitPdfBytes = await splitPdf.save();
        const splitOutputPath = `${outputPath}_${startPage}-${endPage}.pdf`;
        fs.writeFileSync(splitOutputPath, splitPdfBytes);
        
        // Create a zip archive containing the split PDF
        const zipPath = outputPath + '.zip';
        const output = fs.createWriteStream(zipPath);
        const archive = archiver('zip', {
            zlib: { level: 9 } // Maximum compression
        });
        
        return new Promise((resolve, reject) => {
            output.on('close', () => {
                console.log(`Zip created with ${archive.pointer()} total bytes`);
                resolve();
            });
            
            archive.on('error', (err) => {
                reject(err);
            });
            
            archive.pipe(output);
            archive.file(splitOutputPath, { name: `pages_${startPage}-${endPage}.pdf` });
            archive.finalize();
        });
        
        console.log(`Split PDF from pages ${startPage} to ${endPage}, saved to ${splitOutputPath}`);
    } catch (error) {
        console.error('Error splitting PDF:', error);
        throw error;
    }
}

module.exports = { splitPdf };