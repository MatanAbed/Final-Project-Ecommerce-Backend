const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const verifyToken = require('../middleware/verifyToken');

// ייבוא הולידציה של העגלה 
const { cartSchema } = require('../schemas/cartSchema');

// הוספת מוצר לעגלה ( רק אם המשתמש מחובר)
router.post('/', verifyToken, async (req, res) => 
{
    
    //  הפעלת הבדיקה של Joi 
    const { error } = cartSchema.validate(req.body);
    if (error) 
    {
        // אם למשל שלחו כמות 0 או שכחו productId, השרת עוצר כאן
        return res.status(400).send(error.details[0].message);
    }

    const { productId, quantity } = req.body;
    const userId = req.user.userId;

    try 
    {
        //  חיפוש עגלה קיימת למשתמש
        let cart = await Cart.findOne({ userId: userId });

        if (cart) 
        {
            // אם יש עגלה, נבדוק אם המוצר כבר קיים בה
            const productIndex = cart.products.findIndex(p => p.productId == productId);
            
            if (productIndex > -1) 
            {
                // המוצר כבר בפנים, אז רק נעדכן את הכמות
                cart.products[productIndex].quantity += (quantity || 1);
            } 
            else 
            {
                // מוצר חדש לגמרי בעגלה הקיימת
                cart.products.push({ productId, quantity: quantity || 1 });
            }

            cart = await cart.save();
            return res.status(200).json(cart);
        } 
        else 
        {
            //  אם אין עגלה, ניצור אחת חדשה
            const newCart = new Cart
            ({
                userId: userId,
                products: [{ productId, quantity: quantity || 1 }]
            });
            const savedCart = await newCart.save();
            return res.status(201).json(savedCart);
        }
    } 
    catch (err) 
    {
        res.status(500).send("Error adding to cart: " + err.message);
    }

});

// צפייה בעגלת הקניות ( כל משתמש רואה רק את שלו)
router.get('/', verifyToken, async (req, res) => 
{
    try 
    {
        const cart = await Cart.findOne({ userId: req.user.userId })
            .populate('products.productId'); 

        if (!cart) 
        {
            return res.status(404).send("Your cart is empty.");
        }

        res.status(200).json(cart);
    } 
    catch (err) 
    {
        res.status(500).send("Error fetching cart: " + err.message);
    }

});

// מחיקת מוצר מהעגלה
router.delete('/:productId', verifyToken, async (req, res) => 
{
    try 
    {
        let cart = await Cart.findOne({ userId: req.user.userId });
        if (!cart) return res.status(404).send("Cart not found");

        cart.products = cart.products.filter(p => p.productId.toString() !== req.params.productId);

        cart = await cart.save();
        res.status(200).json(cart);
    } 
    catch (err) 
    {
        res.status(500).send("Error removing product: " + err.message);
    }

});

// ייבוא המודלים הדרושים
const Order = require('../models/Order');
const Product = require('../models/Product');

// נתיב לביצוע Checkout  
router.post('/checkout', verifyToken, async (req, res) => 
{
    try 
    {
        //  מציאת העגלה של המשתמש ופרטי המוצרים
        const cart = await Cart.findOne({ userId: req.user.userId }).populate('products.productId');
        
        if (!cart || cart.products.length === 0) 
        {
            return res.status(400).send("העגלה שלך ריקה, אי אפשר לבצע הזמנה");
        }

        let totalAmount = 0;
        const orderProducts = [];

        //  בדיקת מלאי וחישוב סכום
        for (let item of cart.products) 
        {
            const product = item.productId;

            // בדיקה אם יש מספיק במלאי
            if (product.stock < item.quantity) 
            {
                return res.status(400).send(`חסר במלאי: ${product.name}. נותרו רק ${product.stock} יחידות`);
            }

            // עדכון סכום לתשלום
            totalAmount += product.price * item.quantity;

            // הכנת המוצר לרשימת ההזמנה
            orderProducts.push
            ({
                productId: product._id,
                quantity: item.quantity
            });

            //  הפחתה מהמלאי 
            product.stock -= item.quantity;
            await product.save();
        }

        //  יצירת ההזמנה החדשה לפי המודל שלך
        const newOrder = new Order
        ({
            userId: req.user.userId,
            products: orderProducts,
            totalAmount: totalAmount,
            shippingAddress: req.body.shippingAddress || "Default Address", 
            status: 'Pending'
        });

        await newOrder.save();

        //  ריקון העגלה לאחר הקנייה
        cart.products = [];
        await cart.save();

        res.status(201).json
        ({
            message: "ההזמנה בוצעה בהצלחה והמלאי עודכן!",
            order: newOrder
        });

    } 
    catch (err) 
    {
        console.error(err);
        res.status(500).send("שגיאה בביצוע ה-Checkout: " + err.message);
    }

});

module.exports = router;