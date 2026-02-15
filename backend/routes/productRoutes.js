import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  compareProducts,
} from '../controllers/productController.js';
import { protect, shopOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getProducts).post(protect, shopOnly, createProduct);
router.get('/compare/:name', compareProducts);
router
  .route('/:id')
  .get(getProductById)
  .put(protect, shopOnly, updateProduct)
  .delete(protect, shopOnly, deleteProduct);

export default router;