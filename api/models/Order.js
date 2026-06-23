const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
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
    DelevryPrice: Number,
    phone: String,
    state: String,
    city: String,
    stateNumber: String,

    //  about the product
    productData: {},
    checkoutData: [],
    price: Number,
    quantity: {
        type: Number,
        default: 1
    },
    total: Number,
    color: String,
    size: String,

    // ── جديد — لتتبع المخزون بدقة عبر نظام الـ Stock/variantMatrix/Bundles ──
    // لا يؤثر على أي طلب قديم؛ يبقى فارغاً لما قبل هذا التحديث
    variantKey: String,
    bundleId: String,
    bundleName: String,
    bundlePrice: Number,

    // order status
    status: { type: String, default: 'pending' },
    show: { type: Boolean, default: true },

    SendTo: { type: Boolean, default: false },
    home: Boolean,

    offer: Boolean,
    freeDelevry: Boolean,
    offerNmae: String,
    note: String,
    email: String,
    assistant: String,
    assistantId: String,
    assistantNote: String,
    PostPurchaseUpsell: { type: Boolean, default: false }
}, {
    timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);