const User = require('../models/User');


exports.users = async (req, res) => {
    try {
        const user = await User.find()



        res.status(201).json({
            result: user, length: user.length
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
        console.log(error.message);

    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findOneAndDelete(req.params.id);




        res.status(201).json({
            result: user
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
        console.log(error.message);

    }
};


exports.updateUser = async (req, res) => {

    try {

        const user = await User.findByIdAndUpdate(req.params.id, req.body);



        res.status(201).json({
            result: user
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


