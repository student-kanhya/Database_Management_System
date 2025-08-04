import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  url: { type: String, required: true },
  public_id: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  size: { type: Number }, // size in bytes
  resourceType: { type: String, default: 'raw' }, // cloudinary resource type
});

export default mongoose.model('Document', documentSchema);
