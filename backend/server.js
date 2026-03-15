const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');

// --- IMPORT ALL MODELS ---
const User = require('./models/User');
const Expense = require('./models/Expense');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');
const Investment = require('./models/Investment'); // Ensure this file exists in models/

dotenv.config();
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// 1. AUTHENTICATION ROUTES
// ---------------------------------------------------------

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json("User already exists");

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "User Created Successfully" });
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json("User not found");

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json("Invalid credentials");

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ token, user: { name: user.name, email: user.email } });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 2. TRANSACTION ROUTES (Income & Expenses)
// ---------------------------------------------------------

app.get('/api/expenses', async (req, res) => {
    try {
        const transactions = await Expense.find().sort({ date: -1 });
        res.json(transactions);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/expenses', async (req, res) => {
    try {
        const newTransaction = new Expense(req.body);
        const saved = await newTransaction.save();
        res.status(201).json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.put('/api/expenses/:id', async (req, res) => {
    try {
        const updated = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/expenses/:id', async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ message: "Transaction deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 3. BUDGET ROUTES
// ---------------------------------------------------------

app.get('/api/budgets', async (req, res) => {
    try {
        const budgets = await Budget.find();
        res.json(budgets);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/budgets', async (req, res) => {
    try {
        const { category, limit } = req.body;
        const budget = await Budget.findOneAndUpdate(
            { category }, 
            { limit }, 
            { upsert: true, new: true }
        );
        res.json(budget);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/budgets/:id', async (req, res) => {
    try {
        await Budget.findByIdAndDelete(req.params.id);
        res.json({ message: "Budget deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 4. SAVINGS GOAL ROUTES
// ---------------------------------------------------------

app.get('/api/goals', async (req, res) => {
    try {
        const goals = await Goal.find();
        res.json(goals);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/goals', async (req, res) => {
    try {
        const newGoal = new Goal(req.body);
        const saved = await newGoal.save();
        res.json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.put('/api/goals/:id', async (req, res) => {
    try {
        const updatedGoal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedGoal);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/goals/:id', async (req, res) => {
    try {
        await Goal.findByIdAndDelete(req.params.id);
        res.json({ message: "Goal deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 5. INVESTMENT ROUTES (Portfolio Management)
// ---------------------------------------------------------

app.get('/api/investments', async (req, res) => {
    try {
        const investments = await Investment.find().sort({ date: -1 });
        res.json(investments);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/investments', async (req, res) => {
    try {
        const newItem = new Investment(req.body);
        const saved = await newItem.save();
        res.status(201).json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/investments/:id', async (req, res) => {
    try {
        await Investment.findByIdAndDelete(req.params.id);
        res.json({ message: "Investment removed" });
    } catch (err) { res.status(500).json(err.message); }
});


// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`✅ All modules (Auth, Transactions, Budgets, Goals, Investments) Loaded.`);
});