import { db } from "../db";
import { JOBS_BY_ID } from "./data";
import { addItemToInventory, rollDropFromPool, totalEquippedPower } from "./items";
import {
  addChips,
  addCredits,
  addData,
  addReputation,
  addScrap,
  addSeasonScore,
  addXp,
  getProfile,
  spendEnergy,
} from "./profile";

const MAX_CONCURRENT_JOBS = 1;

export function getActiveJobs(userId: number) {
  return db
    .prepare(
      "SELECT * FROM jobs WHERE user_id = ? AND claimed = 0 ORDER BY started_at DESC"
    )
    .all(userId) as {
      id: number;
      job_template_id: string;
      started_at: number;
      ends_at: number;
      claimed: number;
    }[];
}

export function getJobMaxSlots(userId: number): number {
  const profile = getProfile(userId);
  const unlocked: string[] = JSON.parse(profile.research_unlocked || "[]");
  return MAX_CONCURRENT_JOBS + (unlocked.includes("auto_3") ? 1 : 0);
}

export function startJob(userId: number, jobId: string): { error?: string; job?: any } {
  const tpl = JOBS_BY_ID[jobId];
  if (!tpl) return { error: "unknown_job" };
  const profile = getProfile(userId);
  if (profile.level < tpl.minLevel) return { error: "level_too_low" };
  if (tpl.reqRep && profile.reputation < tpl.reqRep) return { error: "rep_too_low" };

  const active = getActiveJobs(userId);
  if (active.length >= getJobMaxSlots(userId)) return { error: "all_slots_busy" };

  if (!spendEnergy(userId, tpl.energy)) return { error: "not_enough_energy" };

  const now = Date.now();
  const result = db
    .prepare(
      "INSERT INTO jobs (user_id, job_template_id, started_at, ends_at, claimed) VALUES (?, ?, ?, ?, 0)"
    )
    .run(userId, jobId, now, now + tpl.durationSec * 1000);
  return {
    job: {
      id: Number(result.lastInsertRowid),
      job_template_id: jobId,
      started_at: now,
      ends_at: now + tpl.durationSec * 1000,
      claimed: 0,
    },
  };
}

export function claimJob(userId: number, dbJobId: number) {
  const job = db
    .prepare("SELECT * FROM jobs WHERE id = ? AND user_id = ?")
    .get(dbJobId, userId) as {
      id: number;
      job_template_id: string;
      ends_at: number;
      claimed: number;
    } | undefined;
  if (!job) return { error: "job_not_found" };
  if (job.claimed) return { error: "already_claimed" };
  if (Date.now() < job.ends_at) return { error: "not_done_yet" };

  const tpl = JOBS_BY_ID[job.job_template_id];
  if (!tpl) return { error: "unknown_template" };

  const credits = tpl.rewards.credits[0] +
    Math.floor(Math.random() * (tpl.rewards.credits[1] - tpl.rewards.credits[0] + 1));
  const xp = tpl.rewards.xp;
  const dataAmt = tpl.rewards.data
    ? tpl.rewards.data[0] + Math.floor(Math.random() * (tpl.rewards.data[1] - tpl.rewards.data[0] + 1))
    : 0;
  const scrapAmt = tpl.rewards.scrap
    ? tpl.rewards.scrap[0] + Math.floor(Math.random() * (tpl.rewards.scrap[1] - tpl.rewards.scrap[0] + 1))
    : 0;
  const chipsAmt = tpl.rewards.chips
    ? tpl.rewards.chips[0] + Math.floor(Math.random() * (tpl.rewards.chips[1] - tpl.rewards.chips[0] + 1))
    : 0;
  const repAmt = tpl.rewards.rep ?? 0;

  const { stats } = totalEquippedPower(userId);
  const incomeBoost = 1 + (stats.income || 0) / 100;
  const luck = stats.luck || 0;

  const finalCredits = Math.round(credits * incomeBoost);
  addCredits(userId, finalCredits);
  addXp(userId, xp);
  if (dataAmt) addData(userId, dataAmt);
  if (scrapAmt) addScrap(userId, scrapAmt);
  if (chipsAmt) addChips(userId, chipsAmt);
  if (repAmt) addReputation(userId, repAmt);
  addSeasonScore(userId, finalCredits + xp * 3);

  const items: { templateId: string; rarity: string; prefix: string | null; suffix: string | null }[] = [];
  if (tpl.rewards.itemPool) {
    const rolls = 1 + (Math.random() < 0.18 ? 1 : 0);
    for (let i = 0; i < rolls; i++) {
      const drop = rollDropFromPool(tpl.rewards.itemPool, luck);
      addItemToInventory({
        ownerId: userId,
        templateId: drop.templateId,
        rarity: drop.rarity,
        prefix: drop.prefix,
        suffix: drop.suffix,
        qty: 1,
      });
      items.push(drop);
    }
  }

  db.prepare("UPDATE jobs SET claimed = 1 WHERE id = ?").run(dbJobId);

  return {
    rewards: {
      credits: finalCredits,
      xp,
      data: dataAmt,
      scrap: scrapAmt,
      chips: chipsAmt,
      rep: repAmt,
      items,
    },
  };
}

export function clearOldJobs() {
  // Remove claimed jobs older than 24h
  db.prepare("DELETE FROM jobs WHERE claimed = 1 AND ends_at < ?").run(Date.now() - 86400000);
}
