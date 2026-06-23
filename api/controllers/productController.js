const Product = require('../models/Product');
const Stock = require('../models/stock');
const axios = require('axios');
const Store = require('../models/Store');


const revalidateStore = async (subdomain) => {
    try {
        await axios.post('https://next-jade-beta.vercel.app/api/revalidate', {
            "secret": "MY_SECRET_KEY_123",
            "tag": `products-${subdomain}`
        });
    } catch (e) {
        console.error("Revalidation Error:", e.message);
    }
};


// ─── Helpers ────────────────────────────────────────────────────────────────

const makeKey = (attrs) =>
    Object.entries(attrs)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join("|");


// ─── توليد الـ stocks ────────────────────────────────────────────────────────
// Offers لا تُولّد أي stock — مخصصة فقط للكمية/التوصيل المجاني
// Variants و Bundles مستقلان تماماً، يمكن أن يتعايشا في نفس المنتج

const generateStocks = async (product) => {
    const stocks = [];
    const base = {
        storeId:   product.store,
        productId: product._id,
        buyPrice:  0,
        quantity:  0
    };

    let hasVariants = false;

    // ── Variants ──────────────────────────────────────────────────────────
    if (product.variantMatrix?.length > 0) {
        hasVariants = true;
        for (const variant of product.variantMatrix) {
            const attrs = Object.fromEntries(variant.attributes);
            const key = makeKey(attrs);

            stocks.push({
                ...base,
                type:       "variant",
                variantKey: key,
                attributes: attrs,
                bundleRef:  null,
                // سعر خاص بالـ variant إن وُجد، وإلا سعر المنتج الأساسي
                sellPrice:  variant.price ?? product.price
            });
        }
    }

    // ── Bundles ───────────────────────────────────────────────────────────
    if (product.Bundles?.length > 0) {
        for (const bundle of product.Bundles) {
            stocks.push({
                ...base,
                type:       "bundle",
                variantKey: `bundle:${bundle.id}`,
                attributes: {},
                bundleRef:  String(bundle.id),
                sellPrice:  Number(bundle.price) || 0
            });
        }
    }

    // ── Simple ────────────────────────────────────────────────────────────
    // فقط إذا لا variants — المنتج الأساسي يحتاج stock مستقل دائماً
    // (حتى لو عنده bundles، لأن الزبون قد يطلب المنتج وحده)
    if (!hasVariants) {
        stocks.push({
            ...base,
            type:       "simple",
            variantKey: "simple",
            attributes: {},
            bundleRef:  null,
            sellPrice:  product.price
        });
    }

    if (stocks.length > 0) {
        await Stock.insertMany(stocks, { ordered: false });
    }
};


// ─── مزامنة السعر: Product → Stock ──────────────────────────────────────────
// عند تعديل سعر variant أو bundle من صفحة المنتج، ننعكس على الـ stock المطابق

const syncPricesToStocks = async (product) => {
    const ops = [];

    // Variants
    if (product.variantMatrix?.length > 0) {
        for (const variant of product.variantMatrix) {
            if (variant.price == null) continue; // لا سعر خاص — تجاهل

            const attrs = Object.fromEntries(variant.attributes);
            const key = makeKey(attrs);

            ops.push({
                updateOne: {
                    filter: { productId: product._id, variantKey: key },
                    update: { sellPrice: variant.price }
                }
            });
        }
    }

    // Bundles — السعر إجباري دائماً (price: required في الـ schema)
    if (product.Bundles?.length > 0) {
        for (const bundle of product.Bundles) {
            ops.push({
                updateOne: {
                    filter: { productId: product._id, variantKey: `bundle:${bundle.id}` },
                    update: { sellPrice: Number(bundle.price) || 0 }
                }
            });
        }
    }

    if (ops.length > 0) {
        await Stock.bulkWrite(ops);
    }
};


exports.getall = async (req, res) => {
    try {
        const products = await Product.find()
        res.json({ good: true, length: products.length, result: products });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};

exports.getMyProducts = async (req, res) => {
    try {
        const products = await Product.find({ store: req.params.id }).sort({ createdAt: -1 });
        res.json({ good: true, length: products.length, result: products });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.createProduct = async (req, res) => {
    try {
        const newProduct = await Product.create({ ...req.body });

        await generateStocks(newProduct);

        revalidateStore(req.body.subdomain);
        res.status(201).json({ good: true, result: newProduct });

    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id },
            req.body,
            { new: true }
        );

        if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

        const matrixChanged  = req.body.variantMatrix !== undefined;
        const bundlesChanged = req.body.Bundles !== undefined;
        const hasStocks = await Stock.findOne({ productId: product._id });
         
        if (matrixChanged || bundlesChanged || !hasStocks) {
            // إعادة بناء كاملة عند تغيير البنية (إضافة/حذف variant أو bundle)
            await Stock.deleteMany({ productId: product._id });
            await generateStocks(product);
        } else {
            // لا تغيير في البنية — فقط مزامنة الأسعار الخاصة إن وُجدت
            await syncPricesToStocks(product);
        }

        revalidateStore(req.body.subdomain);
        res.status(200).json({ good: true, result: product });

    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({ _id: req.params.id });
        if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

        await Stock.deleteMany({ productId: product._id });

        const store = await Store.findById(product.store);
        revalidateStore(store.domain);

        res.status(200).json({ good: true, message: "تم الحذف" });

    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.incrementVisit = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        res.status(200).json({ good: true, result: product });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports.generateStocks = generateStocks;
module.exports.syncPricesToStocks = syncPricesToStocks;