// controllers/orderController.js
const Order = require('../models/order');
const Cart = require('../models/cartModel');
const Product = require('../models/productmodel');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const CustomError = require('../utils/CustomError');

// Create order from user's cart
exports.createOrderFromCart = asyncErrorHandler(async (req, res, next) => {
  const userId = req.user.id;
  const { shippingAddress } = req.body;

 const cart = await Cart.findOne({ user: userId }).populate('items.product');

if (!cart || cart.items.length === 0) {
  return next(new CustomError('Cart is empty or not found.', 400));
}
  let totalAmount = 0;
  const orderProducts = [];

  for (let item of cart.items ) {
    const product = item.product;
    const quantity = item.quantity;

    if (!product) continue;

    if (product.stock < quantity) {
      return next(new CustomError(`Insufficient stock for product: ${product.name}`, 400));
    }

    // Decrease stock
    product.stock -= quantity;
    await product.save();

    // Add to order
    orderProducts.push({
      product: product._id,
      quantity,
      priceAtTime: product.price
    });

    totalAmount += product.price * quantity;
  }

  // Create order
  const order = await Order.create({
    user: userId,
    products: orderProducts,
    shippingAddress,
    totalAmount
  });

  // Clear cart
  cart.products = [];
  await cart.save();

  res.status(201).json({
    status: 'success',
    message: 'Order placed successfully.',
    data: {
      order
    }
  });
});

exports.getAllOrders = asyncErrorHandler(async (req, res, next) => {
  const orders = await Order.find().populate('user', 'name email').populate('products.product', 'name price');

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: {
      orders
    }
  });
});

// Other controller functions (getMyOrders, getOrderById, etc.) can be added below
