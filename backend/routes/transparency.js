const express = require('express');
const { getDb } = require('../db/schema');

const router = express.Router();

// GET /api/transparency
router.get('/', (req, res) => {
    const db = getDb();

    // Chart data: fund allocations by category
    const allocations = db.prepare('SELECT category as name, allocated_eth as allocated, released_eth as released FROM fund_allocations').all();

    const barData = allocations.map(a => ({
        name: a.name,
        allocated: a.allocated,
        released: a.released,
    }));

    const pieData = allocations.map(a => ({
        name: a.name,
        value: a.allocated,
    }));

    // Recent transactions
    const transactions = db.prepare(`
    SELECT tx_hash as hash, type, amount_eth, date, status
    FROM transactions
    ORDER BY id DESC
    LIMIT 10
  `).all().map(tx => ({
        hash: tx.hash,
        type: tx.type,
        amount: tx.amount_eth ? `Ξ ${parseFloat(tx.amount_eth).toFixed(2)}` : '—',
        date: tx.date,
        status: tx.status,
    }));

    res.json({ barData, pieData, transactions });
});

module.exports = router;
