const mongoose = require('mongoose');

const InvestmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['SIP', 'Mutual Fund', 'Stock', 'Gold', 'Crypto', 'Other'], default: 'Mutual Fund' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Investment', InvestmentSchema);