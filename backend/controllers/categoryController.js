const Category = require('../models/Category');
const { AppError } = require('../utils/errorHandler');

// @desc    Get all categories
// @route   GET /api/categories
exports.getCategories = async (req, res, next) => {
  const categories = await Category.find({ isActive: true })
    .populate('parent', 'name slug')
    .sort('name');

  res.status(200).json({
    success: true,
    count: categories.length,
    categories,
  });
};

// @desc    Get single category
// @route   GET /api/categories/:id
exports.getCategory = async (req, res, next) => {
  const category = await Category.findById(req.params.id).populate('parent', 'name slug');

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    success: true,
    category,
  });
};

// @desc    Create category (admin)
// @route   POST /api/categories
exports.createCategory = async (req, res, next) => {
  if (req.file) {
    req.body.image = `/uploads/${req.file.filename}`;
  }

  const category = await Category.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    category,
  });
};

// @desc    Update category (admin)
// @route   PUT /api/categories/:id
exports.updateCategory = async (req, res, next) => {
  if (req.file) {
    req.body.image = `/uploads/${req.file.filename}`;
  }

  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    category,
  });
};

// @desc    Delete category (admin)
// @route   DELETE /api/categories/:id
exports.deleteCategory = async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  await Category.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
};
