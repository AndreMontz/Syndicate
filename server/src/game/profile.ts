import { db } from "../db";

export interface Profile {
  user_id: number;
  level: number;
  xp: number;
  reputation: number;
  faction: string;
  energy: number;
  energy_max: number;
  energy_updated_at: number;
  credits: number;
  data_shards: number;
  scrap: number;
  chips: number;
  premium: number;
  season_score: number;
  prestige_level: number;
  research_points: number;
  research_unlocked: string;
  collection_unlocked: string;
  title: string;
  tactic: string;
}

const ENERGY_REGEN_PER_MIN = 1; // 1 energy per minute

export function getProfile(userId: number): Profile {
  const p = db.prepare("SELECT * FROM profiles WHERE user_id = ?").get(userId) as Profile;
  return updateEnergy(p);
}

export function updateEnergy(p: Profile): Profile {
  const now = Date.now();
  const diffMin = (now - p.energy_updated_at) / 60000;
  if (diffMin > 0 && p.energy < p.energy_max) {
    const gained = Math.floor(diffMin * ENERGY_REGEN_PER_MIN);
    if (gained > 0) {
      const newEnergy = Math.min(p.energy_max, p.energy + gained);
      const consumedMin = gained / ENERGY_REGEN_PER_MIN;
      const newUpdatedAt = p.energy_updated_at + consumedMin * 60000;
      db.prepare(
        "UPDATE profiles SET energy = ?, energy_updated_at = ? WHERE user_id = ?"
      ).run(newEnergy, newUpdatedAt, p.user_id);
      p.energy = newEnergy;
      p.energy_updated_at = newUpdatedAt;
    }
  }
  return p;
}

export function spendEnergy(userId: number, amount: number): boolean {
  const p = getProfile(userId);
  if (p.energy < amount) return false;
  db.prepare("UPDATE profiles SET energy = energy - ? WHERE user_id = ?").run(amount, userId);
  return true;
}

export function addEnergy(userId: number, amount: number) {
  db.prepare(
    "UPDATE profiles SET energy = MIN(energy_max, energy + ?) WHERE user_id = ?"
  ).run(amount, userId);
}

export function addCredits(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET credits = credits + ? WHERE user_id = ?").run(amount, userId);
}

export function addData(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET data_shards = data_shards + ? WHERE user_id = ?").run(amount, userId);
}

export function addScrap(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET scrap = scrap + ? WHERE user_id = ?").run(amount, userId);
}

export function addChips(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET chips = chips + ? WHERE user_id = ?").run(amount, userId);
}

export function addReputation(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET reputation = MAX(0, reputation + ?) WHERE user_id = ?").run(amount, userId);
}

export function xpRequiredForLevel(level: number): number {
  return Math.floor(50 + Math.pow(level, 2.1) * 30);
}

export function addXp(userId: number, amount: number): { leveledUp: boolean; newLevel: number } {
  const p = getProfile(userId);
  let xp = p.xp + amount;
  let level = p.level;
  let leveledUp = false;
  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level);
    level += 1;
    leveledUp = true;
  }
  if (leveledUp) {
    db.prepare(
      "UPDATE profiles SET xp = ?, level = ?, energy_max = energy_max + 5, research_points = research_points + 1 WHERE user_id = ?"
    ).run(xp, level, userId);
  } else {
    db.prepare("UPDATE profiles SET xp = ? WHERE user_id = ?").run(xp, userId);
  }
  return { leveledUp, newLevel: level };
}

export function addSeasonScore(userId: number, amount: number) {
  db.prepare("UPDATE profiles SET season_score = season_score + ? WHERE user_id = ?").run(amount, userId);
}

export function chargeCredits(userId: number, amount: number): boolean {
  const r = db.prepare(
    "UPDATE profiles SET credits = credits - ? WHERE user_id = ? AND credits >= ?"
  ).run(amount, userId, amount);
  return r.changes > 0;
}

export function setTactic(userId: number, tactic: string) {
  if (!["aggressive", "balanced", "defensive", "stealth", "economic"].includes(tactic)) return false;
  db.prepare("UPDATE profiles SET tactic = ? WHERE user_id = ?").run(tactic, userId);
  return true;
}
