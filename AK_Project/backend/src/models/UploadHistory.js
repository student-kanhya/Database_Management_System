import mongoose from 'mongoose';

const uploadHistorySchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedAt: { type: Date, default: Date.now },
  size: { type: Number }, // size in bytes
  fileType: { type: String }, // pdf, image, etc.
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' }, // reference to original document
});

export default mongoose.model('UploadHistory', uploadHistorySchema);
