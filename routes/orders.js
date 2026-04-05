const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart'); // אני משתמש במודל הזה כדי לרוקן את העגלה!
const verifyToken = require('../middleware/verifyToken');

// יצירת הזמנה חדשה (מעבר בקופה)
router.post('/', verifyToken, async (req, res) => 
{
    try 
    {
        //  יוצרים את ההזמנה עם הנתונים שמגיעים מהלקוח (מה שמקבלים מה - Body)
        const newOrder = new Order
        ({
            userId: req.user.userId, // נלקח אוטומטית מהטוקן (ID)
            products: req.body.products,
            totalAmount: req.body.totalAmount,
            shippingAddress: req.body.shippingAddress
        });

        //  שומרים את ההזמנה במסד הנתונים
        const savedOrder = await newOrder.save();

        //   הלקוח שילם? נמחק לו את העגלה כדי שתהיה נקייה לפעם הבאה
        await Cart.findOneAndDelete({ userId: req.user.userId });

        //  מחזירים את ההזמנה המוכנה
        res.status(201).json(savedOrder);
    } 
    catch (err) 
    {
        res.status(500).send("Error creating order: " + err.message);
    }

});

module.exports = router;