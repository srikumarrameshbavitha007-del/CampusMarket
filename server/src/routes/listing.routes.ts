import { Router } from 'express';
import * as listingController from '../controllers/listing.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';
import { uploadListingImage } from '../middleware/upload.middleware.ts';

const router = Router();

router.get('/', listingController.listAll);
router.get('/highlights', listingController.getHighlights);
router.get('/my', authenticate, listingController.listMine);
router.get('/:id', listingController.getOne);

router.post(
  '/',
  authenticate,
  uploadListingImage.single('image'),
  listingController.create
);
router.put(
  '/:id',
  authenticate,
  uploadListingImage.single('image'),
  listingController.update
);
router.patch('/:id/status', authenticate, listingController.updateStatus);
router.delete('/:id', authenticate, listingController.remove);

export default router;
