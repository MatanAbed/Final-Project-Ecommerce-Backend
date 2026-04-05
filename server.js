require('dotenv').config(); // טעינת משתני סביבה [cite: 152, 53]
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const productRoutes = require('./routes/products');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

// ייבוא הראוטר של ה-Auth שכתבתי קודם [cite: 164, 341]
const authRoutes = require('./routes/auth');
const verifyToken = require('./middleware/verifyToken');

const app = express();

// Middlewares חובה
app.use(express.json()); // מאפשר לקרוא body של בקשות [cite: 108, 176]
app.use(cookieParser()); // מאפשר לעבוד עם עוגיות (Cookies) [cite: 53]

app.use((req, res, next) => 
{
    console.log(`\n---> Incoming Request: ${req.method} ${req.url}`);
    next();
});

// חיבור למסד הנתונים MongoDB [cite: 64, 347]
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Successfully connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// חיבור הראוטר - כל מה שכתבתי ב-auth.js יהיה תחת /auth [cite: 164, 30]
app.use('/auth', authRoutes); 
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// נתיב בדיקה כללי [cite: 39, 87]
app.get('/', (req, res) => 
{
    res.send('The Digital Shop API is running...');
});

// נתיב סודי (מוגן ע"י Middleware) 
app.get('/api/dashboard', verifyToken, (req, res) => 
{
    res.status(200).send(`Welcome to the VIP Dashboard! Your User ID is: ${req.user.userId}`);
});

// הפעלת השרת על הפורט שהגדרתי ב-.env [cite: 39, 165]
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => 
{
    console.log(`Server is running on port ${PORT}`);
});