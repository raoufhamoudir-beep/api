const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { processOrderStock } = require('../utils/stockHelpers');


exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ store: req.params.id }).sort({ createdAt: -1 });
        res.json({ good: true, length: orders.length, result: orders });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.createOrder = async (req, res) => {
    try {

        const storeOwnerId = req.body.user;
        
        

        const user = await User.findById(storeOwnerId);

        if (!user) return res.status(404).json({ message: "التاجر غير موجود" });

        let shouldShow = true;
        let ispaid = user.isPaid;

        if (user.ordersCount > user.maxOrder) {
            shouldShow = false;
            ispaid = false
        }

        const newOrder = await Order.create({
            ...req.body,
            show: shouldShow,
        });

        await User.findByIdAndUpdate(storeOwnerId, { $inc: { ordersCount: 1 }, isPaid: ispaid });

        if (req.body.productData && req.body.productData._id) {
            await Product.findByIdAndUpdate(req.body.productData._id, {
                $inc: { "ordersCount": 1 }
            });
        }

        // ── ⚠️ مؤقت للاختبار فقط ────────────────────────────────────────
        console.log('🔍 [DEBUG] قبل استدعاء processOrderStock — newOrder._id:', newOrder._id, 'type:', newOrder.type, newOrder);
        const { processOrderStock } = require('../utils/stockHelpers');
        await processOrderStock(newOrder, 'decrement');
        console.log('🔍 [DEBUG] بعد استدعاء processOrderStock — انتهى بدون رمي استثناء');

        // نُرجع orderId صراحة — يحتاجه الفرونت لتفعيل شاشة الـ upsell إن وُجدت
        res.status(201).json({ good: true, result: newOrder, orderId: newOrder._id });

    } catch (error) {
        console.log(error.message);

        res.status(500).json({ good: false, message: error.message });
    }
};


exports.createOrderfromdashboard = async (req, res) => {

    try {
        const storeOwnerId = req.body.user;

        const user = await User.findById(storeOwnerId);

        if (!user) return res.status(404).json({ message: "التاجر غير موجود" });

        let shouldShow = true;
        //  free trel  (30 order)
        if (user.ordersCount > 30 && !user.isPaid) {
            shouldShow = false;
        }

        const newOrder = await Order.create({
            ...req.body,
            show: shouldShow,
        });

        await User.findByIdAndUpdate(storeOwnerId, { $inc: { ordersCount: 1 } });

        if (req.body.productData && req.body.productData._id) {
            await Product.findByIdAndUpdate(req.body.productData._id, {
                $inc: { "ordersCount": 1 }
            });
        }

        // نفس المنطق — لا خصم عند الإنشاء، فقط عند "in company"

        res.status(201).json({ good: true, result: newOrder, orderId: newOrder._id });

    } catch (error) {
        console.log(error.message);

        res.status(500).json({ good: false, message: error.message });
    }
};


exports.deleteOrder = async (req, res) => {
    try {

        const newOrder = await Order.findByIdAndDelete(req.params.id)
        res.status(201).json({ good: true, result: newOrder });

    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════════════════════════════════
// تتبع المخزون مرتبط بحالة "in company" حصراً:
//   - الطلب يدخل "in company" لأول مرة (من أي حالة أخرى)  → خصم المخزون
//   - الطلب يخرج من "in company" إلى cancelled/failed       → إرجاع المخزون
//   - أي انتقال آخر بين حالات لا تشمل "in company"          → لا تأثير على المخزون
// ═══════════════════════════════════════════════════════════════════

exports.updateOrder = async (req, res) => {
    try {

        const oldOrder = await Order.findById(req.params.id);
        const newOrder = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });

        if (req.body.about === "status" && oldOrder) {
            const wasInCompany = oldOrder.status === 'in company';
            const isNowInCompany = req.body.status === 'in company';

            // الطلب خرج للمستودع الآن لأول مرة → خصم المخزون
            if (isNowInCompany && !wasInCompany) {
                await processOrderStock(newOrder, 'decrement');
            }

            // كان "in company" وتحوّل لإلغاء/فشل → إرجاع المخزون
            if (wasInCompany && ["cancelled", "failed"].includes(req.body.status)) {
                await processOrderStock(newOrder, 'increment');
            }
        }

        res.status(201).json({ good: true, result: newOrder });

    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


// ═══════════════════════════════════════════════════════════════════
// Post-Purchase Upsell — مسار مخصص ومعزول تماماً
// الطلب الأصلي لا يزال "pending" غالباً (لم يخصم مخزوناً بعد)، لذا الحذف هنا آمن
// نتحقق فقط احتياطاً إن كان قد دخل "in company" بالفعل (حالة نادرة)، ونرجع مخزونه حينها
// ═══════════════════════════════════════════════════════════════════

exports.acceptUpsell = async (req, res) => {
    try {
        const { originalOrderId, checkoutData } = req.body;

        if (!originalOrderId || !Array.isArray(checkoutData) || checkoutData.length === 0) {
            return res.status(400).json({ good: false, message: "بيانات الطلب غير مكتملة" });
        }

        const originalOrder = await Order.findById(originalOrderId);
        if (!originalOrder) {
            return res.status(404).json({ good: false, message: "الطلب الأصلي غير موجود" });
        }

        // ── ⚠️ مؤقت للاختبار: الطلب الأصلي خُصم مخزونه فوراً عند الإنشاء
        // (createOrder الحالي يخصم دائماً، وليس فقط عند "in company")
        // لذا نُرجعه هنا دائماً قبل الحذف، بلا شرط — وإلا يُخصم مرتين
        // عند إعادة المنطق لـ "in company" لاحقاً، أعد هذا الشرط:
        //   if (originalOrder.status === 'in company') { ... }
        await processOrderStock(originalOrder, 'increment');

        // ── حذف الطلب الأصلي ──
        await Order.findByIdAndDelete(originalOrderId);

        // ── إنشاء الطلب الموحّد الجديد (يبدأ pending كالعادة — لا خصم هنا) ──
        const storeOwnerId = req.body.user;
        let shouldShow = true;

        if (storeOwnerId) {
            const user = await User.findById(storeOwnerId);
            if (user && user.ordersCount > user.maxOrder) {
                shouldShow = false;
            }
        }

        const newOrder = await Order.create({
            store: req.body.store,
            user: storeOwnerId,
            type: 'multiple-products',
            name: req.body.name,
            phone: req.body.phone,
            state: req.body.state,
            city: req.body.city,
            home: req.body.home,
            DelevryPrice: req.body.DelevryPrice,
            total: req.body.total,
            checkoutData,
            show: shouldShow,
        });

        // ── ⚠️ مؤقت للاختبار: خصم فوري، نفس منطق createOrder الحالي ──────
        // يشمل كلا العنصرين في checkoutData: المنتج الأساسي ومنتج الـ upsell
        // أعد هذا لاحقاً لمنطق "in company" بعد انتهاء التجربة
        await processOrderStock(newOrder, 'decrement');

        // ── تحديث عداد الطلبات لكل منتج ضمن checkoutData ──
        for (const item of checkoutData) {
            const pId = item.productData?._id || item._id;
            if (pId) {
                await Product.findByIdAndUpdate(pId, { $inc: { ordersCount: 1 } });
            }
        }

        res.status(201).json({ good: true, result: newOrder, orderId: newOrder._id });

    } catch (error) {
        console.error('acceptUpsell error:', error.message);
        res.status(500).json({ good: false, message: error.message });
    }
};