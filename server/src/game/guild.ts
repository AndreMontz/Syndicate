import { db } from "../db";
import { chargeCredits } from "./profile";

const CREATE_COST = 5000;

export interface Guild {
  id: number;
  name: string;
  tag: string;
  leader_id: number;
  treasury: number;
  faction: string;
  score: number;
  description: string;
  created_at: number;
}

export function getGuildOf(userId: number): (Guild & { role: string }) | null {
  const m = db
    .prepare(
      `SELECT g.*, gm.role FROM guilds g JOIN guild_members gm ON gm.guild_id = g.id
       WHERE gm.user_id = ?`
    )
    .get(userId) as (Guild & { role: string }) | undefined;
  return m ?? null;
}

export function getGuild(guildId: number): Guild | null {
  return (db.prepare("SELECT * FROM guilds WHERE id = ?").get(guildId) as Guild | undefined) ?? null;
}

export function listMembers(guildId: number) {
  return db
    .prepare(
      `SELECT u.id, u.agent_name, gm.role, gm.contribution, gm.joined_at, p.level, p.reputation
       FROM guild_members gm
       JOIN users u ON u.id = gm.user_id
       JOIN profiles p ON p.user_id = u.id
       WHERE gm.guild_id = ?
       ORDER BY gm.contribution DESC`
    )
    .all(guildId);
}

export function createGuild(userId: number, name: string, tag: string, faction: string) {
  if (getGuildOf(userId)) return { error: "already_in_guild" };
  if (!/^[a-zA-Z0-9 _-]{3,20}$/.test(name)) return { error: "invalid_name" };
  if (!/^[A-Z0-9]{2,5}$/.test(tag)) return { error: "invalid_tag" };
  if (!chargeCredits(userId, CREATE_COST)) return { error: "not_enough_credits" };

  try {
    const r = db
      .prepare(
        "INSERT INTO guilds (name, tag, leader_id, faction, created_at) VALUES (?, ?, ?, ?, ?)"
      )
      .run(name, tag, userId, faction, Date.now());
    const gid = Number(r.lastInsertRowid);
    db.prepare(
      "INSERT INTO guild_members (guild_id, user_id, role, joined_at) VALUES (?, ?, 'leader', ?)"
    ).run(gid, userId, Date.now());
    db.prepare("UPDATE profiles SET faction = ? WHERE user_id = ?").run(faction, userId);
    return { id: gid };
  } catch (e: any) {
    return { error: "duplicate", detail: e.message };
  }
}

export function joinGuild(userId: number, guildId: number) {
  if (getGuildOf(userId)) return { error: "already_in_guild" };
  const g = getGuild(guildId);
  if (!g) return { error: "guild_not_found" };
  db.prepare(
    "INSERT INTO guild_members (guild_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)"
  ).run(guildId, userId, Date.now());
  db.prepare("UPDATE profiles SET faction = ? WHERE user_id = ?").run(g.faction, userId);
  return { ok: true };
}

export function leaveGuild(userId: number) {
  const m = getGuildOf(userId);
  if (!m) return { error: "not_in_guild" };
  if (m.role === "leader") {
    const others = db
      .prepare("SELECT user_id FROM guild_members WHERE guild_id = ? AND user_id != ? LIMIT 1")
      .get(m.id, userId) as { user_id: number } | undefined;
    if (others) {
      db.prepare("UPDATE guilds SET leader_id = ? WHERE id = ?").run(others.user_id, m.id);
      db.prepare(
        "UPDATE guild_members SET role = 'leader' WHERE guild_id = ? AND user_id = ?"
      ).run(m.id, others.user_id);
    } else {
      db.prepare("DELETE FROM guilds WHERE id = ?").run(m.id);
    }
  }
  db.prepare("DELETE FROM guild_members WHERE guild_id = ? AND user_id = ?").run(m.id, userId);
  db.prepare("UPDATE profiles SET faction = 'unaligned' WHERE user_id = ?").run(userId);
  return { ok: true };
}

export function donateCredits(userId: number, amount: number) {
  if (amount <= 0) return { error: "invalid_amount" };
  const m = getGuildOf(userId);
  if (!m) return { error: "not_in_guild" };
  if (!chargeCredits(userId, amount)) return { error: "not_enough_credits" };
  db.prepare("UPDATE guilds SET treasury = treasury + ?, score = score + ? WHERE id = ?").run(
    amount,
    Math.floor(amount / 10),
    m.id
  );
  db.prepare(
    "UPDATE guild_members SET contribution = contribution + ? WHERE guild_id = ? AND user_id = ?"
  ).run(amount, m.id, userId);
  return { ok: true };
}

export function listAllGuilds(limit = 50) {
  return db.prepare(
    `SELECT g.*, COUNT(gm.user_id) AS members
     FROM guilds g
     LEFT JOIN guild_members gm ON gm.guild_id = g.id
     GROUP BY g.id
     ORDER BY g.score DESC
     LIMIT ?`
  ).all(limit);
}
