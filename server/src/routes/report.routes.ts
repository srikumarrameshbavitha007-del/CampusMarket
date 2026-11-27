import { Router } from 'express';
import * as reportController from '../controllers/report.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';

const router = Router();

router.post('/', authenticate, reportController.submitReport);

export default router;
