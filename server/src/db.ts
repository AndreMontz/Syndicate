import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { config } from "./config";

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });

export const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      agent_name TEXT UNIQUE NOT NULL,
      avatar TEXT DEFAULT 'default',
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      banned INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      reputation INTEGER DEFAULT 0,
      faction TEXT DEFAULT 'unaligned',
      energy INTEGER DEFAULT 100,
      energy_max INTEGER DEFAULT 100,
      energy_updated_at INTEGER NOT NULL,
      credits INTEGER DEFAULT 500,
      data_shards INTEGER DEFAULT 0,
      scrap INTEGER DEFAULT 0,
      chips INTEGER DEFAULT 0,
      premium INTEGER DEFAULT 0,
      season_score INTEGER DEFAULT 0,
      prestige_level INTEGER DEFAULT 0,
      research_points INTEGER DEFAULT 0,
      research_unlocked TEXT DEFAULT '[]',
      collection_unlocked TEXT DEFAULT '[]',
      title TEXT DEFAULT '',
      tactic TEXT DEFAULT 'balanced'
    );

    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      template_id TEXT NOT NULL,
      rarity TEXT NOT NULL,
      prefix TEXT,
      suffix TEXT,
      power INTEGER DEFAULT 0,
      stats TEXT DEFAULT '{}',
      qty INTEGER DEFAULT 1,
      bound INTEGER DEFAULT 0,
      equipped_slot TEXT,
      acquired_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_items_owner ON items(owner_id);
    CREATE INDEX IF NOT EXISTS idx_items_template ON items(template_id);

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      job_template_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      claimed INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_jobs_user ON jobs(user_id);

    CREATE TABLE IF NOT EXISTS crafts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipe_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      claimed INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_crafts_user ON crafts(user_id);

    CREATE TABLE IF NOT EXISTS market_listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_id INTEGER REFERENCES items(id) ON DELETE SET NULL,
      template_id TEXT NOT NULL,
      rarity TEXT NOT NULL,
      qty INTEGER NOT NULL,
      price INTEGER NOT NULL,
      buyout INTEGER DEFAULT 0,
      auction INTEGER DEFAULT 0,
      ends_at INTEGER,
      top_bid INTEGER,
      top_bidder_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      payload TEXT DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS idx_market_status ON market_listings(status);

    CREATE TABLE IF NOT EXISTS market_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_id TEXT NOT NULL,
      rarity TEXT NOT NULL,
      qty INTEGER NOT NULL,
      price INTEGER NOT NULL,
      sold_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_history_template ON market_history(template_id);

    CREATE TABLE IF NOT EXISTS guilds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      tag TEXT UNIQUE NOT NULL,
      leader_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      treasury INTEGER DEFAULT 0,
      faction TEXT DEFAULT 'unaligned',
      score INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS guild_members (
      guild_id INTEGER NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT DEFAULT 'member',
      contribution INTEGER DEFAULT 0,
      joined_at INTEGER NOT NULL,
      PRIMARY KEY (guild_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS idx_guild_members_user ON guild_members(user_id);

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel TEXT NOT NULL,
      from_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      to_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_chat_channel ON chat_messages(channel, created_at);

    CREATE TABLE IF NOT EXISTS combat_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attacker_id INTEGER NOT NULL,
      defender_id INTEGER,
      defender_npc TEXT,
      result TEXT NOT NULL,
      attacker_power INTEGER,
      defender_power INTEGER,
      log TEXT NOT NULL,
      rewards TEXT DEFAULT '{}',
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_combat_attacker ON combat_logs(attacker_id, created_at);

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      payload TEXT DEFAULT '{}',
      read INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, created_at);

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      kind TEXT NOT NULL,
      payload TEXT DEFAULT '{}',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seasons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      starts_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      active INTEGER DEFAULT 1
    );
  `);
}
