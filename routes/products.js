const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const verifyToken = require('../middleware/verifyToken');

//  ייבוא ה - Middleware החדש  
const isAdmin = require('../middleware/isAdmin');

// ייבוא הולידציה של המוצרים
const { productSchema } = require('../schemas/productSchema');

//  עדכון נתיב ה - POST - החדש 
//  לשים לב שהוספתי את isAdmin בתוך המערך [verifyToken, isAdmin]
router.post('/', [verifyToken, isAdmin], async (req, res) => 
{
    
    // הבדיקה של Joi
    const { error } = productSchema.validate(req.body);
    if (error) 
    {
        return res.status(400).send(error.details[0].message);
    }

    try 
    {
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } 
    catch (err) 
    {
        res.status(500).send("Error saving product: " + err.message);
    }

});

// נתיב לשליפת כל המוצרים (פתוח לכולם)
router.get('/', async (req, res) => 
{
    try 
    {
        const products = await Product.find();
        res.status(200).json(products);
    } 
    catch (err) 
    {
        res.status(500).send("Error fetching products: " + err.message);
    }
    
});

module.exports = router;