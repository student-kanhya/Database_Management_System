import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Document from '../models/Document.js';
import UploadHistory from '../models/UploadHistory.js';
import authMiddleware from '../utils/authMiddleware.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Upload document
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  console.log('Upload request received');
  const file = req.file;
  if (!file) {
    console.error('No file uploaded');
    return res.status(400).json({ message: 'No file uploaded' });
  }
  console.log('File received:', file.originalname, file.mimetype, file.size);
  
  // Only allow images and PDFs
  const allowedTypes = [
    'application/pdf',
    'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/svg+xml', 'image/webp',
  ];
  if (!allowedTypes.includes(file.mimetype)) {
    console.error('Invalid file type:', file.mimetype);
    return res.status(400).json({ message: 'Only images and PDF files are allowed' });
  }
  
  // Determine resource type and file type for Cloudinary
  const resourceType = file.mimetype.startsWith('image/') ? 'image' : 'raw';
  const fileType = file.mimetype.startsWith('image/') ? 'image' : 'pdf';
  
  console.log('File type allowed, uploading to Cloudinary with resource type:', resourceType);
  const uploadStream = cloudinary.uploader.upload_stream({ 
    resource_type: resourceType 
  }, async (error, result) => {
    if (error) {
      console.error('Cloudinary upload error:', error);
      return res.status(500).json({ message: error.message || 'Cloudinary upload error', error });
    }
    console.log('Cloudinary upload success:', result.secure_url);
    
    try {
      // Save document to DB
      const document = new Document({
        url: result.secure_url,
        public_id: result.public_id,
        uploadedBy: req.user.id,
        originalName: file.originalname,
        size: file.size,
        resourceType: resourceType,
      });
      
      const savedDoc = await document.save();
      console.log('Document saved to MongoDB:', savedDoc._id);
      
      // Also save to upload history (permanent record)
      const historyRecord = new UploadHistory({
        originalName: file.originalname,
        uploadedBy: req.user.id,
        size: file.size,
        fileType: fileType,
        documentId: savedDoc._id,
      });
      
      await historyRecord.save();
      console.log('Upload history record created');
      
      res.status(201).json(savedDoc);
    } catch (err) {
      console.error('Database save error:', err);
      res.status(500).json({ message: err.message || 'Database save error', error: err });
    }
  });
  uploadStream.end(file.buffer);
});

// Get all documents (only non-deleted ones)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.user.id });
    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get upload history (from separate history collection)
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const history = await UploadHistory.find({ uploadedBy: req.user.id }).sort({ uploadedAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete a document from history
router.delete('/history/:id', authMiddleware, async (req, res) => {
  try {
    console.log('History delete request received for document ID:', req.params.id);
    const doc = await Document.findOne({ _id: req.params.id, uploadedBy: req.user.id });
    if (!doc) {
      console.log('Document not found for user:', req.user.id);
      return res.status(404).json({ message: 'Document not found' });
    }
    
    console.log('Deleting document from Cloudinary:', doc.public_id, 'with resource type:', doc.resourceType);
    // Delete from Cloudinary using stored resource type
    const resourceType = doc.resourceType || 'raw'; // fallback to raw if not set
    try {
      await cloudinary.uploader.destroy(doc.public_id, { resource_type: resourceType });
      console.log('Successfully deleted from Cloudinary');
    } catch (cloudError) {
      console.log('Cloudinary deletion failed, trying alternative resource types...');
      // Try alternative resource types if the stored one fails
      const alternativeTypes = ['image', 'raw', 'video'];
      for (const altType of alternativeTypes) {
        if (altType !== resourceType) {
          try {
            await cloudinary.uploader.destroy(doc.public_id, { resource_type: altType });
            console.log(`Successfully deleted from Cloudinary using ${altType} resource type`);
            break;
          } catch (err) {
            console.log(`Failed to delete with ${altType} resource type`);
          }
        }
      }
    }
    
    console.log('Deleting document from MongoDB:', doc._id);
    await doc.deleteOne();
    
    console.log('Document deleted successfully from history');
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('Error deleting document from history:', err);
    res.status(500).json({ message: err.message });
  }
});

// Delete a document (completely remove from documents but keep history)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    console.log('Delete request received for document ID:', req.params.id);
    const doc = await Document.findOne({ _id: req.params.id, uploadedBy: req.user.id });
    if (!doc) {
      console.log('Document not found for user:', req.user.id);
      return res.status(404).json({ message: 'Document not found' });
    }
    
    console.log('Deleting document from Cloudinary:', doc.public_id, 'with resource type:', doc.resourceType);
    // Delete from Cloudinary using stored resource type
    const resourceType = doc.resourceType || 'raw'; // fallback to raw if not set
    try {
      await cloudinary.uploader.destroy(doc.public_id, { resource_type: resourceType });
      console.log('Successfully deleted from Cloudinary');
    } catch (cloudError) {
      console.log('Cloudinary deletion failed, trying alternative resource types...');
      // Try alternative resource types if the stored one fails
      const alternativeTypes = ['image', 'raw', 'video'];
      for (const altType of alternativeTypes) {
        if (altType !== resourceType) {
          try {
            await cloudinary.uploader.destroy(doc.public_id, { resource_type: altType });
            console.log(`Successfully deleted from Cloudinary using ${altType} resource type`);
            break;
          } catch (err) {
            console.log(`Failed to delete with ${altType} resource type`);
          }
        }
      }
    }
    
    console.log('Deleting document from MongoDB:', doc._id);
    // Completely remove from documents collection
    await doc.deleteOne();
    
    // History record remains untouched in UploadHistory collection
    console.log('Document deleted successfully (history preserved)');
    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error('Error deleting document:', err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
