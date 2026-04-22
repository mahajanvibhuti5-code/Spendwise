const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['income', 'expense', 'investment'], required: true },
    category: { type: String, required: true }, // e.g., Salary, Food, Mutual Fund, Crypto
    tag: { type: String, enum: ['Need', 'Want', 'None'], default: 'None' }, // Primarily for expenses
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Transaction', TransactionSchema);
