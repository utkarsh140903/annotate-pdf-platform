const mongoose = require('mongoose');

const highlightSchema = new mongoose.Schema({
  uuid: {
    type: String,
    required: true,
    unique: true
  },
  pdfUuid: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pageNumber: {
    type: Number,
    required: true,
    min: 1
  },
  highlightedText: {
    type: String,
    required: true
  },
  boundingBox: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  textLayerPosition: {
    start: {
      divIndex: { type: Number, required: true },
      offset: { type: Number, required: true }
    },
    end: {
      divIndex: { type: Number, required: true },
      offset: { type: Number, required: true }
    }
  },
  color: {
    type: String,
    default: '#ffff00' // Yellow default
  },
  note: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for efficient queries
highlightSchema.index({ pdfUuid: 1, userId: 1 });
highlightSchema.index({ userId: 1, pdfUuid: 1, pageNumber: 1 });

module.exports = mongoose.model('Highlight', highlightSchema);
