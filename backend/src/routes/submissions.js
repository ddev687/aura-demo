import express from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth.js';
import { submitTask, deleteSubmission } from '../controllers/submissionController.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'video/mp4', 'video/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  },
});

router.post('/:taskId/submit', authMiddleware, upload.single('file'), submitTask);
router.delete('/:id', authMiddleware, deleteSubmission);

export default router;
