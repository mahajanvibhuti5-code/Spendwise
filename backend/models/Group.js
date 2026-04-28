const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    code: { type: String, unique: true, required: true }, // The ArRq7a code
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    expenses: [{
        description: String,
        amount: Number,
        paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        date: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('Group', GroupSchema);
