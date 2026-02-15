import express from 'express';
import {
  getShopProfile,
  updateShopProfile,
  getShopProducts,
} from '../controllers/shopController.js';
import { protect, shopOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/profile')
  .get(protect, shopOnly, getShopProfile)
  .put(protect, shopOnly, updateShopProfile);
router.get('/products', protect, shopOnly, getShopProducts);

export default router;