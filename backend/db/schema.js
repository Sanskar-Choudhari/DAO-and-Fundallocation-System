const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'civic_pulse.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initSchema() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password_hash TEXT,
      wallet_address TEXT UNIQUE,
      name TEXT DEFAULT 'Community Member',
      role TEXT DEFAULT 'resident',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      cost_eth REAL DEFAULT 0,
      status TEXT DEFAULT 'Active',
      submitter_id TEXT,
      votes INTEGER DEFAULT 0,
      ai_priority INTEGER DEFAULT 50,
      ai_summary TEXT,
      image_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (submitter_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      issue_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(issue_id, user_id),
      FOREIGN KEY (issue_id) REFERENCES issues(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      issue_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      funds_eth REAL DEFAULT 0,
      order_index INTEGER DEFAULT 0,
      FOREIGN KEY (issue_id) REFERENCES issues(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tx_hash TEXT,
      type TEXT,
      amount_eth REAL,
      date TEXT,
      status TEXT DEFAULT 'Confirmed',
      issue_id INTEGER,
      FOREIGN KEY (issue_id) REFERENCES issues(id)
    );

    CREATE TABLE IF NOT EXISTS fund_allocations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT UNIQUE NOT NULL,
      allocated_eth REAL DEFAULT 0,
      released_eth REAL DEFAULT 0
    );
  `);

  console.log('✅ Database schema initialized');
}

module.exports = { getDb, initSchema };
