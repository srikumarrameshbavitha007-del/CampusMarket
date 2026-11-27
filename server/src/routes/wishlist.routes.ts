import { Router } from 'express';
import * as wishlistController from '../controllers/wishlist.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';

const router = Router();

router.use(authenticate);

router.get('/', wishlistController.getWishlist);
router.get('/ids', wishlistController.getWishlistIds);
router.post('/:listingId', wishlistController.saveListing);
router.delete('/:listingId', wishlistController.unsaveListing);

export default router;
