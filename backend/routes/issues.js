const express = require('express');
const { getDb } = require('../db/schema');
const authMiddleware = require('../middleware/auth');
const { analyzeIssueWithGemini } = require('./ai');

const router = express.Router();

// GET /api/issues - list all issues sorted by votes
router.get('/', (req, res) => {
    const db = getDb();
    const issues = db.prepare(`
    SELECT i.*, u.name as submitter_name
    FROM issues i
    LEFT JOIN users u ON i.submitter_id = u.id
    ORDER BY i.votes DESC
  `).all();
    res.json(issues);
});

// GET /api/issues/:id - single issue
router.get('/:id', (req, res) => {
    const db = getDb();
    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });
    res.json(issue);
});

// PUT /api/issues/:id - update issue status and cost_eth (admin only)
router.put('/:id', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admins can update issues' });
    }

    const { status, cost_eth } = req.body;
    const db = getDb();

    // Build dynamic update query
    const updates = [];
    const values = [];
    if (status) {
        updates.push('status = ?');
        values.push(status);
    }
    if (cost_eth !== undefined) {
        updates.push('cost_eth = ?');
        values.push(parseFloat(cost_eth) || 0);
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
    }

    try {
        values.push(req.params.id);
        const result = db.prepare(`UPDATE issues SET ${updates.join(', ')} WHERE id = ?`).run(...values);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Issue not found' });
        }

        const updatedIssue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
        res.json({ message: 'Issue updated successfully', issue: updatedIssue });
    } catch (err) {
        console.error('Update issue error:', err);
        res.status(500).json({ error: 'Failed to update issue' });
    }
});

// POST /api/issues - submit new issue (protected)
router.post('/', authMiddleware, async (req, res) => {
    const { title, description, location, image_url, category: userCategory } = req.body;
    if (!title || !description || !location || !userCategory) {
        return res.status(400).json({ error: 'title, description, location, and category are required' });
    }

    let category = userCategory || 'General';
    let ai_priority = 50;
    let ai_summary = '';

    try {
        const analysis = await analyzeIssueWithGemini(title, description);
        if (!userCategory) {
            category = analysis.category || 'General';
        }
        ai_priority = analysis.priority || 50;
        ai_summary = analysis.summary || '';
    } catch (err) {
        console.warn('⚠️  Gemini analysis failed, using defaults:', err.message);
    }

    const db = getDb();
    const result = db.prepare(`
    INSERT INTO issues (title, description, location, category, cost_eth, ai_priority, ai_summary, image_url, submitter_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, description, location, category, 0, ai_priority, ai_summary, image_url || null, req.user.id);

    // Record transaction
    const txHash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6);
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    db.prepare(`INSERT INTO transactions (tx_hash, type, amount_eth, date, status, issue_id) VALUES (?, ?, ?, ?, ?, ?)`).run(
        txHash, 'Issue Submitted', null, today, 'Confirmed', result.lastInsertRowid
    );

    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ issue, ai: { category, priority: ai_priority, summary: ai_summary } });
});

// POST /api/issues/:id/vote - vote on an issue (protected)
router.post('/:id/vote', authMiddleware, (req, res) => {
    const db = getDb();
    const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });

    try {
        db.prepare('INSERT INTO votes (issue_id, user_id) VALUES (?, ?)').run(req.params.id, req.user.id);
        db.prepare('UPDATE issues SET votes = votes + 1 WHERE id = ?').run(req.params.id);

        // Record transaction
        const txHash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6);
        const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        db.prepare(`INSERT INTO transactions (tx_hash, type, amount_eth, date, status, issue_id) VALUES (?, ?, ?, ?, ?, ?)`).run(
            txHash, 'Vote Cast', null, today, 'Confirmed', req.params.id
        );

        const updated = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
        res.json({ message: 'Vote cast successfully', votes: updated.votes });
    } catch (err) {
        if (err.message.includes('UNIQUE')) {
            return res.status(409).json({ error: 'You have already voted for this issue' });
        }
        res.status(500).json({ error: 'Failed to cast vote' });
    }
});

module.exports = router;
