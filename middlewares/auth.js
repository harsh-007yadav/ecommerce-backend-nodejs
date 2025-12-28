const User = require('../models/usermodel');
const CustomError = require('../utils/CustomError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');

// Middleware to restrict route to admin only
exports.adminOnly = asyncErrorHandler(async (req, res, next) => {
  const userId = req.query.id; // Use req.user.id if JWT middleware is set up

  if (!userId) {
    return next(new CustomError('Please log in first.', 401));
  }

  const user = await User.findById(userId);
  if (!user) {
    return next(new CustomError('Invalid user ID.', 400));
  }

  if (user.role !== 'admin') {
    return next(new CustomError('Access denied. Admins only.', 403));
  }

  next();
});


