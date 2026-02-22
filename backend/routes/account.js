const express = require('express');
const { getDb } = require('../db/schema');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/account - user profile + activity summary (protected)
router.get('/', authMiddleware, (req, res) => {
    const db = getDb();
    const user = db.prepare('SELECT id, email, name, wallet_address, role, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const issuesSubmitted = db.prepare('SELECT COUNT(*) as cnt FROM issues WHERE submitter_id = ?').get(req.user.id);
    const votesCast = db.prepare('SELECT COUNT(*) as cnt FROM votes WHERE user_id = ?').get(req.user.id);
    const proposalsApproved = db.prepare(`
    SELECT COUNT(*) as cnt FROM milestones m
    JOIN issues i ON m.issue_id = i.id
    WHERE i.submitter_id = ? AND m.status = 'completed'
  `).get(req.user.id);

    res.json({
        user,
        activity: {
            issuesSubmitted: issuesSubmitted.cnt,
            votesCast: votesCast.cnt,
            proposalsApproved: proposalsApproved.cnt,
        },
    });
});

module.exports = router;
