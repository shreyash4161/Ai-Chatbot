import path from 'path';
import multer from 'multer';
import { Router } from 'express';
import { listDocuments, uploadDocument } from '../controllers/documentController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const sanitizeFileName = (fileName) => fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.resolve(process.cwd(), 'storage/documents'),
    filename: (_request, file, callback) => {
      const safeName = `${Date.now()}-${sanitizeFileName(file.originalname)}`;
      callback(null, safeName);
    }
  })
});

const router = Router();

router.get('/documents', asyncHandler(listDocuments));
router.post('/documents', upload.single('document'), asyncHandler(uploadDocument));

export default router;
