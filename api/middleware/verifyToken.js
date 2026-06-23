const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // 1. من الكوكي (الطريقة الأساسية والأفضل)
    let token = req.cookies?.access_token;

    // 2. من Header (دعم Bearer وغير Bearer)
    if (!token && req.headers.authorization) {
        const authHeader = req.headers.authorization;
        token = authHeader.startsWith('Bearer ')
            ? authHeader.split(' ')[1]
            : authHeader;   // لو بعث التوكن مباشرة بدون كلمة Bearer
    }

    if (!token) {
        console.log("❌ No token found - Cookies:", !!req.cookies?.access_token,
            "| Auth Header:", !!req.headers.authorization);
        return res.status(401).json({
            message: "No token found in cookies or headers"
        });
    }

    try {
        const decoded = jwt.verify(token, "ba7ba7");
        req.user = decoded;
        next();
    } catch (error) {
        console.log("❌ Token verification failed:", error.message);
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};

module.exports = verifyToken;