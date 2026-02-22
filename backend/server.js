require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initSchema } = require('./db/schema');

// Routes
const authRoutes = require('./routes/auth');
const issuesRoutes = require('./routes/issues');
const milestonesRoutes = require('./routes/milestones');
const statsRoutes = require('./routes/stats');
const transparencyRoutes = require('./routes/transparency');
const accountRoutes = require('./routes/account');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://localhost:8080', 'http://localhost:8081'],
    credentials: true,
}));
app.use(express.json());

// Initialize DB schema
initSchema();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issuesRoutes);
app.use('/api/issues/:id/milestones', milestonesRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/transparency', transparencyRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Civic Pulse DAO API!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Civic Pulse DAO Backend running on http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Issues: http://localhost:${PORT}/api/issues`);
    console.log(`   Stats:  http://localhost:${PORT}/api/stats`);
    console.log(`\n   To seed the database: node db/seed.js\n`);
});
