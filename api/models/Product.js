const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    store: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Store'
    },
    showTimer: {
        type: Boolean,
        default: false
    },

    name: { type: String, required: true },
    subTitel: String,
    price: { type: Number, required: true },
    Oldprice: Number,
    ShortDescription: String,
    Description: String,
    tags: [],
    note: String,

    show: { type: Boolean, default: true },
    type: String,

    // images and veraints
    images: [],
    LadingPages: [],
    LadingPagesPlace: { type: Boolean, default: false },
    colorOpions: [],
    sizeOpions: [],
    moreOpions: [],

    // العروض — كمية / توصيل مجاني فقط، لا تأثير على المخزون
    Offers: [],
    mustShoseOffer: { type: Boolean, default: false },

    // managment
    visitsCount: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },

    isdegitalproduct: { type: Boolean, default: false },

    IntentionToLeave: {
        active: { type: Boolean, default: false },
        freedelevry: { type: Boolean, default: false },
        type: { type: String, default: "" },
        typeOfOffer: { type: String, default: "" },
        timeToShow: { type: Number, default: 0 },
        descountPrice: { type: Number, default: 0 }
    },

    // عرض ما بعد الشراء — يُقترح منتج حقيقي آخر فور إرسال الطلب
    // مستقل تماماً عن IntentionToLeave وعن Bundles
    PostPurchaseUpsell: {
        active:          { type: Boolean, default: false },
        productRef:      { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
        discountPrice:   { type: Number, default: 0 },   // السعر الذي يدفعه الزبون مقابل المنتج الإضافي
        title:           { type: String, default: "" },   // عنوان مخصص للعرض، مثال: "أضف هذا بخصم خاص!"
        image:            { type: String, default: "" } 
        
    },

    // الـ matrix — كل combination ممكن أن يحمل سعراً خاصاً به
    variantMatrix: [
        {
            attributes: {
                type: Map,
                of: String
            },
            price: { type: Number, default: null }
            // null = يستخدم سعر المنتج الأساسي
            // رقم  = سعر خاص بهذا الـ variant، يظهر للزبون مباشرة بدون استدعاء إضافي
        }
    ],

    // Bundles — تجميعات مستقلة (منتج + إضافة)، تُنشأ مع المنتج ولها مخزون خاص
    Bundles: [
        {
            id: { type: Number, required: true },
            name: { type: String, required: true },   // "محفظة + مقلمة"
            price: { type: Number, required: true },   // السعر الإجمالي للباقة
            items: [{ type: String }]                  // وصف نصي للمحتويات
        }
    ]

}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);