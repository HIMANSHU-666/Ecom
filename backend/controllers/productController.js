const Product = require('../models/Product');
const { AppError } = require('../utils/errorHandler');
const ApiFeatures = require('../utils/ApiFeatures');

// @desc    Get all products (public - only approved & active)
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  const resultPerPage = 12;

  const baseFilter = { isApproved: true, isActive: true };

  // Category filter
  if (req.query.category) {
    baseFilter.category = req.query.category;
  }

  // Brand filter
  if (req.query.brand) {
    baseFilter.brand = { $regex: req.query.brand, $options: 'i' };
  }

  // Rating filter
  if (req.query.rating) {
    baseFilter.ratingsAverage = { $gte: parseFloat(req.query.rating) };
  }

  const countQuery = Product.find(baseFilter);
  const countFeatures = new ApiFeatures(countQuery, req.query).search().filter();
  const totalProducts = await countFeatures.query.countDocuments();

  const features = new ApiFeatures(Product.find(baseFilter), req.query)
    .search()
    .filter()
    .sort()
    .paginate(resultPerPage);

  const products = await features.query
    .populate('category', 'name slug')
    .populate('seller', 'name storeName');

  const totalPages = Math.ceil(totalProducts / (parseInt(req.query.limit) || resultPerPage));

  res.status(200).json({
    success: true,
    count: products.length,
    totalProducts,
    totalPages,
    currentPage: features.page || 1,
    products,
  });
};

// @desc    Get single product
// @route   GET /api/products/:id
exports.getProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('seller', 'name storeName avatar')
    .populate('reviews.user', 'name avatar');

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
};

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
exports.getProductBySlug = async (req, res, next) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate('category', 'name slug')
    .populate('seller', 'name storeName avatar')
    .populate('reviews.user', 'name avatar');

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
};

// @desc    Create product (seller)
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  req.body.seller = req.user._id;

  if (req.files && req.files.length > 0) {
    req.body.images = req.files.map((file) => `/uploads/${file.filename}`);
  }

  if (req.body.specifications && typeof req.body.specifications === 'string') {
    req.body.specifications = JSON.parse(req.body.specifications);
  }

  if (req.body.variants && typeof req.body.variants === 'string') {
    req.body.variants = JSON.parse(req.body.variants);
  }

  if (req.body.tags && typeof req.body.tags === 'string') {
    req.body.tags = req.body.tags.split(',').map((t) => t.trim());
  }

  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Product created successfully. Pending admin approval.',
    product,
  });
};

// @desc    Update product (seller - own products only)
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this product', 403));
  }

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => `/uploads/${file.filename}`);
    req.body.images = [...(product.images || []), ...newImages];
  }

  if (req.body.specifications && typeof req.body.specifications === 'string') {
    req.body.specifications = JSON.parse(req.body.specifications);
  }

  if (req.body.variants && typeof req.body.variants === 'string') {
    req.body.variants = JSON.parse(req.body.variants);
  }

  if (req.body.tags && typeof req.body.tags === 'string') {
    req.body.tags = req.body.tags.split(',').map((t) => t.trim());
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product,
  });
};

// @desc    Delete product (seller/admin)
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to delete this product', 403));
  }

  await Product.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
};

// @desc    Add/Update review
// @route   POST /api/products/:id/reviews
exports.addReview = async (req, res, next) => {
  const { rating, title, comment } = req.body;

  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  const existingReview = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    existingReview.rating = rating;
    existingReview.title = title;
    existingReview.comment = comment;
  } else {
    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating,
      title,
      comment,
    });
  }

  product.calculateRatings();
  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: existingReview ? 'Review updated' : 'Review added',
    product,
  });
};

// @desc    Delete review
// @route   DELETE /api/products/:id/reviews
exports.deleteReview = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  product.reviews = product.reviews.filter(
    (r) => r.user.toString() !== req.user._id.toString()
  );

  product.calculateRatings();
  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Review deleted',
  });
};

// @desc    Toggle wishlist
// @route   POST /api/products/:id/wishlist
exports.toggleWishlist = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  const index = req.user.wishlist.indexOf(req.params.id);
  if (index > -1) {
    req.user.wishlist.splice(index, 1);
  } else {
    req.user.wishlist.push(req.params.id);
  }

  await req.user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: index > -1 ? 'Removed from wishlist' : 'Added to wishlist',
    wishlist: req.user.wishlist,
  });
};

// @desc    Get featured products
// @route   GET /api/products/featured
exports.getFeaturedProducts = async (req, res, next) => {
  const products = await Product.find({ isFeatured: true, isApproved: true, isActive: true })
    .limit(10)
    .populate('category', 'name slug')
    .populate('seller', 'name storeName');

  res.status(200).json({
    success: true,
    products,
  });
};

// @desc    Get top rated products
// @route   GET /api/products/top-rated
exports.getTopRatedProducts = async (req, res, next) => {
  const products = await Product.find({ isApproved: true, isActive: true })
    .sort({ ratingsAverage: -1 })
    .limit(10)
    .populate('category', 'name slug')
    .populate('seller', 'name storeName');

  res.status(200).json({
    success: true,
    products,
  });
};

// @desc    Get related products
// @route   GET /api/products/:id/related
exports.getRelatedProducts = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isApproved: true,
    isActive: true,
  })
    .limit(8)
    .populate('category', 'name slug')
    .populate('seller', 'name storeName');

  res.status(200).json({
    success: true,
    products: related,
  });
};
