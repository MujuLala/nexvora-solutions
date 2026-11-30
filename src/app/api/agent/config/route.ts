import { NextResponse } from "next/server";
import { getChat } from "@/lib/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public bits of the assistant setup: greeting, quick-reply chips, on/off. */
export async function GET() {
  const c = await getChat();
  return NextResponse.json({ enabled: c.enabled, greeting: c.greeting, quick: c.quick });
}
