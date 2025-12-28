const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// Public auth routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);

module.exports = router;
