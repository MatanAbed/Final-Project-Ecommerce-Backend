const Joi = require('joi');

const cartSchema = Joi.object
({
    productId: Joi.string().required().messages
    ({
        'any.required': 'חובה לשלוח מזהה מוצר (productId)'
    }),

    quantity: Joi.number().integer().min(1).required().messages
    ({
        'number.min': 'הכמות המינימלית להוספה היא 1',
        'any.required': 'חובה לשלוח כמות'
    })
    
});

module.exports = { cartSchema };