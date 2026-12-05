import { Router } from 'express';
import { PassingLogsController } from './passing-logs.controller.js';
import { authMiddleware, requireRole } from '../../middleware/auth.middleware.js';
import { uploadRiderMovementDocuments } from '../../middleware/upload.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/dubai-entries', PassingLogsController.listDubai);
router.post(
    '/dubai-entries',
    requireRole('super_admin', 'admin', 'store_manager', 'inventory_manager', 'staff'),
    PassingLogsController.createDubai
);

router.get('/rider-movements', PassingLogsController.listRiderMovements);
router.get('/rider-movements/:id', PassingLogsController.getRiderMovementById);
router.delete(
    '/rider-movements/:id',
    requireRole('super_admin', 'admin', 'store_manager'),
    PassingLogsController.deleteRiderMovement
);
router.get('/rider-movements/:id/documents/:kind', PassingLogsController.getRiderMovementDocument);
router.post(
    '/rider-movements',
    requireRole('super_admin', 'admin', 'store_manager', 'inventory_manager', 'staff'),
    uploadRiderMovementDocuments,
    PassingLogsController.createRiderMovement
);

export const passingLogsRoutes = router;
