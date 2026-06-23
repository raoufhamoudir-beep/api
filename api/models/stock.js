const mongoose = require('mongoose');

const StockSchema = new mongoose.Schema({
    storeId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },

    type: {
        type: String,
        enum: ["simple", "variant", "bundle"],
        required: true
    },

    // مفتاح فريد للـ lookup السريع عند الطلب
    variantKey: { type: String, required: true },
    // "simple" | "color:أحمر|size:42" | "bundle:1234567890"

    // الأبعاد الفعلية — فارغة للـ simple والـ bundle
    attributes: {
        type: Map,
        of: String,
        default: {}
    },

    // للـ bundles فقط — يشير إلى Bundle.id داخل المنتج
    bundleRef: { type: String, default: null },

    buyPrice:  { type: Number, default: 0 },
    sellPrice: { type: Number, default: 0 },
    quantity:  { type: Number, default: 0 },

}, { timestamps: true });

// index مركب لمنع التكرار + سرعة الاستعلام
StockSchema.index({ productId: 1, variantKey: 1 }, { unique: true });

module.exports = mongoose.model('Stock', StockSchema);