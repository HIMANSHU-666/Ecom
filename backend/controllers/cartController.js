const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { AppError } = require('../utils/errorHandler');

// @desc    Get user cart
// @route   GET /api/cart
exports.getCart = async (req, res, next) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name images price stock slug');

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  res.status(200).json({
    success: true,
    cart,
  });
};

// @desc    Add item to cart
// @route   POST /api/cart
exports.addToCart = async (req, res, next) => {
  const { productId, quantity = 1, variant = '' } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.stock < quantity) {
    return next(new AppError('Insufficient stock', 400));
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId && item.variant === variant
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product: productId,
      quantity,
      variant,
      price: product.price,
    });
  }

  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock slug');

  res.status(200).json({
    success: true,
    message: 'Item added to cart',
    cart,
  });
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
exports.updateCartItem = async (req, res, next) => {
  const { quantity } = req.body;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    return next(new AppError('Item not found in cart', 404));
  }

  const product = await Product.findById(item.product);
  if (product && product.stock < quantity) {
    return next(new AppError('Insufficient stock', 400));
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock slug');

  res.status(200).json({
    success: true,
    message: 'Cart updated',
    cart,
  });
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
exports.removeFromCart = async (req, res, next) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('items.product', 'name images price stock slug');

  res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    cart,
  });
};

// @desc    Clear cart
// @route   DELETE /api/cart
exports.clearCart = async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.status(200).json({
    success: true,
    message: 'Cart cleared',
  });
};
