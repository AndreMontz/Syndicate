import { db } from "../db";

export function ensureSeason() {
  const active = db.prepare("SELECT * FROM seasons WHERE active = 1 ORDER BY id DESC LIMIT 1").get() as
    | { id: number; name: string; starts_at: number; ends_at: number }
    | undefined;
  if (active && Date.now() < active.ends_at) return active;
  if (active) db.prepare("UPDATE seasons SET active = 0 WHERE id = ?").run(active.id);
  const startsAt = Date.now();
  const endsAt = startsAt + 1000 * 60 * 60 * 24 * 14; // 14 dias
  const r = db
    .prepare("INSERT INTO seasons (name, starts_at, ends_at, active) VALUES (?, ?, ?, 1)")
    .run("Temporada Carmesim", startsAt, endsAt);
  return { id: Number(r.lastInsertRowid), name: "Temporada Carmesim", starts_at: startsAt, ends_at: endsAt };
}

export function getActiveSeason() {
  return ensureSeason();
}

export function getSeasonLeaderboard(limit = 50) {
  return db.prepare(
    `SELECT u.id, u.agent_name, p.level, p.reputation, p.season_score, p.credits, p.faction
     FROM profiles p
     JOIN users u ON u.id = p.user_id
     ORDER BY p.season_score DESC, p.reputation DESC
     LIMIT ?`
  ).all(limit);
}

export function getReputationLeaderboard(limit = 50) {
  return db.prepare(
    `SELECT u.id, u.agent_name, p.level, p.reputation, p.faction
     FROM profiles p
     JOIN users u ON u.id = p.user_id
     ORDER BY p.reputation DESC
     LIMIT ?`
  ).all(limit);
}

export function getWealthLeaderboard(limit = 50) {
  return db.prepare(
    `SELECT u.id, u.agent_name, p.level, p.credits, p.faction
     FROM profiles p
     JOIN users u ON u.id = p.user_id
     ORDER BY p.credits DESC
     LIMIT ?`
  ).all(limit);
}
