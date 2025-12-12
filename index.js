const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import PDF utility functions
const { mergePdfs } = require('./src/utils/pdfMerge');
const { splitPdf } = require('./src/utils/pdfSplit');
const { compressPdf } = require('./src/utils/pdfCompress');
const { rotatePdf } = require('./src/utils/pdfRotate');
const { protectPdf, unlockPdf } = require('./src/utils/pdfSecurity');
const { organizePages } = require('./src/utils/pdfOrganize');
const { convertToPdfA } = require('./src/utils/pdfConvert');
const { convertToFormat } = require('./src/utils/pdfConverter');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept PDF files and other formats that can be converted to PDF
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                             'text/plain', 'image/jpeg', 'image/png', 'application/vnd.ms-excel',
                             'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// PDF Merge route
app.post('/api/merge', upload.array('files', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length < 2) {
            return res.status(400).json({ error: 'At least 2 files are required' });
        }

        const filePaths = req.files.map(file => file.path);
        const outputPath = path.join(uploadDir, `merged-${Date.now()}.pdf`);
        
        await mergePdfs(filePaths, outputPath);
        
        res.download(outputPath, `merged-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded files
            filePaths.forEach(filePath => {
                fs.unlinkSync(filePath);
            });
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Merge error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Split route
app.post('/api/split', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { startPage, endPage } = req.body;
        const outputPath = path.join(uploadDir, `split-${Date.now()}`);
        
        await splitPdf(req.file.path, outputPath, parseInt(startPage), parseInt(endPage));
        
        // Download the zip file containing split PDFs
        const zipPath = outputPath + '.zip';
        res.download(zipPath, `split-${Date.now()}.zip`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up files
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(zipPath);
        });
    } catch (error) {
        console.error('Split error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Compress route
app.post('/api/compress', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { quality = 'medium' } = req.body;
        const outputPath = path.join(uploadDir, `compressed-${Date.now()}.pdf`);
        
        await compressPdf(req.file.path, outputPath, quality);
        
        res.download(outputPath, `compressed-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Compress error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Rotate route
app.post('/api/rotate', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { angle = 90 } = req.body;
        const outputPath = path.join(uploadDir, `rotated-${Date.now()}.pdf`);
        
        await rotatePdf(req.file.path, outputPath, parseInt(angle));
        
        res.download(outputPath, `rotated-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Rotate error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Protect route
app.post('/api/protect', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { password } = req.body;
        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        const outputPath = path.join(uploadDir, `protected-${Date.now()}.pdf`);
        
        await protectPdf(req.file.path, outputPath, password);
        
        res.download(outputPath, `protected-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Protect error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Unlock route
app.post('/api/unlock', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { password } = req.body;
        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        const outputPath = path.join(uploadDir, `unlocked-${Date.now()}.pdf`);
        
        await unlockPdf(req.file.path, outputPath, password);
        
        res.download(outputPath, `unlocked-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Unlock error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Organize route
app.post('/api/organize', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { pageOrder } = req.body;
        if (!pageOrder) {
            return res.status(400).json({ error: 'Page order is required' });
        }

        const pageOrderArray = JSON.parse(pageOrder);
        const outputPath = path.join(uploadDir, `organized-${Date.now()}.pdf`);
        
        await organizePages(req.file.path, outputPath, pageOrderArray);
        
        res.download(outputPath, `organized-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Organize error:', error);
        res.status(500).json({ error: error.message });
    }
});

// PDF Convert to PDF/A route
app.post('/api/convert-to-pdfa', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const outputPath = path.join(uploadDir, `pdfa-${Date.now()}.pdf`);
        
        await convertToPdfA(req.file.path, outputPath);
        
        res.download(outputPath, `pdfa-${Date.now()}.pdf`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Convert to PDF/A error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Generic conversion route (PDF to other formats)
app.post('/api/convert/:format', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { format } = req.params;
        const allowedFormats = ['word', 'powerpoint', 'excel', 'jpg'];
        
        if (!allowedFormats.includes(format)) {
            return res.status(400).json({ error: 'Invalid format' });
        }

        const outputPath = path.join(uploadDir, `converted-${Date.now()}.${format}`);
        
        await convertToFormat(req.file.path, outputPath, format);
        
        // Determine MIME type based on format
        const mimeTypes = {
            'word': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'powerpoint': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'excel': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'jpg': 'image/jpeg'
        };
        
        res.download(outputPath, `converted-${Date.now()}.${format}`, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
            fs.unlinkSync(outputPath);
        });
    } catch (error) {
        console.error('Convert error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});