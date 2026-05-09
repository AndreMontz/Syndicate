import { Router } from "express";
import { z } from "zod";
import { db } from "../db";
import { hashPassword, signToken, verifyPassword } from "../auth";

const router = Router();

const RegisterSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(6).max(80),
  agent_name: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_-]+$/),
});

router.post("/register", (req, res) => {
  const parse = RegisterSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "invalid_payload", detail: parse.error.flatten() });
  const { email, password, agent_name } = parse.data;
  const existsEmail = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existsEmail) return res.status(409).json({ error: "email_taken" });
  const existsName = db.prepare("SELECT id FROM users WHERE agent_name = ?").get(agent_name);
  if (existsName) return res.status(409).json({ error: "name_taken" });
  const now = Date.now();
  const r = db
    .prepare("INSERT INTO users (email, password_hash, agent_name, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)")
    .run(email, hashPassword(password), agent_name, now, now);
  const userId = Number(r.lastInsertRowid);
  db.prepare(
    `INSERT INTO profiles (user_id, energy_updated_at) VALUES (?, ?)`
  ).run(userId, now);
  const token = signToken(userId, agent_name);
  res.json({ token, user: { id: userId, email, agent_name } });
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/login", (req, res) => {
  const parse = LoginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "invalid_payload" });
  const { email, password } = parse.data;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as
    | { id: number; password_hash: string; agent_name: string; banned: number }
    | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "invalid_credentials" });
  }
  if (user.banned) return res.status(403).json({ error: "banned" });
  const token = signToken(user.id, user.agent_name);
  res.json({ token, user: { id: user.id, email, agent_name: user.agent_name } });
});

export default router;
