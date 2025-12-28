const nodecache = require('../utils/cache');
const product = require('./../models/productmodel');
const asyncErrorHandler = require('./../utils/asyncErrorHandler');
const CustomError = require('./../utils/CustomError');

exports.createProduct = asyncErrorHandler(async (req, res, next) => {
  const newProduct = await product.create(req.body);

  nodecache.flushAll(); // Clear cache after creation

  res.status(200).json({
    status: 'success',
    data: { newProduct },
  });
});

exports.getAllCategories = asyncErrorHandler(async (req, res, next) => {
  let categories;

  if (nodecache.has('categories')) {
    categories = JSON.parse(nodecache.get('categories'));
  } else {
    categories = await product.distinct('category');
    nodecache.set('categories', JSON.stringify(categories));
  }

  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: { categories },
  });
});

exports.getAllproduct = asyncErrorHandler(async (req, res, next) => {
  let products;

  if (nodecache.has('all-products')) {
    products = JSON.parse(nodecache.get('all-products'));
  } else {
    products = await product.find();
    nodecache.set('all-products', JSON.stringify(products));
  }

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: { products },
  });
});

exports.getLatestproduct = asyncErrorHandler(async (req, res, next) => {
  let products;

  if (nodecache.has('latest-product')) {
    products = JSON.parse(nodecache.get('latest-product'));
  } else {
    products = await product.find({}).sort({ createdAt: -1 }).limit(5);
    nodecache.set('latest-product', JSON.stringify(products));
  }

  res.status(200).json({
    status: 'success',
    data: { products },
  });
});

exports.getFilteredProducts = asyncErrorHandler(async (req, res, next) => {
  const { category, brand, search, page, price } = req.query;

  const pageNumber = parseInt(page) || 1;
  const limitNumber = req.query.limit ? parseInt(req.query.limit) : 10;
  const skip = (pageNumber - 1) * limitNumber;

  let filter = {};

  if (category) filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
  if (brand) filter.brand = { $regex: new RegExp(`^${brand}$`, 'i') };
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (price) filter.price = { $lte: parseInt(price) };

  const cacheKey = `filtered-${JSON.stringify(req.query)}`;
  if (nodecache.has(cacheKey)) {
    const cached = JSON.parse(nodecache.get(cacheKey));
    return res.status(200).json(cached);
  }

  const products = await product.find(filter).skip(skip).limit(limitNumber);
  const totalProducts = await product.countDocuments(filter);

  const result = {
    status: 'success',
    results: products.length,
    currentPage: pageNumber,
    totalPages: Math.ceil(totalProducts / limitNumber),
    totalProducts,
    data: { products },
  };

  nodecache.set(cacheKey, JSON.stringify(result));

  res.status(200).json(result);
});

exports.getProductById = asyncErrorHandler(async (req, res, next) => {
  const productId = req.params.id;

  if (nodecache.has(`product-${productId}`)) {
    const cached = JSON.parse(nodecache.get(`product-${productId}`));
    return res.status(200).json({
      status: 'success',
      data: { product: cached },
    });
  }

  const foundProduct = await product.findById(productId);

  if (!foundProduct) {
    return next(new CustomError('No product found with that ID', 404));
  }

  nodecache.set(`product-${productId}`, JSON.stringify(foundProduct));

  res.status(200).json({
    status: 'success',
    data: { product: foundProduct },
  });
});

exports.updateProduct = asyncErrorHandler(async (req, res, next) => {
  const productId = req.params.id;

  const updatedProduct = await product.findByIdAndUpdate(productId, req.body, {
    new: true,
    runValidators: true,
  });

  if (!updatedProduct) {
    return next(new CustomError('No product found with that ID', 404));
  }

  nodecache.flushAll(); // Clear cache after update

  res.status(200).json({
    status: 'success',
    data: { product: updatedProduct },
  });
});

exports.deleteProduct = asyncErrorHandler(async (req, res, next) => {
  const productId = req.params.id;

  const deletedProduct = await product.findByIdAndDelete(productId);

  if (!deletedProduct) {
    return next(new CustomError('No product found with that ID', 404));
  }

  nodecache.flushAll(); // Clear cache after deletion

  res.status(204).json({
    status: 'success',
    data: null,
  });
});
