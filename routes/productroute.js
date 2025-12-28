const express = require('express')
const router = express.Router();
const productcontroller = require('./../controllers/productcontroller');


router.route('/createproduct')
.post(productcontroller.createProduct)

router.route('/category')
.get(productcontroller.getAllCategories)
router.route('/getAllproduct')
.get(productcontroller.getAllproduct)
router.route('/getlatestproduct')
.get(productcontroller.getLatestproduct)

router.route('/filter')
.get(productcontroller.getFilteredProducts)

router.route('/filterproduct')
.get(productcontroller.getFilteredProducts)



router.route('/:id')
.get(productcontroller.getProductById)
.patch(productcontroller.updateProduct)
.delete(productcontroller.deleteProduct)









  module.exports = router;
// 684683369c564a4d0502dbfd