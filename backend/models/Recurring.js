const mongoose = require('mongoose');

const RecurringSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, required: true }, // income, expense
    category: { type: String, required: true },
    frequency: { type: String, required: true, default: 'monthly' }, // weekly, monthly, yearly
    nextDate: { type: Date, required: true },
    status: { type: String, default: 'active' }, // active, paused
});

module.exports = mongoose.model('Recurring', RecurringSchema);
