const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const PDF = require('../models/PDF');
const Highlight = require('../models/Highlight');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uuid = uuidv4();
    const extension = path.extname(file.originalname);
    cb(null, `${uuid}${extension}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Upload PDF
router.post('/upload', authenticateToken, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded' });
    }

    const { title } = req.body;
    const pdfUuid = uuidv4();

    // Create PDF document in database
    const pdf = new PDF({
      uuid: pdfUuid,
      title: title || req.file.originalname.replace('.pdf', ''),
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      userId: req.user._id
    });

    await pdf.save();

    res.status(201).json({
      message: 'PDF uploaded successfully',
      pdf: {
        uuid: pdf.uuid,
        title: pdf.title,
        originalName: pdf.originalName,
        fileSize: pdf.fileSize,
        createdAt: pdf.createdAt
      }
    });
  } catch (error) {
    // Clean up uploaded file if database save fails
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting uploaded file:', unlinkError);
      }
    }

    console.error('PDF upload error:', error);
    
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Maximum size is 50MB.' });
    }

    res.status(500).json({ message: 'Error uploading PDF' });
  }
});

// Get all PDFs for the authenticated user
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const pdfs = await PDF.find({ userId: req.user._id })
      .select('uuid title originalName fileSize createdAt updatedAt')
      .sort({ createdAt: -1 });

    res.json({
      message: 'PDFs retrieved successfully',
      pdfs
    });
  } catch (error) {
    console.error('PDF list error:', error);
    res.status(500).json({ message: 'Error retrieving PDFs' });
  }
});

// Get specific PDF by UUID
router.get('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;

    const pdf = await PDF.findOne({ 
      uuid, 
      userId: req.user._id 
    });

    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    res.json({
      message: 'PDF retrieved successfully',
      pdf: {
        uuid: pdf.uuid,
        title: pdf.title,
        originalName: pdf.originalName,
        fileSize: pdf.fileSize,
        totalPages: pdf.totalPages,
        createdAt: pdf.createdAt,
        updatedAt: pdf.updatedAt
      }
    });
  } catch (error) {
    console.error('PDF fetch error:', error);
    res.status(500).json({ message: 'Error retrieving PDF' });
  }
});

// Serve PDF file
router.get('/:uuid/file', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;

    const pdf = await PDF.findOne({ 
      uuid, 
      userId: req.user._id 
    });

    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    // Check if file exists
    try {
      await fs.access(pdf.filePath);
    } catch (error) {
      return res.status(404).json({ message: 'PDF file not found on server' });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${pdf.originalName}"`);

    // Send file
    res.sendFile(path.resolve(pdf.filePath));
  } catch (error) {
    console.error('PDF serve error:', error);
    res.status(500).json({ message: 'Error serving PDF file' });
  }
});

// Update PDF title
router.put('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;
    const { title } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }

    const pdf = await PDF.findOneAndUpdate(
      { uuid, userId: req.user._id },
      { title: title.trim() },
      { new: true }
    );

    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    res.json({
      message: 'PDF title updated successfully',
      pdf: {
        uuid: pdf.uuid,
        title: pdf.title,
        originalName: pdf.originalName,
        fileSize: pdf.fileSize,
        createdAt: pdf.createdAt,
        updatedAt: pdf.updatedAt
      }
    });
  } catch (error) {
    console.error('PDF update error:', error);
    res.status(500).json({ message: 'Error updating PDF' });
  }
});

// Delete PDF
router.delete('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;

    const pdf = await PDF.findOne({ 
      uuid, 
      userId: req.user._id 
    });

    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    // Delete associated highlights
    await Highlight.deleteMany({ pdfUuid: uuid, userId: req.user._id });

   
    try {
      await fs.unlink(pdf.filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
      // Continue with database deletion even if file deletion fails
    }

    
    await PDF.findByIdAndDelete(pdf._id);

    res.json({
      message: 'PDF deleted successfully'
    });
  } catch (error) {
    console.error('PDF delete error:', error);
    res.status(500).json({ message: 'Error deleting PDF' });
  }
});

module.exports = router;
