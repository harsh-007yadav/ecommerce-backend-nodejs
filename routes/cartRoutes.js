const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authController = require('../controllers/authController'); // assuming you have JWT middleware

router.use(authController.protect); // all routes below require login

router.get('/', cartController.getCart);
router.post('/add', cartController.addToCart);
router.patch('/update', cartController.updateItemQuantity);
router.delete('/remove/:productId', cartController.removeItem);

module.exports = router;
