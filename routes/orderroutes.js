const express = require('express');
const router = express.Router();
const orderController = require('./../controllers/ordercontroller')

const authController = require('../controllers/authController'); // assuming you have JWT middleware

router.use(authController.protect);


// Create order from cart (user only)
router.post('/create',  orderController.createOrderFromCart);
router.get('/getallorder',  authController.restrictTo('admin'),orderController.getAllOrders);

module.exports = router;