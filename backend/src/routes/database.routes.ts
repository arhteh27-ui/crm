import { Router } from 'express';
import { uploadDatabase, getDatabases, getDatabaseById, getDatabaseStatistics, assignClientsToManagers, deleteDatabase } from '../controllers/database.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import multer from 'multer';
import path from 'path';

const router = Router();

// Configure multer for CSV upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/csv/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
            cb(null, true);
        } else {
            cb(new Error('Only CSV files are allowed!'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize(['admin']));

router.post('/upload', upload.single('csvFile'), asyncHandler(uploadDatabase));
router.get('/', asyncHandler(getDatabases));
router.get('/:id', asyncHandler(getDatabaseById));
router.get('/:id/statistics', asyncHandler(getDatabaseStatistics));
router.post('/:id/assign', asyncHandler(assignClientsToManagers));
router.delete('/:id', asyncHandler(deleteDatabase));

export default router;
