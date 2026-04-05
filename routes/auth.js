const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');

// ייבוא הולידציה מתיקיית ה-schemas (משתמשים בשמות שהגדרתי שם)
const { registerSchema, loginSchema } = require('../schemas/user');

//  נתיב הרשמה (Signup) 
router.post('/signup', async (req, res) => 
{
    try 
    {
        console.log("1. Started signup process, received data:", req.body);
        
        // ולידציה של Joi 
        const { error } = registerSchema.validate(req.body);
        if (error) 
        {
            console.log("2. Validation failed:", error.details[0].message);
            return res.status(400).send(error.details[0].message);
        }
        console.log("2. Validation passed");

        // בדיקה אם המשתמש כבר קיים
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) 
        {
            console.log("3. User already exists in DB");
            return res.status(409).send('Email already exists');
        }
        console.log("3. Email is unique");

        // הצפנת סיסמה
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        console.log("4. Password hashed successfully");

        // יצירת המשתמש החדש (כולל שדה ה-role)
        const newUser = new User
        ({
            email: req.body.email,
            password: hashedPassword,
            role: req.body.role || 'user'
        });

        await newUser.save();
        console.log("5. User saved to MongoDB successfully!");
        
        res.status(201).send('User registered successfully');

    } 
    catch (err) 
    {
        console.error("!!! CRITICAL ERROR IN SIGNUP !!!", err);
        res.status(500).send("Server Error: " + err.message);
    }

});

// נתיב התחברות (Login) 
router.post('/login', async (req, res) => 
{
    try 
    {
        // ולידציה של Joi לכניסה
        const { error } = loginSchema.validate(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        // חיפוש המשתמש
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(401).send('Invalid email or password');

        // בדיקת סיסמה
        const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);
        if (!isPasswordCorrect) return res.status(401).send('Invalid email or password');

        // יצירת טוקן (JWT)
        const token = jwt.sign
        (
            { userId: user._id, role: user.role },
            process.env.SECRET_KEY,
            { expiresIn: '7d' } 
        );

        // הגדרת תאריך תפוגה לעוגייה (דרישת המרצה)
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7); 

        // שליחת העוגייה
        res.cookie('token', token, 
        {
            httpOnly: true, 
            expires: expiryDate,
            secure: process.env.NODE_ENV === 'production' // אבטחה נוספת
        });

        res.status(200).send('Logged in successfully');
    } 
    catch (err) 
    {
        console.error("Login error:", err);
        res.status(500).send('Server Error');
    }

});


module.exports = router;
