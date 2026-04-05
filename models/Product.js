const mongoose = require('mongoose');

// הגדרת מבנה שח מוצר שנמצא בחנות שלי 
const productSchema = new mongoose.Schema
({
    name: 
    { 
        type: String, 
        required: true 
    },

    description: 
    { 
        type: String, 
        required: true 
    },

    price: 
    { 
        type: Number, 
        required: true 
    },

    category: 
    { 
        type: String, 
        required: true 
    },

    imageUrl: 
    { 
        type: String, 
        default: "" 
    },

    stock: 
    { 
        type: Number, 
        required: true,
        default: 0 
    }
    
});

module.exports = mongoose.model('Product', productSchema);