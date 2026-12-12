import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { clientIp, geo, isBot, parseUa, recordVisit, visitorKey } from "@/lib/server/analytics";
import { throttle } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VID = "nx_vid";

/** Page-view beacon from the site (components/site/Analytics.tsx). Always answers 204 so it can never disturb a page. */
export async function POST(req: Request) {
  const done = () => new NextResponse(null, { status: 204 });
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (isBot(ua)) return done();
    const ip = clientIp(req.headers);
    if (!throttle(`track:${ip}`, 120, 60_000)) return done();

    const b = JSON.parse((await req.text()).slice(0, 2000)) as { path?: string; ref?: string; consent?: boolean; scr?: string; lang?: string };
    const path = String(b.path ?? "");
    if (!path.startsWith("/") || path.length > 300 || /^\/(admin|api|_next)(\/|$)/.test(path)) return done();

    // visitors who accepted cookies get a persistent id; everyone else is grouped by a daily hash
    const cookie = /(?:^|;\s*)nx_vid=([\w-]{8,64})/.exec(req.headers.get("cookie") ?? "")?.[1] ?? null;
    const vid = b.consent ? cookie ?? randomUUID().replace(/-/g, "").slice(0, 20) : null;

    let ref = "";
    try {
      const r = b.ref ? new URL(String(b.ref)) : null;
      ref = r ? r.hostname + (r.pathname !== "/" ? r.pathname : "") : "";
    } catch {}

    const { device, browser, os } = parseUa(ua);
    await recordVisit({
      ts: new Date().toISOString(),
      key: visitorKey(vid, ip, ua),
      ip,
      ...geo(req.headers),
      host: (req.headers.get("host") ?? "").slice(0, 80),
      path: path.split("?")[0]!.split("#")[0]!,
      ref: ref.slice(0, 200),
      device,
      browser,
      os,
      lang: String(b.lang ?? "").slice(0, 12),
      scr: String(b.scr ?? "").slice(0, 12),
    });

    const res = done();
    if (b.consent && vid && vid !== cookie) res.cookies.set(VID, vid, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 400 });
    return res;
  } catch {
    return done();
  }
}
