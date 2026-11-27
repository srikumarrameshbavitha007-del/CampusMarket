import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.ts';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.ts';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', adminController.getStats);
router.get('/listings', adminController.getAllListings);
router.delete('/listings/:id', adminController.deleteListing);
router.get('/users', adminController.getAllUsers);
router.get('/reports', adminController.getReports);
router.patch('/reports/:id/dismiss', adminController.dismissReport);

export default router;
