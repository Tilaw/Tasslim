import multer from 'multer';
import { Request } from 'express';

const allowedMimes = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf'
]);

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (allowedMimes.has(file.mimetype)) {
        cb(null, true);
    } else {
        const error = new Error('Invalid file type. Upload a JPEG, PNG, GIF, WebP image, or PDF.');
        Object.assign(error, { status: 400 });
        cb(error);
    }
};

export const uploadRiderMovementDocuments = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
    }
}).fields([
    { name: 'handoverPaper', maxCount: 1 },
    { name: 'passingPaper', maxCount: 1 }
]);
