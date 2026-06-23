 const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const verifyToken = require('./middleware/verifyToken');

const app = express();
app.set('trust proxy', 1);

app.use(express.json());
app.use(cookieParser());

const allowedOrigins = process.env.NODE_ENV === 'production'
    ? ['https://app.next-commerce.shop', 'https://next-manager-sigma.vercel.app', 'https://ecosmart-dz.lovable.app']
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'];

const allowedDomainPattern = /^https:\/\/.*\.next-commerce\.shop$/;

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin) || allowedDomainPattern.test(origin)) {
            callback(null, true);
        } else {
            console.log('Blocked CORS origin:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// ✅ DB connection مع كل request
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        res.status(500).json({ message: 'Database connection failed' });
    }
});

// Public routes
app.use('/api/public/abandoned-orders', require('./routes/publicabordersRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/public/orders', require('./routes/publicOrderRoutes'));
app.use('/api/public/products', require('./routes/publicProductRoutes'));
app.use('/api/public/visites', require('./routes/publicVisitesRoutes'));
app.use('/api/public/store', require('./routes/publicStoreRoutes'));
app.use('/api/public/offer', require('./routes/publicOfferRoutes'));

// Private routes
app.use(verifyToken);
app.use('/api/me', require('./routes/meRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/store', require('./routes/storeRoutes'));
app.use('/api/DeliveryPrice', require('./routes/DeliveryPriceRoutes'));
app.use('/api/offer', require('./routes/OfferRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/stock', require('./routes/stocksRoutes'));
app.use('/api/abandoned-orders', require('./routes/abordersRoutes'));
app.use('/api/assistants', require('./routes/assistantsRoutes'));

app.get('/', (req, res) => {
    res.send('API is running ✅');
});

// ✅ للـ localhost فقط
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));
}

// ✅ Vercel تستدعي هذا مباشرة
module.exports = app;