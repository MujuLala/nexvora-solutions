import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { dbRead, dbWriteOnce, hasDb } from "./db";

const DIR = process.env["DATA_DIR"] ?? path.join(process.cwd(), ".data");

export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

let secretCache: string | null = null;
/** AUTH_SECRET from env; otherwise a random secret made once and kept in the database (Vercel) or the data folder. */
async function secret(): Promise<string> {
  if (process.env["AUTH_SECRET"]) return process.env["AUTH_SECRET"];
  if (secretCache) return secretCache;
  if (hasDb()) {
    const saved = await dbRead<string>("_secret");
    if (saved) return (secretCache = saved);
    // two first requests at once: only the first secret is stored, and both use it
    return (secretCache = await dbWriteOnce("_secret", randomBytes(32).toString("hex")));
  }
  const file = path.join(DIR, "secret.key");
  try {
    secretCache = (await fs.readFile(file, "utf8")).trim();
  } catch {
    secretCache = randomBytes(32).toString("hex");
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(file, secretCache, { mode: 0o600 });
  }
  return secretCache;
}

export const SESSION_COOKIE = "nx_session";
const TTL = 60 * 60 * 24 * 7;

export async function signSession(uid: string): Promise<string> {
  const payload = Buffer.from(JSON.stringify({ uid, exp: Math.floor(Date.now() / 1000) + TTL })).toString("base64url");
  const sig = createHmac("sha256", await secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
export async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expect = createHmac("sha256", await secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expect);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { uid: string; exp: number };
    return exp > Date.now() / 1000 ? uid : null;
  } catch {
    return null;
  }
}
export const sessionMaxAge = TTL;

/** Naive in-memory throttle for login attempts. */
const attempts = new Map<string, { n: number; t: number }>();
export function throttle(key: string, max = 8, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || now - a.t > windowMs) {
    attempts.set(key, { n: 1, t: now });
    return true;
  }
  a.n++;
  return a.n <= max;
}
