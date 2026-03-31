const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const { AppError } = require('../utils/errorHandler');

// ============ USER MANAGEMENT ============

// @desc    Get all users
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .select('-refreshToken');

  res.status(200).json({
    success: true,
    count: users.length,
    totalUsers: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    users,
  });
};

// @desc    Get single user
// @route   GET /api/admin/users/:id
exports.getUser = async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-refreshToken');
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  const { role } = req.body;

  if (!['user', 'seller', 'admin'].includes(role)) {
    return next(new AppError('Invalid role', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  ).select('-refreshToken');

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    message: `User role updated to ${role}`,
    user,
  });
};

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
exports.toggleBlockUser = async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (user.role === 'admin') {
    return next(new AppError('Cannot block admin users', 400));
  }

  user.isBlocked = !user.isBlocked;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: user.isBlocked ? 'User blocked' : 'User unblocked',
    user,
  });
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (user.role === 'admin') {
    return next(new AppError('Cannot delete admin users', 400));
  }

  await User.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
};

// ============ PRODUCT MANAGEMENT ============

// @desc    Get all products (admin - including unapproved)
// @route   GET /api/admin/products
exports.getAllProducts = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.approved === 'true') filter.isApproved = true;
  if (req.query.approved === 'false') filter.isApproved = false;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { brand: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .populate('category', 'name')
    .populate('seller', 'name storeName email');

  res.status(200).json({
    success: true,
    count: products.length,
    totalProducts: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    products,
  });
};

// @desc    Approve/Reject product
// @route   PUT /api/admin/products/:id/approve
exports.approveProduct = async (req, res, next) => {
  const { approved } = req.body;

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isApproved: approved },
    { new: true }
  ).populate('seller', 'name storeName');

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    message: approved ? 'Product approved' : 'Product rejected',
    product,
  });
};

// @desc    Toggle featured product
// @route   PUT /api/admin/products/:id/featured
exports.toggleFeatured = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  product.isFeatured = !product.isFeatured;
  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: product.isFeatured ? 'Product marked as featured' : 'Product removed from featured',
    product,
  });
};

// ============ ORDER MANAGEMENT ============

// @desc    Get all orders
// @route   GET /api/admin/orders
exports.getAllOrders = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .populate('user', 'name email')
    .populate('items.seller', 'name storeName');

  res.status(200).json({
    success: true,
    count: orders.length,
    totalOrders: total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    orders,
  });
};

// @desc    Update order status (admin)
// @route   PUT /api/admin/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  const { status, trackingNumber } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') {
    order.deliveredAt = Date.now();
    order.isPaid = true;
    order.paidAt = Date.now();
  }
  if (status === 'cancelled') {
    order.cancelledAt = Date.now();
    order.cancelReason = req.body.reason || 'Cancelled by admin';
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${status}`,
    order,
  });
};

// ============ DASHBOARD ============

// @desc    Admin dashboard stats
// @route   GET /api/admin/dashboard
exports.getDashboard = async (req, res, next) => {
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalSellers = await User.countDocuments({ role: 'seller' });
  const totalProducts = await Product.countDocuments();
  const approvedProducts = await Product.countDocuments({ isApproved: true });
  const pendingProducts = await Product.countDocuments({ isApproved: false });
  const totalOrders = await Order.countDocuments();

  // Revenue
  const revenueResult = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'cancelled' } } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
  ]);
  const totalRevenue = revenueResult[0]?.totalRevenue || 0;

  // Orders by status
  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  // Monthly revenue (last 12 months)
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const monthlyRevenue = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: twelveMonthsAgo },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: '$createdAt' },
          year: { $year: '$createdAt' },
        },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Recent orders
  const recentOrders = await Order.find()
    .sort('-createdAt')
    .limit(5)
    .populate('user', 'name email');

  // New users (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const newUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

  res.status(200).json({
    success: true,
    dashboard: {
      totalUsers,
      totalSellers,
      totalProducts,
      approvedProducts,
      pendingProducts,
      totalOrders,
      totalRevenue,
      ordersByStatus,
      monthlyRevenue,
      recentOrders,
      newUsers,
    },
  });
};
