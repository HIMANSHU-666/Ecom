const express = require('express');
const router = express.Router();
const {
  getSellerProducts,
  getSellerOrders,
  updateOrderStatus,
  getSellerDashboard,
} = require('../controllers/sellerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('seller', 'admin'));

router.get('/dashboard', getSellerDashboard);
router.get('/products', getSellerProducts);
router.get('/orders', getSellerOrders);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router;
