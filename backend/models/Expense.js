const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    amount: { 
        type: Number, 
        required: true 
    },
    category: { 
        type: String, 
        required: true 
    },
    // Distinguishes between money coming in and money going out
    type: { 
        type: String, 
        enum: ['income', 'expense'], 
        default: 'expense' 
    },
    // The "Need vs. Want" analysis tag
    tag: { 
        type: String, 
        enum: ['Need', 'Want'], 
        default: 'Need' 
    },
    date: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('Expense', ExpenseSchema);