const aborders = require("../models/aborders");


exports.getMyabandonedOrder = async (req, res) => {
    try {
        const abOrders = await aborders.find({  store: req.params.store }) ;
        
        res.json({ good: true, length: abOrders.length, result: abOrders });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateMyabandonedOrder = async (req, res) => {
    try {
        const abOrders = await aborders.findByIdAndUpdate(req.params.id, req.body, { new: true }) ;
        res.status(201).json({ good: true, result: abOrders });
     } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

 

// routes/public/abandoned.js
exports.abandonedOrder = async (req, res) => {
    try {
        const { store, user, name, phone, productData, checkoutData, price, type, code } = req.body;

        // upsert — إذا موجود نحدثه، إذا لا نخلقه
        const abOrder = await aborders.create({ store, user, name, phone, productData, checkoutData, price, type, code });
         res.json({ success: true, id: abOrder._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE عند اكتمال الطلب الحقيقي
exports.deleteabandonedOrder = async (req, res) => {
    try {
        console.log("sxsasas",  req.params.code);

        await aborders.findOneAndDelete({ 
           code: req.params.code
         });
         res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


exports.deleteMyabandonedOrder = async (req, res) => {
    try {
        await aborders.findByIdAndDelete(req.params.id) ;
        res.json({ good: true });
        } catch (err) {
        res.status(500).json({ error: err.message });   
    }   
};