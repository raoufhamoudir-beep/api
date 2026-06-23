const Offer = require("../models/Offer");
const User = require("../models/User");



exports.getMyOffers = async (req, res) => {
    try {

        const myOffer = await Offer.find({ user: req.user.userId }).sort({ createdAt: -1 });
        res.json({ good: true, length: myOffer.length, result: myOffer });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.getOffers = async (req, res) => {
    try {

        const myOffer = await Offer.find().sort({ createdAt: -1 });
        res.json({ good: true, length: myOffer.length, result: myOffer });
    } catch (error) {
        res.status(500).json({ good: false, message: error.message });
    }
};


exports.createOffer = async (req, res) => {
    try {


        const newVisit = await Offer.create(req.body);



        res.status(201).json({ good: true, result: newVisit });

    } catch (error) {
        console.error("Create Visits Error:", error);
        res.status(500).json({ good: false, message: "Server error occurred." });
    }
};

exports.createOfferfromAdmin = async (req, res) => {
    try {
        console.log(req.body);

        const updatedUser = await User.findOne({ phone: req.body.user });

        if (!updatedUser) {
            return res.status(404).json({ good: false, message: "User not found with the provided phone number." });
        }
        const newVisit = await Offer.create({ ...req.body.offerData, user: updatedUser._id });

        console.log(newVisit);


        res.status(201).json({ good: true, result: newVisit });

    } catch (error) {
        console.error("Create Visits Error:", error);
        res.status(500).json({ good: false, message: "Server error occurred." });
    }
};

exports.deleteOffer = async (req, res) => {
    try {


        const newVisit = await Offer.findByIdAndDelete(req.params.id);



        res.status(201).json({ good: true, result: newVisit });

    } catch (error) {
        console.error("Create Visits Error:", error);
        res.status(500).json({ good: false, message: "Server error occurred." });
    }
};

exports.updateOffer = async (req, res) => {
    try {
        // إضافة { new: true } هي المفتاح هنا للحصول على البيانات بعد التعديل
        const newVisit = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true });

        console.log("Updated Offer:", newVisit);
        console.log("Status from Body:", req.body.status);

        // تأكد من استخدام === للمقارنة الدقيقة
        if (req.body.status === "aproved") {
            const now = new Date();
            const nextMonth = new Date();
            nextMonth.setMonth(now.getMonth() + 1);

            // نستخدم المعرف الموجود في newVisit الذي جلبناه للتو
            const updatedUser = await User.findByIdAndUpdate(
                newVisit.user,
                {
                    isPaid: true,
                    maxOrder: newVisit.orders,
                    dateOfPay: now,
                    dateOfExpire: nextMonth
                },
                { new: true } // لضمان تطبيق التعديل ورؤيته في النتيجة إذا أردت
            );

            console.log("User Update Result: klklk", updatedUser);
        }

        res.status(201).json({ good: true, result: newVisit });

    } catch (error) {
        console.error("Update Offer Error:", error);
        res.status(500).json({ good: false, message: "Server error occurred." });
    }
};



