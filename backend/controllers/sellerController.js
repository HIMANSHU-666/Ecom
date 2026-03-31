const Product = require('../models/Product');
const Order = require('../models/Order');
const { AppError } = require('../utils/errorHandler');

// @desc    Get seller's products
// @route   GET /api/seller/products
exports.getSellerProducts = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = { seller: req.user._id };
  if (req.query.status === 'approved') filter.isApproved = true;
  if (req.query.status === 'pending') filter.isApproved = false;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .populate('category', 'name slug');

  res.status(200).json({
    success: true,
    count: products.length,
    totalProducts: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    products,
  });
};

// @desc    Get seller orders (orders containing seller's products)
// @route   GET /api/seller/orders
exports.getSellerOrders = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = { 'items.seller': req.user._id };
  if (req.query.status) {
    filter.orderStatus = req.query.status;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .populate('user', 'name email')
    .populate('items.product', 'name images');

  res.status(200).json({
    success: true,
    count: orders.length,
    totalOrders: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    orders,
  });
};

// @desc    Update order status (seller)
// @route   PUT /api/seller/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  const { status, trackingNumber } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  // Verify seller has items in this order
  const hasSellerItems = order.items.some(
    (item) => item.seller.toString() === req.user._id.toString()
  );
  if (!hasSellerItems) {
    return next(new AppError('Not authorized to update this order', 403));
  }

  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: ['returned'],
  };

  if (!validTransitions[order.orderStatus] || !validTransitions[order.orderStatus].includes(status)) {
    return next(new AppError(`Cannot transition from ${order.orderStatus} to ${status}`, 400));
  }

  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') order.deliveredAt = Date.now();
  if (status === 'cancelled') {
    order.cancelledAt = Date.now();
    order.cancelReason = req.body.reason || 'Cancelled by seller';
    // Restore stock
    for (const item of order.items) {
      if (item.seller.toString() === req.user._id.toString()) {
        const Product = require('../models/Product');
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, sold: -item.quantity },
        });
      }
    }
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${status}`,
    order,
  });
};

// @desc    Seller dashboard stats
// @route   GET /api/seller/dashboard
exports.getSellerDashboard = async (req, res, next) => {
  const sellerId = req.user._id;

  const totalProducts = await Product.countDocuments({ seller: sellerId });
  const approvedProducts = await Product.countDocuments({ seller: sellerId, isApproved: true });
  const pendingProducts = await Product.countDocuments({ seller: sellerId, isApproved: false });

  const orders = await Order.find({ 'items.seller': sellerId });
  const totalOrders = orders.length;

  let totalRevenue = 0;
  let pendingOrders = 0;
  let deliveredOrders = 0;

  orders.forEach((order) => {
    const sellerItems = order.items.filter((item) => item.seller.toString() === sellerId.toString());
    const orderRevenue = sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalRevenue += orderRevenue;

    if (order.orderStatus === 'pending' || order.orderStatus === 'confirmed') pendingOrders++;
    if (order.orderStatus === 'delivered') deliveredOrders++;
  });

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        'items.seller': sellerId,
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    { $unwind: '$items' },
    { $match: { 'items.seller': sellerId } },
    {
      $group: {
        _id: {
          month: { $month: '$createdAt' },
          year: { $year: '$createdAt' },
        },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.status(200).json({
    success: true,
    dashboard: {
      totalProducts,
      approvedProducts,
      pendingProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue,
      monthlyRevenue,
    },
  });
};
