const mongoose = require('mongoose');

const pdfSchema = new mongoose.Schema({
  uuid: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true,
    default: 'application/pdf'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  totalPages: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
pdfSchema.index({ userId: 1, uuid: 1 });
pdfSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('PDF', pdfSchema);
