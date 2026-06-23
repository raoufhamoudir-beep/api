const Stock = require('../models/stock');
const Product = require('../models/Product');


// ─── مزامنة السعر: Stock → Product ──────────────────────────────────────────
// عند تعديل sellPrice من صفحة المخزون، ننعكس على Product (variantMatrix أو Bundles)
// يشمل النوعين اللذين يُعرض سعرهما مباشرة للزبون في صفحة المنتج

const syncStockToProduct = async (stock) => {
    if (stock.type !== "variant" && stock.type !== "bundle") return;

    const product = await Product.findById(stock.productId);
    if (!product) return;

    if (stock.type === "variant") {
        const attrsObj = Object.fromEntries(stock.attributes);
        const matrix = product.variantMatrix || [];

        const idx = matrix.findIndex((v) => {
            const vAttrs = Object.fromEntries(v.attributes);
            return JSON.stringify(vAttrs) === JSON.stringify(attrsObj);
        });

        if (idx === -1) return;

        matrix[idx].price = stock.sellPrice;
        product.variantMatrix = matrix;
        await product.save();

    } else if (stock.type === "bundle") {
        const bundles = product.Bundles || [];

        const idx = bundles.findIndex((b) => String(b.id) === stock.bundleRef);

        if (idx === -1) return;

        bundles[idx].price = stock.sellPrice;
        product.Bundles = bundles;
        await product.save();
    }
};


// ═══════════════════════════════════════
// GET — كل stocks منتج واحد
// ═══════════════════════════════════════
exports.getProductStocks = async (req, res) => {
    try {
        const stocks = await Stock.find({ productId: req.params.productId })
            .sort({ type: 1, createdAt: 1 });

        res.json({ good: true, length: stocks.length, result: stocks });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════
// GET — كل stocks متجر كامل
// ═══════════════════════════════════════
exports.getStoreStocks = async (req, res) => {
    try {
        const stocks = await Stock.find({ storeId: req.params.storeId })
            .populate('productId', 'name images price')
            .sort({ createdAt: -1 });

        res.json({ good: true, length: stocks.length, result: stocks });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════
// PATCH — تحديث كمية وسعر stock واحد
// ═══════════════════════════════════════
exports.updateStock = async (req, res) => {
    try {
        const { quantity, sellPrice, buyPrice } = req.body;

        const stock = await Stock.findByIdAndUpdate(
            req.params.id,
            {
                ...(quantity  !== undefined && { quantity }),
                ...(sellPrice !== undefined && { sellPrice }),
                ...(buyPrice  !== undefined && { buyPrice })
            },
            { new: true }
        );

        if (!stock) return res.status(404).json({ good: false, message: "Stock غير موجود" });

        if (sellPrice !== undefined) {
            await syncStockToProduct(stock);
        }

        res.json({ good: true, result: stock });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════
// PATCH — تحديث عدة stocks دفعة واحدة (bulk)
// ═══════════════════════════════════════
exports.bulkUpdateStocks = async (req, res) => {
    try {
        const { stocks } = req.body;

        if (!stocks?.length) {
            return res.status(400).json({ good: false, message: "لا توجد بيانات" });
        }

        const operations = stocks.map(s => ({
            updateOne: {
                filter: { _id: s._id },
                update: {
                    ...(s.quantity  !== undefined && { quantity:  s.quantity }),
                    ...(s.sellPrice !== undefined && { sellPrice: s.sellPrice }),
                    ...(s.buyPrice  !== undefined && { buyPrice:  s.buyPrice })
                }
            }
        }));

        await Stock.bulkWrite(operations);

        // مزامنة الأسعار المعدّلة فقط — للـ variants والـ bundles معاً
        const priceChanges = stocks.filter((s) => s.sellPrice !== undefined);
        if (priceChanges.length > 0) {
            const ids = priceChanges.map((s) => s._id);
            const updatedStocks = await Stock.find({
                _id: { $in: ids },
                type: { $in: ["variant", "bundle"] }
            });
            for (const stock of updatedStocks) {
                await syncStockToProduct(stock);
            }
        }

        res.json({ good: true, message: "تم تحديث المخزون" });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════
// DELETE — حذف stock واحد
// ═══════════════════════════════════════
exports.deleteStock = async (req, res) => {
    try {
        const stock = await Stock.findByIdAndDelete(req.params.id);

        if (!stock) return res.status(404).json({ good: false, message: "Stock غير موجود" });

        res.json({ good: true, message: "تم الحذف" });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════
// DELETE — حذف كل stocks منتج
// ═══════════════════════════════════════
exports.deleteProductStocks = async (req, res) => {
    try {
        await Stock.deleteMany({ productId: req.params.productId });

        res.json({ good: true, message: "تم حذف كل stocks المنتج" });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};