import { NextResponse } from "next/server";
import { z } from "zod";
import { SITE } from "@/lib/site";
import { createLead } from "@/lib/server/leads";
import { throttle } from "@/lib/server/auth";
import { setIdentity } from "@/lib/server/store";

export const runtime = "nodejs";

const schema = z.object({
  kind: z.enum(["contact", "quote"]).default("contact"),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
  services: z.array(z.string().max(80)).max(12).optional().default([]),
  details: z.record(z.string().max(200), z.string().max(2000)).optional().default({}),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!throttle(`lead:${ip}`, 12, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: `Too many requests. Please call ${SITE.phoneDisplay}.` }, { status: 429 });
  }
  let data: z.infer<typeof schema>;
  try {
    data = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Please check your details and try again." }, { status: 400 });
  }
  if (data.website) return NextResponse.json({ ok: true }); // bot

  try {
    await createLead({ kind: data.kind, name: data.name, email: data.email, phone: data.phone, message: data.message, services: data.services, details: data.details });
    // a visitor who accepted cookies is now a known person: Dashboard > Visitors shows their name on everything they viewed
    const vid = /(?:^|;\s*)nx_vid=([\w-]{8,64})/.exec(req.headers.get("cookie") ?? "")?.[1];
    if (vid) await setIdentity(vid, { name: data.name, email: data.email, at: new Date().toISOString() }).catch(() => {});
  } catch (err) {
    console.error("[contact] could not save lead", err);
    return NextResponse.json({ ok: false, error: `We could not save that just now. Please call ${SITE.phoneDisplay}.` }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
