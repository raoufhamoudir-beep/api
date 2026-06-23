const mongoose = require('mongoose');
const Stock = require('../models/stock');

// ─── بناء variantKey من attributes — نفس الدالة المستخدمة في الفرونت والـ productController ──
const makeVariantKey = (attrs = {}) => {
    const clean = Object.fromEntries(
        Object.entries(attrs).filter(([, v]) => v)
    );
    if (Object.keys(clean).length === 0) return 'simple';
    return Object.entries(clean)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join('|');
};

// ─── استخراج variantKey من عنصر طلب (يدعم الحالتين: مُرسَل صراحة أو نُعيد بناءه من color/size) ──
const resolveVariantKey = (item) => {
    if (item.variantKey) return item.variantKey;
    return makeVariantKey({ color: item.color, size: item.size });
};

/**
 * خصم كمية من stock معين — تُستخدم عند تأكيد طلب
 * لا تفشل الطلب كاملاً إذا لم يوجد stock مطابق؛ تسجّل تحذيراً فقط
 * (نتجنب كسر الطلبات القديمة بدون matrix/stock مهيّأ)
 */
const decrementStock = async ({ productId, variantKey, bundleRef, quantity }) => {
    console.log('🔍 [decrementStock] استُدعيت بـ:', { productId, variantKey, bundleRef, quantity });
    if (!productId || !quantity) {
        console.log('🔍 [decrementStock] توقفت مبكراً — productId أو quantity مفقود');
        return null;
    }

    const filter = bundleRef
        ? { productId, type: 'bundle', bundleRef: String(bundleRef) }
        : { productId, variantKey: variantKey || 'simple' };

    console.log('🔍 [decrementStock] الفلتر المستخدم:', JSON.stringify(filter));

    const stock = await Stock.findOneAndUpdate(
        filter,
        { $inc: { quantity: -Math.abs(quantity) } },
        { new: true }
    );

    console.log('🔍 [decrementStock] النتيجة:', stock ? `وُجد، الكمية الجديدة: ${stock.quantity}` : 'لم يُوجد أي مستند مطابق');

    if (!stock) {
        console.warn(`⚠️ لم يُعثر على stock مطابق — productId: ${productId}, variantKey: ${variantKey}, bundleRef: ${bundleRef}`);
    }

    return stock;
};

/**
 * إرجاع كمية لـ stock معين — تُستخدم عند إلغاء/فشل طلب
 */
const incrementStock = async ({ productId, variantKey, bundleRef, quantity }) => {
    if (!productId || !quantity) return null;

    const filter = bundleRef
        ? { productId, type: 'bundle', bundleRef: String(bundleRef) }
        : { productId, variantKey: variantKey || 'simple' };

    return Stock.findOneAndUpdate(
        filter,
        { $inc: { quantity: Math.abs(quantity) } },
        { new: true }
    );
};

/**
 * معالجة خصم المخزون لعنصر طلب واحد (منتج أساسي + بانديل إن وُجد)
 * تُستخدم لكل من: الطلب المباشر، عناصر السلة، عنصر الـ upsell
 */
const processOrderItemStock = async (item, direction = 'decrement') => {
    const productId = item.productData?._id || item._id;
    if (!productId) return;

    const op = direction === 'decrement' ? decrementStock : incrementStock;
    const variantKey = resolveVariantKey(item);

    // خصم/إرجاع stock المنتج الأساسي (variant أو simple)
    await op({
        productId,
        variantKey,
        quantity: item.quantity || 1,
    });

    // إذا كان معه bundle — معاملة منفصلة تماماً، كمية ثابتة = 1 لكل bundle مُختار
    // يدعم ثلاثة أشكال محتملة حسب مصدر الطلب:
    //  - الطلب المباشر القديم: bundle: { id, name, price } (متداخل)
    //  - mainItem/CartItem الحديث: bundleId مباشر على مستوى العنصر (مسطّح)
    const bundleId = item.bundleId || item.bundle?.id;
    if (bundleId) {
        await op({
            productId,
            bundleRef: bundleId,
            quantity: 1,
        });
    }
};

/**
 * معالجة خصم/إرجاع المخزون لطلب كامل — يدعم one-product و multiple-products معاً
 */
const processOrderStock = async (order, direction = 'decrement') => {
    console.log('🔍 [processOrderStock] استُدعيت — order.type:', order.type, '| order.productData موجود:', Boolean(order.productData), '| order.checkoutData موجود:', Boolean(order.checkoutData));
    try {
        if (order.type === 'multiple-products' && Array.isArray(order.checkoutData)) {
            console.log('🔍 [processOrderStock] فرع multiple-products — عدد العناصر:', order.checkoutData.length);
            for (const item of order.checkoutData) {
                await processOrderItemStock(item, direction);
            }
        } else if (order.productData) {
            console.log('🔍 [processOrderStock] فرع الطلب المباشر — productData._id:', order.productData._id);
            // الطلب المباشر — productData يحمل بيانات المنتج، وبقية الحقول على مستوى الطلب
            // bundle قد يصل بصيغتين: bundleId مسطّح، أو bundle:{id,...} متداخل (الصيغة القديمة)
            await processOrderItemStock(
                {
                    productData: order.productData,
                    quantity: order.quantity,
                    color: order.color,
                    size: order.size,
                    variantKey: order.variantKey,
                    bundleId: order.bundleId,
                    bundle: order.bundle,
                },
                direction
            );
        } else {
            console.log('🔍 [processOrderStock] ⚠️ لا يطابق أي فرع! type:', order.type, 'productData:', order.productData);
        }
    } catch (err) {
        // لا نكسر إنشاء/تحديث الطلب بسبب فشل تتبع المخزون — نسجّل فقط
        console.error('🔍 [processOrderStock] خطأ فعلي:', err.message, err.stack);
    }
};

module.exports = {
    makeVariantKey,
    resolveVariantKey,
    decrementStock,
    incrementStock,
    processOrderItemStock,
    processOrderStock,
};