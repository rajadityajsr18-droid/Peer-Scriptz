require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('./')); // Serve frontend files

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/peerscript';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ DATABASE ACTIVE: Saving to local MongoDB on this PC'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// --- SCHEMAS ---

const EssaySchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, default: 'Anonymous' },
    content: { type: String, required: true },
    date: { type: Date, default: Date.now },
    isAI: { type: Boolean, default: false },
    words: Number,
    readTime: String,
    plagiarism: String,
    aiRisk: String
});

const Essay = mongoose.model('Essay', EssaySchema);

// --- ROUTES ---

// Get all essays
app.get('/api/essays', async (req, res) => {
    try {
        const essays = await Essay.find().sort({ date: -1 });
        res.json(essays);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Save a new essay/report
app.post('/api/essays', async (req, res) => {
    const essay = new Essay({
        title: req.body.title,
        author: req.body.author,
        content: req.body.content,
        isAI: req.body.isAI || false,
        words: req.body.words,
        readTime: req.body.readTime,
        plagiarism: req.body.plagiarism,
        aiRisk: req.body.aiRisk
    });

    try {
        const newEssay = await essay.save();
        res.status(201).json(newEssay);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete an essay
app.delete('/api/essays/:id', async (req, res) => {
    try {
        await Essay.findByIdAndDelete(req.params.id);
        res.json({ message: 'Essay deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Auth Simulation (for login)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    // For demo purposes, we'll accept any university email
    if (email.endsWith('.edu')) {
        res.json({ success: true, user: { email, name: 'Demo User' } });
    } else {
        res.status(401).json({ success: false, message: 'Please use a university email' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
