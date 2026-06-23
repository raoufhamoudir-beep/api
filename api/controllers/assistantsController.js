 const Store = require('../models/Store');
const User = require('../models/User');
const Assistants = require('../models/assistants'); 


 

exports.getAssistants = async (req, res) => {
    try {
        const assistants = await Assistants.find({ store: req.params.id }).sort({ createdAt: -1 });
        res.json({ success: true, count: assistants.length, result: assistants });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


 



exports.createAssistants = async (req, res) => {

    try {
const user = await User.findOne({ email: req.body.email   });    
        if (!user) {        
            return res.status(404).json({ success: false, message: "المستخدم غير موجود" });
        }

        const store = await Assistants.create({ ...req.body, workerId: user._id });

        
                res.json({ success: true,   result: store });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

 

exports.deleteAssistants = async (req, res) => {

    try {
const user = await Assistants.findByIdAndDelete(req.params.id)   
        if (!user) {        
            return res.status(404).json({ success: false, message: "المستخدم غير موجود" });
        }

 
        
                res.json({ success: true,   result: user });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};


exports.updateAssistants = async (req, res) => {

    try {
const user = await Assistants.findByIdAndUpdate(req.params.id, req.body, { new: true })   
        if (!user) {        
            return res.status(404).json({ success: false, message: "المستخدم غير موجود" });
        }

 
        
                res.json({ success: true,   result: user });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

 