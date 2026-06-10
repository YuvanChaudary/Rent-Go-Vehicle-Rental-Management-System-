import multer from 'multer';
import path from 'path';

// Store files in memory buffers to be robust across serverless/container environments
const storage = multer.memoryStorage();

// File check helper ensuring only valid photos can be processed
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExtensions = /jpeg|jpg|png|webp|gif/;
  const extensionCheck = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mimeCheck = allowedExtensions.test(file.mimetype);

  if (extensionCheck && mimeCheck) {
    cb(null, true);
  } else {
    cb(new Error('Payload upload rejected: Only Image files are structured (jpeg/jpg/png/webp)'));
  }
};

export const uploadMedia = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 4 * 1024 * 1024, // 4MB maximum payload threshold
  },
});
