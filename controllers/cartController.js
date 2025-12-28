const Cart = require('../models/cartModel');
const Product = require('../models/productmodel');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const CustomError = require('../utils/CustomError');

// 1. Get user's cart
exports.getCart = asyncErrorHandler(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart) {
    return res.status(200).json({ status: 'success', data: { cart: { items: [] } } });
  }

  res.status(200).json({
    status: 'success',
    data: { cart }
  });
});

// 2. Add item to cart
exports.addToCart = asyncErrorHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const userId = req.user._id;

  let cart = await Cart.findOne({ user: userId });

  // If no cart, create new
  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity }]
    });
  } else {
    const index = cart.items.findIndex(item => item.product.toString() === productId);

    if (index > -1) {
      cart.items[index].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
  }

  res.status(200).json({
    status: 'success',
    data: { cart }
  });
});

// 3. Update item quantity
exports.updateItemQuantity = asyncErrorHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) return next(new CustomError('Cart not found', 404));

  const index = cart.items.findIndex(item => item.product.toString() === productId);
  if (index === -1) return next(new CustomError('Product not in cart', 404));

  cart.items[index].quantity = quantity;
  await cart.save();

  res.status(200).json({
    
    
    status: 'success',
    data: { cart }
  });
});

// 4. Remove item from cart
exports.removeItem = asyncErrorHandler(async (req, res, next) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) return next(new CustomError('Cart not found', 404));

  cart.items = cart.items.filter(item => item.product.toString() !== productId);
  await cart.save();

  res.status(200).json({
    status: 'success',
    data: { cart }
  });
});
