// ============================================================
// Orton Odin — Database Initialization
// ============================================================

import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { dirname } from "path";
import { odinConfig } from "../config/index.js";

export function initDatabase(): Database.Database {
  const dbPath = odinConfig.session.dbPath;
  mkdirSync(dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      max_agents INTEGER NOT NULL DEFAULT 8,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      data JSON
    );
  `);

  // Session entries table
  db.exec(`
    CREATE TABLE IF NOT EXISTS session_entries (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      timestamp INTEGER NOT NULL,
      prompt TEXT NOT NULL,
      architecture JSON,
      results JSON,
      status TEXT NOT NULL DEFAULT 'pending',
      tokens_used INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
  `);

  // Agent stack history
  db.exec(`
    CREATE TABLE IF NOT EXISTS agent_stacks (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
      entry_id TEXT NOT NULL REFERENCES session_entries(id) ON DELETE CASCADE,
      agent_id TEXT NOT NULL,
      agent_name TEXT NOT NULL,
      agent_role TEXT NOT NULL,
      tokens_used INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      output TEXT,
      created_at INTEGER NOT NULL
    );
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_session_entries_session ON session_entries(session_id);
    CREATE INDEX IF NOT EXISTS idx_agent_stacks_session ON agent_stacks(session_id);
  `);

  return db;
}

let _db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!_db) {
    _db = initDatabase();
  }
  return _db;
}
