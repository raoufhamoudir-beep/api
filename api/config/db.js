const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect("mongodb+srv://raouf:raouf@cluster0.sgrxnb2.mongodb.net/?appName=Cluster0");
        console.log(`MongoDB Connected: ${conn.connection.host} 🍃`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;