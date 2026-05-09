import { db } from "../db";
import { NPCS_BY_ID, NpcTemplate } from "./data";
import { addItemToInventory, rollDropFromPool, totalEquippedPower } from "./items";
import {
  addCredits,
  addXp,
  addEnergy,
  spendEnergy,
  addReputation,
  addSeasonScore,
  getProfile,
} from "./profile";

interface CombatStats {
  power: number;
  attack: number;
  defense: number;
  crit: number;
  control: number;
  support: number;
  luck: number;
  income: number;
}

function getStatsForUser(userId: number, tactic: string): CombatStats {
  const { power, stats } = totalEquippedPower(userId);
  const profile = getProfile(userId);
  const attack = stats.attack ?? 0;
  const defense = stats.defense ?? 0;
  const crit = stats.crit ?? 0;
  const control = stats.control ?? 0;
  const support = stats.support ?? 0;
  const luck = stats.luck ?? 0;
  const income = stats.income ?? 0;
  // Level scaling
  const lvlBonus = profile.level * 4;
  const totalPower = power + lvlBonus;
  // Tactic shifts
  let mAtk = 1, mDef = 1;
  if (tactic === "aggressive") { mAtk = 1.25; mDef = 0.85; }
  if (tactic === "defensive") { mAtk = 0.85; mDef = 1.25; }
  if (tactic === "stealth") { mAtk = 1.1; mDef = 0.95; }
  if (tactic === "economic") { mAtk = 0.95; mDef = 0.95; }
  return {
    power: totalPower,
    attack: attack * mAtk + lvlBonus,
    defense: defense * mDef + lvlBonus,
    crit,
    control,
    support,
    luck,
    income,
  };
}

function npcStatsToCombat(npc: NpcTemplate): CombatStats {
  return {
    power: npc.power,
    attack: npc.power * 0.45,
    defense: npc.power * 0.35,
    crit: 4,
    control: 0,
    support: 0,
    luck: 0,
    income: 0,
  };
}

interface CombatResult {
  result: "win" | "lose";
  log: string[];
  rewards: {
    credits: number;
    xp: number;
    rep: number;
    items: { templateId: string; rarity: string; prefix: string | null; suffix: string | null }[];
  };
  attackerStats: CombatStats;
  defenderStats: CombatStats;
}

function resolveBattle(a: CombatStats, b: CombatStats, label: { a: string; b: string }): { winner: "a" | "b"; log: string[] } {
  const log: string[] = [];
  let aHp = 100 + a.defense * 4 + a.support * 3;
  let bHp = 100 + b.defense * 4 + b.support * 3;
  let round = 0;
  while (aHp > 0 && bHp > 0 && round < 12) {
    round++;
    const aDmgRaw = Math.max(1, a.attack * (0.85 + Math.random() * 0.3) - b.defense * 0.5);
    const aCrit = Math.random() * 100 < Math.min(60, a.crit + 5) ? 1.7 : 1;
    const aDmg = Math.round(aDmgRaw * aCrit);
    bHp -= aDmg;
    log.push(`R${round}: ${label.a} ataca ${label.b} (${aDmg}${aCrit > 1 ? " CRIT" : ""}). HP ${label.b}: ${Math.max(0, Math.round(bHp))}`);
    if (bHp <= 0) break;
    const bDmgRaw = Math.max(1, b.attack * (0.85 + Math.random() * 0.3) - a.defense * 0.5);
    const bCrit = Math.random() * 100 < Math.min(60, b.crit + 5) ? 1.7 : 1;
    const bDmg = Math.round(bDmgRaw * bCrit);
    aHp -= bDmg;
    log.push(`R${round}: ${label.b} contra-ataca ${label.a} (${bDmg}${bCrit > 1 ? " CRIT" : ""}). HP ${label.a}: ${Math.max(0, Math.round(aHp))}`);
  }
  return { winner: aHp >= bHp ? "a" : "b", log };
}

export function fightNpc(userId: number, npcId: string): CombatResult | { error: string } {
  const npc = NPCS_BY_ID[npcId];
  if (!npc) return { error: "unknown_npc" };
  const profile = getProfile(userId);
  if (profile.energy < npc.energy) return { error: "not_enough_energy" };
  spendEnergy(userId, npc.energy);

  const a = getStatsForUser(userId, profile.tactic);
  const b = npcStatsToCombat(npc);
  const battle = resolveBattle(a, b, { a: profile.title || `Agente#${userId}`, b: npc.name });
  const win = battle.winner === "a";

  const rewards: CombatResult["rewards"] = { credits: 0, xp: 0, rep: 0, items: [] };
  if (win) {
    const credBase = npc.rewardCredits[0] + Math.floor(Math.random() * (npc.rewardCredits[1] - npc.rewardCredits[0]));
    const incomeBoost = 1 + (a.income || 0) / 100;
    rewards.credits = Math.round(credBase * incomeBoost);
    rewards.xp = npc.rewardXp;
    rewards.rep = Math.round(npc.power / 30);
    addCredits(userId, rewards.credits);
    addXp(userId, rewards.xp);
    addReputation(userId, rewards.rep);
    addSeasonScore(userId, rewards.credits);
    if (npc.itemPool) {
      const drops = 1 + (Math.random() < 0.25 ? 1 : 0) + (npc.difficulty === "boss" ? 1 : 0);
      for (let i = 0; i < drops; i++) {
        const drop = rollDropFromPool(npc.itemPool, a.luck);
        addItemToInventory({
          ownerId: userId,
          templateId: drop.templateId,
          rarity: drop.rarity,
          prefix: drop.prefix,
          suffix: drop.suffix,
          qty: 1,
        });
        rewards.items.push(drop);
      }
    }
  } else {
    addEnergy(userId, Math.floor(npc.energy / 3));
  }

  db.prepare(
    `INSERT INTO combat_logs (attacker_id, defender_id, defender_npc, result, attacker_power, defender_power, log, rewards, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(userId, null, npc.id, win ? "win" : "lose", a.power, b.power, JSON.stringify(battle.log), JSON.stringify(rewards), Date.now());

  return { result: win ? "win" : "lose", log: battle.log, rewards, attackerStats: a, defenderStats: b };
}

export function fightPlayer(attackerId: number, defenderId: number): CombatResult | { error: string } {
  if (attackerId === defenderId) return { error: "self_target" };
  const defenderUser = db.prepare("SELECT id, agent_name FROM users WHERE id = ?").get(defenderId) as
    | { id: number; agent_name: string }
    | undefined;
  if (!defenderUser) return { error: "defender_not_found" };
  const ap = getProfile(attackerId);
  if (ap.energy < 20) return { error: "not_enough_energy" };
  spendEnergy(attackerId, 20);

  const dp = getProfile(defenderId);
  const a = getStatsForUser(attackerId, ap.tactic);
  const b = getStatsForUser(defenderId, dp.tactic);
  const battle = resolveBattle(a, b, { a: ap.title || `Agente#${attackerId}`, b: defenderUser.agent_name });
  const win = battle.winner === "a";

  const rewards: CombatResult["rewards"] = { credits: 0, xp: 0, rep: 0, items: [] };
  if (win) {
    // PvP: small steal of credits proportional to defender wallet
    const stolen = Math.min(500, Math.floor(dp.credits * 0.02));
    if (stolen > 0) {
      db.prepare("UPDATE profiles SET credits = MAX(0, credits - ?) WHERE user_id = ?").run(stolen, defenderId);
      addCredits(attackerId, stolen);
    }
    rewards.credits = stolen;
    rewards.xp = 30 + Math.floor(b.power / 8);
    rewards.rep = 4;
    addXp(attackerId, rewards.xp);
    addReputation(attackerId, rewards.rep);
    addSeasonScore(attackerId, rewards.credits + rewards.xp * 2);

    db.prepare(
      `INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, ?, ?, ?)`
    ).run(defenderId, "pvp_loss", JSON.stringify({ attacker: ap.title || `Agente#${attackerId}`, stolen }), Date.now());
  } else {
    db.prepare(
      `INSERT INTO notifications (user_id, kind, payload, created_at) VALUES (?, ?, ?, ?)`
    ).run(defenderId, "pvp_defended", JSON.stringify({ attacker: ap.title || `Agente#${attackerId}` }), Date.now());
  }

  db.prepare(
    `INSERT INTO combat_logs (attacker_id, defender_id, defender_npc, result, attacker_power, defender_power, log, rewards, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(attackerId, defenderId, null, win ? "win" : "lose", a.power, b.power, JSON.stringify(battle.log), JSON.stringify(rewards), Date.now());

  return { result: win ? "win" : "lose", log: battle.log, rewards, attackerStats: a, defenderStats: b };
}

export function getCombatHistory(userId: number, limit = 20) {
  return db
    .prepare(
      "SELECT * FROM combat_logs WHERE attacker_id = ? OR defender_id = ? ORDER BY created_at DESC LIMIT ?"
    )
    .all(userId, userId, limit);
}
