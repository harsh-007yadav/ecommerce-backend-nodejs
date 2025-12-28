const express = require('express');
const userController = require('../controllers/usercontroller');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/alluser', authController.protect, authController.restrictTo('admin'), userController.getallUsers);
router
  .route('/:id')
  .get(authController.protect, userController.getUserbyID)
  .delete(authController.protect, authController.restrictTo('admin'), userController.deleteUser);

module.exports = router;
