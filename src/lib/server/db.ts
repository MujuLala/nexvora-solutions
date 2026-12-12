import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Postgres (Neon) for the dashboard data, so it survives on serverless hosts like Vercel.
 * When DATABASE_URL is not set (local `npm run dev`), the store keeps using JSON files in ./.data.
 *
 * Tables (created once, also safe to run again):
 *   nx_store (name text primary key, data jsonb, updated_at)   — one row per collection: users, leads, site …
 *   nx_media (name text primary key, type text, bytes bytea)    — images uploaded from the dashboard
 */
let client: NeonQueryFunction<false, false> | null = null;
let ready: Promise<void> | null = null;

// a real connection string only: DATABASE_URL=off (or anything else) keeps the JSON files, so local tests can never touch the live database
export const hasDb = () => /^postgres(ql)?:\/\//i.test(process.env["DATABASE_URL"] ?? "");

export async function db(): Promise<NeonQueryFunction<false, false>> {
  if (!client) client = neon(process.env["DATABASE_URL"]!);
  if (!ready) {
    const sql = client;
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS nx_store (name text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS nx_media (name text PRIMARY KEY, type text NOT NULL, bytes bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;
    })().catch((e) => {
      ready = null; // try again on the next request
      throw e;
    });
  }
  await ready;
  return client;
}

/** one collection, or undefined when it was never saved */
export async function dbRead<T>(name: string): Promise<T | undefined> {
  const sql = await db();
  const rows = (await sql`SELECT data FROM nx_store WHERE name = ${name}`) as { data: T }[];
  return rows[0]?.data;
}

export async function dbWrite(name: string, data: unknown): Promise<void> {
  const sql = await db();
  const json = JSON.stringify(data);
  await sql`INSERT INTO nx_store (name, data, updated_at) VALUES (${name}, ${json}::jsonb, now())
            ON CONFLICT (name) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
}

/** stores the value only if the name is still empty; returns whatever is stored afterwards */
export async function dbWriteOnce<T>(name: string, data: T): Promise<T> {
  const sql = await db();
  await sql`INSERT INTO nx_store (name, data) VALUES (${name}, ${JSON.stringify(data)}::jsonb) ON CONFLICT (name) DO NOTHING`;
  return (await dbRead<T>(name)) ?? data;
}

export async function dbSaveMedia(name: string, type: string, bytes: Buffer): Promise<void> {
  const sql = await db();
  await sql`INSERT INTO nx_media (name, type, bytes) VALUES (${name}, ${type}, ${"\\x" + bytes.toString("hex")}::bytea)
            ON CONFLICT (name) DO NOTHING`;
}

export async function dbReadMedia(name: string): Promise<{ type: string; bytes: Buffer } | null> {
  const sql = await db();
  const rows = (await sql`SELECT type, encode(bytes, 'base64') AS b64 FROM nx_media WHERE name = ${name}`) as { type: string; b64: string }[];
  const r = rows[0];
  return r ? { type: r.type, bytes: Buffer.from(r.b64, "base64") } : null;
}
