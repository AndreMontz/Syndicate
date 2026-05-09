import { db } from "../db";
import { RESEARCH_BY_ID } from "./data";
import { getProfile } from "./profile";

export function unlock(userId: number, nodeId: string) {
  const node = RESEARCH_BY_ID[nodeId];
  if (!node) return { error: "unknown_node" };
  const profile = getProfile(userId);
  const unlocked: string[] = JSON.parse(profile.research_unlocked || "[]");
  if (unlocked.includes(nodeId)) return { error: "already_unlocked" };
  if (node.prereq) {
    for (const pr of node.prereq) {
      if (!unlocked.includes(pr)) return { error: "missing_prereq:" + pr };
    }
  }
  if (profile.research_points < node.cost) return { error: "not_enough_points" };
  unlocked.push(nodeId);
  db.prepare(
    "UPDATE profiles SET research_unlocked = ?, research_points = research_points - ? WHERE user_id = ?"
  ).run(JSON.stringify(unlocked), node.cost, userId);
  return { ok: true };
}
