const mongoose = require('mongoose')
const { required } = require('nodemon/lib/config')

const productSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true, 'please provide the product name ']

    },
    description:{
        type:String,
        required:[true, 'please provide product decripiton']
    },
    price:{
        type: Number,
        required:[ true, ' please provide product price ']

    },
    category:{
        type:String,
        required:[true, 'please provide the product category']

    },
    brand:{
        type: String,
        default:'No brand'
    },
    stock:{
        type:Number,
        required:[ true, 'please provide product stock'],
        default:0,
        maxlength: [5, ' stock cannot exceed 9999']

    },
    raitngs:{
        type:Number,
        default: 0
    },
    numofreviews:{
        type: Number,
        default: 0,
    },
    createdAt: {
    type: Date,
    default: Date.now,
  },

});

const product = mongoose.model('product', productSchema)

module.exports = product;