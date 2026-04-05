const Joi = require('joi');

const productSchema = Joi.object
({
    name: Joi.string().min(2).required().messages
    ({
        'string.min': 'שם המוצר חייב להכיל לפחות 2 תווים',
        'any.required': 'שם המוצר הוא שדה חובה'
    }),

    description: Joi.string().min(10).required().messages
    ({
        'string.min': 'תיאור המוצר חייב להכיל לפחות 10 תווים'
    }),

    price: Joi.number().positive().required().messages
    ({
        'number.positive': 'המחיר חייב להיות מספר חיובי'
    }),

    category: Joi.string().required(),
    imageUrl: Joi.string().uri().allow(''), // מאפשר מחרוזת ריקה או לינק תקין
    stock: Joi.number().integer().min(0).default(0)
    
});

module.exports = { productSchema };