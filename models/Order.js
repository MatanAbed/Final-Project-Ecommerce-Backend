const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema
({
    //  מי הלקוח שהזמין?
    userId: 
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    //  מה הוא קנה? (בדיוק כמו בעגלה)
    products: 
    [
        {
            productId: 
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },

            quantity: 
            {
                type: Number,
                required: true
            }
        }
    ],

    //  כמה זה עלה לו בסך הכל?
    totalAmount: 
    {
        type: Number,
        required: true
    },

    //  לאן לשלוח את זה?
    shippingAddress: 
    {
        type: String,
        required: true
    },

    //  מה סטטוס ההזמנה כרגע? (תמיד מתחיל ב-Pending)
    status: 
    {
        type: String,
        default: 'Pending', // אפשרויות עתידיות: Shipped, Delivered, Cancelled
    },

    //  מתי ההזמנה בוצעה? (נוצר אוטומטית)
    createdAt: 
    {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model('Order', orderSchema);