// ============================================================
// Orton Odin — Session Store
// ============================================================

import { v4 as uuidv4 } from "uuid";
import { getDatabase } from "./init.js";
import type { Session, SessionEntry, AgentArchitecture, AgentResult } from "../types/index.js";
import { odinConfig } from "../config/index.js";

export class SessionStore {
  private db = getDatabase();

  createSession(name: string, maxAgents?: number): Session {
    const id = uuidv4();
    const now = Date.now();
    const session: Session = {
      id,
      name,
      createdAt: new Date(now),
      updatedAt: new Date(now),
      maxAgents: maxAgents ?? odinConfig.session.maxAgentsDefault,
      provider: odinConfig.defaultProvider,
      model: odinConfig.defaultModel,
      history: [],
    };

    this.db.prepare(`
      INSERT INTO sessions (id, name, created_at, updated_at, max_agents, provider, model, data)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, now, now, session.maxAgents, session.provider, session.model, JSON.stringify({}));

    return session;
  }

  getSession(id: string): Session | null {
    const row = this.db.prepare("SELECT * FROM sessions WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    if (!row) return null;
    const entries = this.getSessionEntries(id);
    return {
      id: row.id as string,
      name: row.name as string,
      createdAt: new Date(row.created_at as number),
      updatedAt: new Date(row.updated_at as number),
      maxAgents: row.max_agents as number,
      provider: row.provider as Session["provider"],
      model: row.model as string,
      history: entries,
    };
  }

  listSessions(): Session[] {
    const rows = this.db.prepare("SELECT * FROM sessions ORDER BY updated_at DESC").all() as Record<string, unknown>[];
    return rows.map(row => ({
      id: row.id as string,
      name: row.name as string,
      createdAt: new Date(row.created_at as number),
      updatedAt: new Date(row.updated_at as number),
      maxAgents: row.max_agents as number,
      provider: row.provider as Session["provider"],
      model: row.model as string,
      history: [],
    }));
  }

  private getSessionEntries(sessionId: string): SessionEntry[] {
    const rows = this.db
      .prepare("SELECT * FROM session_entries WHERE session_id = ? ORDER BY timestamp ASC")
      .all(sessionId) as Record<string, unknown>[];
    return rows.map(row => ({
      id: row.id as string,
      timestamp: new Date(row.timestamp as number),
      prompt: row.prompt as string,
      architecture: row.architecture ? JSON.parse(row.architecture as string) as AgentArchitecture : undefined,
      results: row.results ? JSON.parse(row.results as string) as AgentResult[] : undefined,
      status: row.status as SessionEntry["status"],
      tokensUsed: row.tokens_used as number,
    }));
  }

  addEntry(sessionId: string, prompt: string): SessionEntry {
    const id = uuidv4();
    const now = Date.now();
    const entry: SessionEntry = {
      id,
      timestamp: new Date(now),
      prompt,
      status: "pending",
      tokensUsed: 0,
    };
    this.db.prepare(`
      INSERT INTO session_entries (id, session_id, timestamp, prompt, status, tokens_used)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, sessionId, now, prompt, "pending", 0);
    this.db.prepare("UPDATE sessions SET updated_at = ? WHERE id = ?").run(now, sessionId);
    return entry;
  }

  updateEntry(entryId: string, updates: Partial<SessionEntry>): void {
    if (updates.architecture !== undefined) {
      this.db.prepare("UPDATE session_entries SET architecture = ? WHERE id = ?").run(JSON.stringify(updates.architecture), entryId);
    }
    if (updates.results !== undefined) {
      this.db.prepare("UPDATE session_entries SET results = ? WHERE id = ?").run(JSON.stringify(updates.results), entryId);
    }
    if (updates.status !== undefined) {
      this.db.prepare("UPDATE session_entries SET status = ? WHERE id = ?").run(updates.status, entryId);
    }
    if (updates.tokensUsed !== undefined) {
      this.db.prepare("UPDATE session_entries SET tokens_used = ? WHERE id = ?").run(updates.tokensUsed, entryId);
    }
  }

  deleteSession(id: string): void {
    this.db.prepare("DELETE FROM sessions WHERE id = ?").run(id);
  }
}

export const sessionStore = new SessionStore();
