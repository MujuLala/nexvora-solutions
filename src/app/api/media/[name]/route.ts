import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/server/store";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", svg: "image/svg+xml" };

/** Serves images uploaded from the dashboard (stored in the data folder, not in /public). */
export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp|avif|gif|svg)$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": TYPES[name.split(".")[1]!]!, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
