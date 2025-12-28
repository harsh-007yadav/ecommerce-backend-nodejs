const jwt = require('jsonwebtoken');
const User = require('../models/usermodel');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const CustomError = require('../utils/CustomError');

// 🔐 Create JWT Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.SECRET_STR, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// 🔁 Send Token in Response
const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};

// ✅ Signup Controller
exports.signup = asyncErrorHandler(async (req, res, next) => {
  const { name, email, password, confirmPassword, role } = req.body;

  const newUser = await User.create({
    name,
    email,
    password,
    confirmPassword,
    role, // Optional: defaults to 'user'
  });

  sendToken(newUser, 201, res);
});


// ✅ Login Controller
exports.login = asyncErrorHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // 1. Check if email and password exist
  if (!email || !password) {
    return next(new CustomError('Please provide email and password', 400));
  }

  // 2. Check if user exists and password is correct
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePasswordInDB(password, user.password))) {
    return next(new CustomError('Incorrect email or password', 401));
  }

  // 3. Send token
  sendToken(user, 200, res);
});

// ✅ Protect Middleware - Verifies Token and Attaches User
exports.protect = asyncErrorHandler(async (req, res, next) => {
  let token;

  // 1. Get token from headers (Bearer)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new CustomError('You are not logged in! Please login.', 401));
  }

  // 2. Verify token
  const decoded = jwt.verify(token, process.env.SECRET_STR);

  // 3. Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new CustomError('The user belonging to this token no longer exists.', 401));
  }

  // 4. Attach user to request
  req.user = currentUser;
  next();
});

// ✅ Role-Based Restriction Middleware
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new CustomError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};
