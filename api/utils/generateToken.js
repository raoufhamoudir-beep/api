const jwt = require('jsonwebtoken');

const generateTokenAndSetCookie = (res, userId) => {
    const token = jwt.sign({ userId }, "ba7ba7", {
        expiresIn: '7d',
    });

    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', token, {
        httpOnly: true,
        secure: true,                    // دائمًا true على Vercel
        sameSite: isProduction ? 'none' : 'lax',   // ← هذا هو التصليح الأهم!
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 أيام
        path: '/'
    });
};

module.exports = generateTokenAndSetCookie;