const mongoose = require('mongoose');
const GoalSchema = new mongoose.Schema({
    title: { type: String, required: true },
    target: { type: Number, required: true },
    current: { type: Number, default: 0 },
});
module.exports = mongoose.model('Goal', GoalSchema);