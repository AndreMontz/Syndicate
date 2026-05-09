import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { config } from "./config";
import { db } from "./db";

export interface AuthedRequest extends Request {
  userId?: number;
  agentName?: string;
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function signToken(userId: number, agentName: string): string {
  return jwt.sign({ uid: userId, an: agentName }, config.jwtSecret, {
    expiresIn: "30d",
  });
}

export function verifyToken(token: string): { uid: number; an: string } | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { uid: number; an: string };
    return payload;
  } catch {
    return null;
  }
}

export function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "missing_token" });
  }
  const token = header.slice(7);
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ error: "invalid_token" });
  const user = db.prepare("SELECT id, banned FROM users WHERE id = ?").get(payload.uid) as
    | { id: number; banned: number }
    | undefined;
  if (!user) return res.status(401).json({ error: "user_not_found" });
  if (user.banned) return res.status(403).json({ error: "banned" });
  req.userId = payload.uid;
  req.agentName = payload.an;
  db.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?").run(Date.now(), payload.uid);
  next();
}
