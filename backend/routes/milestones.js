const express = require('express');
const { getDb } = require('../db/schema');
const authMiddleware = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// GET /api/issues/:id/milestones
router.get('/', (req, res) => {
    const db = getDb();
    const milestones = db.prepare(`
    SELECT * FROM milestones WHERE issue_id = ? ORDER BY order_index ASC
  `).all(req.params.id);
    res.json(milestones);
});

// POST /api/issues/:id/milestones/:mid/approve - approve a milestone
router.post('/:mid/approve', authMiddleware, (req, res) => {
    const db = getDb();
    const milestone = db.prepare('SELECT * FROM milestones WHERE id = ? AND issue_id = ?').get(req.params.mid, req.params.id);
    if (!milestone) return res.status(404).json({ error: 'Milestone not found' });
    if (milestone.status === 'completed') return res.status(409).json({ error: 'Milestone already completed' });

    db.prepare("UPDATE milestones SET status = 'completed' WHERE id = ?").run(req.params.mid);

    // Release funds - record transaction
    const txHash = '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6);
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    db.prepare(`INSERT INTO transactions (tx_hash, type, amount_eth, date, status, issue_id) VALUES (?, ?, ?, ?, ?, ?)`).run(
        txHash, 'Milestone Approved', milestone.funds_eth, today, 'Confirmed', req.params.id
    );

    // Mark next pending milestone as in-progress
    const next = db.prepare(`
    SELECT * FROM milestones WHERE issue_id = ? AND status = 'pending' ORDER BY order_index ASC LIMIT 1
  `).get(req.params.id);
    if (next) {
        db.prepare("UPDATE milestones SET status = 'in-progress' WHERE id = ?").run(next.id);
    }

    // Update fund_allocations released_eth for the issue's category
    const issue = db.prepare('SELECT category FROM issues WHERE id = ?').get(req.params.id);
    if (issue) {
        const catMap = { Road: 'Roads', Water: 'Water', Electric: 'Electric', Drainage: 'Drainage', Public: 'Public', Education: 'Education' };
        const cat = catMap[issue.category] || issue.category;
        db.prepare('UPDATE fund_allocations SET released_eth = released_eth + ? WHERE category = ?').run(milestone.funds_eth, cat);
    }

    const updated = db.prepare('SELECT * FROM milestones WHERE id = ?').get(req.params.mid);
    res.json({ message: 'Milestone approved', milestone: updated });
});

module.exports = router;
