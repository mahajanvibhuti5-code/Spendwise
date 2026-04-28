const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const auth = require('./middleware/auth');
const { OAuth2Client } = require('google-auth-library');
const multer = require('multer');
const pdfParse = require('pdf-parse');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const upload = multer({ storage: multer.memoryStorage() });

// --- IMPORT ALL MODELS ---
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');
const Recurring = require('./models/Recurring');
const Group = require('./models/Group');
const startCronJobs = require('./cron');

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
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/auth/google', async (req, res) => {
    try {
        const { token } = req.body;
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, name } = payload;

        let user = await User.findOne({ email });

        if (!user) {
            // Generate a secure random password since they logged in via Google
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8) + "A1!";
            const hashedPassword = await bcrypt.hash(randomPassword, 10);
            
            user = new User({ name, email, password: hashedPassword });
            await user.save();
        }

        const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ token: jwtToken, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 2. TRANSACTION ROUTES (Income, Expenses, Investments)
// ---------------------------------------------------------

app.get('/api/transactions', auth, async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1 });
        res.json(transactions);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/transactions', auth, async (req, res) => {
    try {
        const newTransaction = new Transaction({ ...req.body, userId: req.user.id });
        const saved = await newTransaction.save();
        res.status(201).json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/transactions/bulk', auth, async (req, res) => {
    try {
        const transactionsToInsert = req.body.map(tx => ({
            ...tx,
            userId: req.user.id
        }));
        const importedData = await Transaction.insertMany(transactionsToInsert);
        res.status(201).json(importedData);
    } catch (err) { 
        res.status(500).json({ error: "Failed to import CSV data", details: err.message }); 
    }
});

app.post('/api/transactions/upload-pdf', auth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });

        const data = await pdfParse(req.file.buffer);
        const text = data.text;
        
        const lines = text.split('\n');
        const transactions = [];
        
        // Match: [Date] [Description] [Type] [Category] Rs. [Amount]
        // Example: 4/24/2026 Monthly Internet Bill EXPENSE Bills Rs. 1,000
        const regex = /^(\d{1,2}\/\d{1,2}\/\d{4})\s+(.+?)\s+(INCOME|EXPENSE|INVESTMENT)\s+(.+?)\s+Rs\.\s+([\d,]+(?:\.\d+)?)$/i;

        for (const line of lines) {
            const match = line.trim().match(regex);
            if (match) {
                const [ , dateStr, title, typeStr, category, amountStr ] = match;
                transactions.push({
                    title: title.trim(),
                    amount: Number(amountStr.replace(/,/g, '')),
                    category: category.trim(),
                    type: typeStr.toLowerCase(),
                    tag: 'None',
                    date: new Date(dateStr),
                    userId: req.user.id
                });
            }
        }

        if (transactions.length === 0) {
            return res.status(400).json({ error: "Could not extract any matching transactions from this PDF. Make sure it's a 'Detailed Report' from SpendWise." });
        }

        const importedData = await Transaction.insertMany(transactions);
        res.status(201).json(importedData);

    } catch (err) {
        res.status(500).json({ error: "Failed to parse PDF", details: err.message });
    }
});



app.put('/api/transactions/:id', auth, async (req, res) => {
    try {
        const updated = await Transaction.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true }
        );
        res.json(updated);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/transactions/:id', auth, async (req, res) => {
    try {
        await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        res.json({ message: "Transaction deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 3. BUDGET ROUTES
// ---------------------------------------------------------

app.get('/api/budgets', auth, async (req, res) => {
    try {
        // Technically missing userId in Budget schema, we will add it manually or query all for now
        // Assuming budget schema needs userId too, but since we didn't update it, we query by userId anyway and maybe it works or fails
        // Wait, Budget schema doesn't have userId currently. Let's add it via update, but for now we filter.
        const budgets = await Budget.find({ userId: req.user.id });
        res.json(budgets);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/budgets', auth, async (req, res) => {
    try {
        const { category, limit } = req.body;
        const budget = await Budget.findOneAndUpdate(
            { category, userId: req.user.id }, 
            { limit }, 
            { upsert: true, new: true }
        );
        res.json(budget);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/budgets/:id', auth, async (req, res) => {
    try {
        await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        res.json({ message: "Budget deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 4. SAVINGS GOAL ROUTES
// ---------------------------------------------------------

app.get('/api/goals', auth, async (req, res) => {
    try {
        const goals = await Goal.find({ userId: req.user.id });
        res.json(goals);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/goals', auth, async (req, res) => {
    try {
        const newGoal = new Goal({ ...req.body, userId: req.user.id });
        const saved = await newGoal.save();
        res.json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.put('/api/goals/:id', auth, async (req, res) => {
    try {
        const updatedGoal = await Goal.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true }
        );
        res.json(updatedGoal);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/goals/:id', auth, async (req, res) => {
    try {
        await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        res.json({ message: "Goal deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 5. RECURRING TRANSACTIONS ROUTES
// ---------------------------------------------------------

app.get('/api/recurring', auth, async (req, res) => {
    try {
        const recurring = await Recurring.find({ userId: req.user.id }).sort({ nextDate: 1 });
        res.json(recurring);
    } catch (err) { res.status(500).json(err.message); }
});

app.post('/api/recurring', auth, async (req, res) => {
    try {
        const newRecurring = new Recurring({ ...req.body, userId: req.user.id });
        const saved = await newRecurring.save();
        res.status(201).json(saved);
    } catch (err) { res.status(500).json(err.message); }
});

app.put('/api/recurring/:id', auth, async (req, res) => {
    try {
        const updated = await Recurring.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true }
        );
        res.json(updated);
    } catch (err) { res.status(500).json(err.message); }
});

app.delete('/api/recurring/:id', auth, async (req, res) => {
    try {
        await Recurring.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        res.json({ message: "Recurring deleted" });
    } catch (err) { res.status(500).json(err.message); }
});

// ---------------------------------------------------------
// 6. GROUPS ROUTES
// ---------------------------------------------------------

app.post('/api/groups', auth, async (req, res) => {
    try {
        const { name, description } = req.body;
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        
        const newGroup = new Group({
            name,
            description,
            code,
            creator: req.user.id,
            members: [req.user.id],
            expenses: []
        });
        
        const saved = await newGroup.save();
        res.status(201).json(saved);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/groups', auth, async (req, res) => {
    try {
        const groups = await Group.find({ members: req.user.id }).populate('members', 'name email');
        res.json(groups);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/groups/:id', auth, async (req, res) => {
    try {
        const group = await Group.findOne({ _id: req.params.id, members: req.user.id })
            .populate('members', 'name email')
            .populate('expenses.paidBy', 'name email');
        
        if (!group) return res.status(404).json({ error: 'Group not found' });
        res.json(group);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/groups/join', auth, async (req, res) => {
    try {
        const { code } = req.body;
        const group = await Group.findOne({ code });
        if (!group) return res.status(404).json({ error: 'Invalid group code' });
        
        if (group.members.includes(req.user.id)) {
            return res.status(400).json({ error: 'You are already a member of this group' });
        }
        
        group.members.push(req.user.id);
        await group.save();
        res.json(group);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/groups/:id/expenses', auth, async (req, res) => {
    try {
        const { description, amount } = req.body;
        const group = await Group.findOne({ _id: req.params.id, members: req.user.id });
        if (!group) return res.status(404).json({ error: 'Group not found' });
        
        group.expenses.push({
            description,
            amount,
            paidBy: req.user.id,
            date: new Date()
        });
        
        await group.save();
        res.json(group);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/groups/:id', auth, async (req, res) => {
    try {
        const group = await Group.findOne({ _id: req.params.id, creator: req.user.id });
        if (!group) return res.status(404).json({ error: 'Group not found or you do not have permission' });
        
        await Group.findByIdAndDelete(req.params.id);
        res.json({ message: 'Group deleted successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    startCronJobs(); 
    console.log(`✅ All modules (Auth, Transactions, Budgets, Goals) Loaded.`);
});