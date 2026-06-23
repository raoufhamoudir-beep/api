const mongoose = require('mongoose');

 

const storeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
        index: true
    },
     logo: {
        type: String,
        default: "https://i.ibb.co/JwzSDFw5/logo.png"
    },
    storeName: {
        type: String,
        required: true,
        trim: true
    },
    language: {
        type: String,
        default: "ar"
    },
    enableBureau: {
        type: Boolean,
        default: true
    },
    categories: [],
    domain: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    faqs: [],

    deliveryCompany: {
        name: String,
        key: String,
        token: String
    },
    contacts: {
        phone: String,
        instagram: String,
        tiktok: String,
        facebook: String,
        whatsapp: String
    },
    header: {
      WhatsApp: { type: Boolean, default: true },
        name: { type: Boolean, default: true },
        logo: { type: Boolean, default: true },
        headerColor: { type: String, default: "#ffffff" },
        textColor: { type: String, default: "#000000" },
        barColor: { type: String, default: "#000000" }
    },
    thanks: {
        img: { type: Boolean, default: true },
        title: { type: Boolean, default: true },
        about: { type: Boolean, default: true },
        homeButton: { type: Boolean, default: true },
        phone: { type: Boolean, default: true },
        media: { type: Boolean, default: true },
        titleText: { type: String, default: "شكرا لثقتكم" },
        aboutText: { type: String, default: "سوف نتواصل معكم قريبا لتأكيد طلبكم" }
    },
    mainColor: { type: String, default: "#000000" },

    facebookPixel: {
        name: String,
        id: { type: String, trim: true }
    },
    tiktokPixel: {
        name: String,
        id: { type: String, trim: true }
    },
    shopbasket: {
        type: Boolean,
        default: false
    },
     showphone: {
        type: Boolean,
        default: false
       
    },
    OnboardingTracker: {
        isSeeWebsite: { type: Boolean, default: false },
        isAddProduct: { type: Boolean, default: false },
        isAddLogo: { type: Boolean, default: false }
    },
    ProductCardType: { type: String, default: "A" },
    CategoryCardType: { type: String, default: "A" },
    type: { type: String, default: "other" },
    googleSheetsConfig: {
        clientEmail: String,
        privateKey: String,
        Activate: { type: Boolean, default: false },
        spreadsheetId: String
    },
    blockfakeorders: { type: Boolean, default: false },
   hero: {
    Activate: { type: Boolean, default: false },

    // ── المحتوى ──────────────────────────────
    title:   { type: String, default: "مرحبا بكم في متجرنا" },
    des:     { type: String, default: "هنا ستجد كل ما تحتاجه من منتجات بأسعار ممتازة وتوصيل سريع" },

    // ── الوسائط ──────────────────────────────
    // صورة واحدة → ثابتة | أكثر من صورة → slideshow تلقائي
    images: [],

    // ── الشكل ────────────────────────────────
    style: { type: String, default: "default" },
    // default   → صورة/gradient كاملة + نص فوقها
    // split     → نص يمين + صورة يسار (RTL aware)
    // minimal   → gradient فقط، تايبوغرافي نظيف بدون صورة
    // cinematic → صورة fullscreen + overlay كثيف + نص دراماتيكي
    // banner    → شريط أفقي قصير، مناسب للعروض
    // showcase  → gradient + صورة المنتج تطفو كبطاقة

    size: { type: String, default: "medium" },
    // small | medium | large | fullscreen

    textAlign: { type: String, default: "center" },
    // center | start | end

    // ── الألوان ──────────────────────────────
    color:     { type: String, default: "#ffffff" }, // خلفية بدون صورة
    textColor: { type: String, default: "#ffffff" }, // لون العنوان والوصف

    // ── الـ Overlay (فوق الصور) ─────────────
    overlay:        { type: Boolean, default: true },
    overlayOpacity: { type: Number,  default: 40 },  // 0–100

    // ── Slideshow (يُفعَّل تلقائياً إذا images.length > 1) ──
    autoplay: { type: Boolean, default: true },
    interval: { type: Number,  default: 4000 }, // milliseconds

    // ── زر الـ CTA ───────────────────────────
    cta: {
        show:     { type: Boolean, default: false },
        text:     { type: String,  default: "تسوق الآن" },
        style:    { type: String,  default: "filled" }, // filled | outline | ghost
        scrollTo: { type: String,  default: "products" } // id العنصر اللي يسكرول إليه
    }
},
    favoriteProducts : {
         Activate: { type: Boolean, default: false },
         Products: []
    }
}, {
    timestamps: true
});

const Store = mongoose.model('Store', storeSchema);

module.exports = Store;