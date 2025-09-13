const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Highlight = require('../models/Highlight');
const PDF = require('../models/PDF');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new highlight
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      pdfUuid,
      pageNumber,
      highlightedText,
      boundingBox,
      textLayerPosition,
      color,
      note
    } = req.body;

    // Validate required fields
    if (!pdfUuid || !pageNumber || !highlightedText || !boundingBox || !textLayerPosition) {
      return res.status(400).json({
        message: 'Missing required fields: pdfUuid, pageNumber, highlightedText, boundingBox, textLayerPosition'
      });
    }

    // Verify PDF belongs to user
    const pdf = await PDF.findOne({ uuid: pdfUuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found or access denied' });
    }

    // Create highlight
    const highlight = new Highlight({
      uuid: uuidv4(),
      pdfUuid,
      userId: req.user._id,
      pageNumber,
      highlightedText,
      boundingBox,
      textLayerPosition,
      color: color || '#ffff00',
      note: note || ''
    });

    await highlight.save();

    res.status(201).json({
      message: 'Highlight created successfully',
      highlight: {
        uuid: highlight.uuid,
        pdfUuid: highlight.pdfUuid,
        pageNumber: highlight.pageNumber,
        highlightedText: highlight.highlightedText,
        boundingBox: highlight.boundingBox,
        textLayerPosition: highlight.textLayerPosition,
        color: highlight.color,
        note: highlight.note,
        createdAt: highlight.createdAt
      }
    });
  } catch (error) {
    console.error('Create highlight error:', error);
    res.status(500).json({ message: 'Error creating highlight' });
  }
});

// Get all highlights for a specific PDF
router.get('/pdf/:pdfUuid', authenticateToken, async (req, res) => {
  try {
    const { pdfUuid } = req.params;

   
    const pdf = await PDF.findOne({ uuid: pdfUuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found or access denied' });
    }

    // Get all highlights for this PDF
    const highlights = await Highlight.find({
      pdfUuid,
      userId: req.user._id
    }).sort({ pageNumber: 1, createdAt: 1 });

    res.json({
      message: 'Highlights retrieved successfully',
      highlights
    });
  } catch (error) {
    console.error('Get highlights error:', error);
    res.status(500).json({ message: 'Error retrieving highlights' });
  }
});

// Get highlights for a specific PDF page
router.get('/pdf/:pdfUuid/page/:pageNumber', authenticateToken, async (req, res) => {
  try {
    const { pdfUuid, pageNumber } = req.params;

   
    const pdf = await PDF.findOne({ uuid: pdfUuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found or access denied' });
    }

   
    const highlights = await Highlight.find({
      pdfUuid,
      userId: req.user._id,
      pageNumber: parseInt(pageNumber)
    }).sort({ createdAt: 1 });

    res.json({
      message: 'Page highlights retrieved successfully',
      highlights
    });
  } catch (error) {
    console.error('Get page highlights error:', error);
    res.status(500).json({ message: 'Error retrieving page highlights' });
  }
});

// Get specific highlight by UUID
router.get('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;

    const highlight = await Highlight.findOne({
      uuid,
      userId: req.user._id
    });

    if (!highlight) {
      return res.status(404).json({ message: 'Highlight not found' });
    }

    res.json({
      message: 'Highlight retrieved successfully',
      highlight
    });
  } catch (error) {
    console.error('Get highlight error:', error);
    res.status(500).json({ message: 'Error retrieving highlight' });
  }
});

// Update highlight
router.put('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;
    const updateData = {};

    // Only allow certain fields to be updated
    const allowedUpdates = ['color', 'note'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const highlight = await Highlight.findOneAndUpdate(
      { uuid, userId: req.user._id },
      updateData,
      { new: true }
    );

    if (!highlight) {
      return res.status(404).json({ message: 'Highlight not found' });
    }

    res.json({
      message: 'Highlight updated successfully',
      highlight
    });
  } catch (error) {
    console.error('Update highlight error:', error);
    res.status(500).json({ message: 'Error updating highlight' });
  }
});

// Delete highlight
router.delete('/:uuid', authenticateToken, async (req, res) => {
  try {
    const { uuid } = req.params;

    const highlight = await Highlight.findOneAndDelete({
      uuid,
      userId: req.user._id
    });

    if (!highlight) {
      return res.status(404).json({ message: 'Highlight not found' });
    }

    res.json({
      message: 'Highlight deleted successfully'
    });
  } catch (error) {
    console.error('Delete highlight error:', error);
    res.status(500).json({ message: 'Error deleting highlight' });
  }
});

// Delete all highlights for a PDF
router.delete('/pdf/:pdfUuid', authenticateToken, async (req, res) => {
  try {
    const { pdfUuid } = req.params;

    // Verify PDF belongs to user
    const pdf = await PDF.findOne({ uuid: pdfUuid, userId: req.user._id });
    if (!pdf) {
      return res.status(404).json({ message: 'PDF not found or access denied' });
    }

    const result = await Highlight.deleteMany({
      pdfUuid,
      userId: req.user._id
    });

    res.json({
      message: 'All highlights deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Delete PDF highlights error:', error);
    res.status(500).json({ message: 'Error deleting PDF highlights' });
  }
});

// Search highlights by text
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    const { pdfUuid } = req.query;

    const searchFilter = {
      userId: req.user._id,
      $or: [
        { highlightedText: { $regex: query, $options: 'i' } },
        { note: { $regex: query, $options: 'i' } }
      ]
    };

    if (pdfUuid) {
      searchFilter.pdfUuid = pdfUuid;
    }

    const highlights = await Highlight.find(searchFilter)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      message: 'Search results retrieved successfully',
      highlights,
      query
    });
  } catch (error) {
    console.error('Search highlights error:', error);
    res.status(500).json({ message: 'Error searching highlights' });
  }
});

module.exports = router;
