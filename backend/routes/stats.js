const express = require('express');
const { getDb } = require('../db/schema');

const router = express.Router();

// GET /api/stats - dashboard stats
router.get('/', (req, res) => {
    const db = getDb();

    const totalAllocated = db.prepare('SELECT SUM(allocated_eth) as total FROM fund_allocations').get();
    const totalReleased = db.prepare('SELECT SUM(released_eth) as total FROM fund_allocations').get();
    const activeIssues = db.prepare("SELECT COUNT(*) as cnt FROM issues WHERE status IN ('Active', 'In Progress')").get();
    const ongoingProjects = db.prepare("SELECT COUNT(*) as cnt FROM issues WHERE status = 'In Progress'").get();

    const treasury = totalAllocated.total || 2450;
    const released = totalReleased.total || 890.5;
    const releasedPct = treasury > 0 ? ((released / treasury) * 100).toFixed(1) : '0';

    res.json({
        treasury: treasury.toFixed(2),
        activeIssues: activeIssues.cnt,
        ongoingProjects: ongoingProjects.cnt,
        fundsReleased: released.toFixed(2),
        fundsReleasedPct: releasedPct,
    });
});

module.exports = router;
