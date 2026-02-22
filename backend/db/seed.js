require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getDb, initSchema } = require('./schema');

function seed() {
    initSchema();
    const db = getDb();

    // Check if already seeded
    const existing = db.prepare('SELECT COUNT(*) as cnt FROM issues').get();
    if (existing.cnt > 0) {
        console.log('ℹ️  Database already seeded. Skipping.');
        return;
    }

    // Seed a test user
    const userId = uuidv4();
    const passHash = bcrypt.hashSync('password123', 10);
    db.prepare(`INSERT OR IGNORE INTO users (id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)`).run(
        userId, 'admin@civicpulse.dao', passHash, 'DAO Admin', 'admin'
    );

    // Seed issues
    const issues = [
        { title: 'Main Road Pothole Repair', description: 'Multiple potholes causing traffic delays and vehicle damage near central junction.', location: 'Ward 1 - Central', category: 'Road', cost_eth: 160, status: 'In Progress', votes: 142, ai_priority: 85, image_url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400&h=200&fit=crop' },
        { title: 'Water Pipeline Leakage', description: 'Persistent leakage from main supply line affecting over 200 households.', location: 'Ward 3 - South Zone', category: 'Water', cost_eth: 90, status: 'In Progress', votes: 98, ai_priority: 72, image_url: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400&h=200&fit=crop' },
        { title: 'Streetlight Installation', description: 'Dark zones reported along 2km stretch of north ring road.', location: 'Ward 2 - North Zone', category: 'Electric', cost_eth: 60, status: 'Active', votes: 67, ai_priority: 55, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=200&fit=crop' },
        { title: 'Drainage System Blockage', description: 'Seasonal flooding due to blocked storm drains in east residential area.', location: 'Ward 4 - East District', category: 'Drainage', cost_eth: 50, status: 'Completed', votes: 54, ai_priority: 43, image_url: 'https://images.unsplash.com/photo-1504370805625-d32c54b16100?w=400&h=200&fit=crop' },
        { title: 'Park Renovation Request', description: 'Community park needs new playground equipment and landscaping updates.', location: 'Ward 5 - West District', category: 'Public', cost_eth: 30, status: 'Active', votes: 31, ai_priority: 28, image_url: 'https://images.unsplash.com/photo-1588714477688-cf28a50e94f7?w=400&h=200&fit=crop' },
        { title: 'School Building Repair', description: 'Cracked walls and leaking roof in the main hall of Ward 1 public school.', location: 'Ward 1 - Central', category: 'Education', cost_eth: 80, status: 'In Progress', votes: 89, ai_priority: 68, image_url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&h=200&fit=crop' },
    ];

    const insertIssue = db.prepare(`
    INSERT INTO issues (title, description, location, category, cost_eth, status, submitter_id, votes, ai_priority, image_url)
    VALUES (@title, @description, @location, @category, @cost_eth, @status, @submitter_id, @votes, @ai_priority, @image_url)
  `);

    const issueIds = [];
    for (const issue of issues) {
        const result = insertIssue.run({ ...issue, submitter_id: userId });
        issueIds.push(result.lastInsertRowid);
    }

    // Seed milestones for issue 1
    const milestones = [
        { issue_id: issueIds[0], title: 'Survey & Assessment', status: 'completed', funds_eth: 15.0, order_index: 1 },
        { issue_id: issueIds[0], title: 'Material Procurement', status: 'completed', funds_eth: 45.0, order_index: 2 },
        { issue_id: issueIds[0], title: 'Construction Phase 1', status: 'in-progress', funds_eth: 80.0, order_index: 3 },
        { issue_id: issueIds[0], title: 'Quality Inspection', status: 'pending', funds_eth: 10.0, order_index: 4 },
        { issue_id: issueIds[0], title: 'Final Handover', status: 'pending', funds_eth: 10.0, order_index: 5 },
    ];

    const insertMilestone = db.prepare(`
    INSERT INTO milestones (issue_id, title, status, funds_eth, order_index)
    VALUES (@issue_id, @title, @status, @funds_eth, @order_index)
  `);
    for (const m of milestones) insertMilestone.run(m);

    // Seed fund allocations
    const allocations = [
        { category: 'Roads', allocated_eth: 420, released_eth: 280 },
        { category: 'Water', allocated_eth: 310, released_eth: 190 },
        { category: 'Electric', allocated_eth: 180, released_eth: 120 },
        { category: 'Drainage', allocated_eth: 240, released_eth: 95 },
        { category: 'Public', allocated_eth: 150, released_eth: 60 },
        { category: 'Education', allocated_eth: 200, released_eth: 145 },
    ];

    const insertAlloc = db.prepare(`INSERT INTO fund_allocations (category, allocated_eth, released_eth) VALUES (@category, @allocated_eth, @released_eth)`);
    for (const a of allocations) insertAlloc.run(a);

    // Seed recent transactions
    const txs = [
        { tx_hash: '0x3f8a...c91d', type: 'Fund Release', amount_eth: 45.0, date: 'Feb 20, 2026', status: 'Confirmed', issue_id: issueIds[0] },
        { tx_hash: '0x7b2e...a4f0', type: 'Vote Cast', amount_eth: null, date: 'Feb 19, 2026', status: 'Confirmed', issue_id: issueIds[1] },
        { tx_hash: '0x1d5c...e7b3', type: 'Issue Submitted', amount_eth: null, date: 'Feb 18, 2026', status: 'Confirmed', issue_id: issueIds[2] },
        { tx_hash: '0x9a0f...b2d8', type: 'Milestone Approved', amount_eth: 80.0, date: 'Feb 17, 2026', status: 'Confirmed', issue_id: issueIds[0] },
        { tx_hash: '0x4e6d...f1a9', type: 'Fund Release', amount_eth: 15.0, date: 'Feb 16, 2026', status: 'Confirmed', issue_id: issueIds[0] },
    ];

    const insertTx = db.prepare(`INSERT INTO transactions (tx_hash, type, amount_eth, date, status, issue_id) VALUES (@tx_hash, @type, @amount_eth, @date, @status, @issue_id)`);
    for (const tx of txs) insertTx.run(tx);

    console.log('✅ Database seeded successfully!');
    console.log('   Test user: admin@civicpulse.dao / password123');
}

seed();
