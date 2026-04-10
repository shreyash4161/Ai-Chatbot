import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true
    },
    storedName: {
      type: String,
      required: true
    },
    savedPath: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    chunkCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export const DocumentRecord = mongoose.model('DocumentRecord', documentSchema);
