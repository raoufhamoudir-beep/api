const mongoose = require('mongoose');

const adorderSchema = new mongoose.Schema({
    store: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Store'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'user'
    },
    type: {
        type: String,
        default: "one-product"
    },
    name: String,
     phone: String,
   status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'cancelled'],
        default: 'pending'
    },

    //  about the product
    productData: {},
    checkoutData: [],
    price: Number,
    code: String,

    // order status
   

   
    note: String,
    email: String,
}, {
    timestamps: true
});

module.exports = mongoose.model('AbOrder', adorderSchema);