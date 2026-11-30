import { NextResponse } from "next/server";
import { FAQS, SERVICE_LINKS, SITE } from "@/lib/site";
import { getChat, type ChatConfig } from "@/lib/server/store";

export const runtime = "nodejs";

type Msg = { role: "user" | "assistant"; content: string };
type Reply = { reply: string; cta?: { label: string; href: string } };

const QUOTE = { label: "Get a free quote", href: "/get-quote" };

/** Offline answers so the assistant always works, even without an AI key. */
function ruleBased(q: string, fallback?: string): Reply {
  const s = q.toLowerCase();
  const has = (...w: string[]) => w.some((x) => s.includes(x));

  if (has("hello", "hi ", "hey", "salam", "assalam") || s.trim() === "hi")
    return { reply: "Hello! I'm Nex. I can tell you about our services, pricing, process or contact details. What do you need?" };
  if (has("phone", "call", "number", "whatsapp", "contact", "email", "reach"))
    return { reply: `You can call or WhatsApp us on ${SITE.phoneDisplay} or email ${SITE.email}. Our head office is in Lahore, Pakistan.` };
  if (has("where", "location", "address", "office", "lahore", "based"))
    return { reply: "Our head office is in Lahore, Pakistan. We work with clients across Pakistan and internationally, with calls and updates handled remotely." };
  if (has("price", "cost", "how much", "budget", "quote", "rate", "charges", "estimate"))
    return {
      reply: "Pricing depends on scope. Websites start from around $1,200, web apps from $4,500, and marketing and SEO retainers from $700 to $900 a month. Share your project and we will send a tailored proposal within 48 hours.",
      cta: QUOTE,
    };
  if (has("seo", "rank", "google", "search"))
    return { reply: "Our SEO and growth service covers technical audits, keyword research, on-page work, local SEO for Lahore and monthly reporting.", cta: { label: "See SEO & Growth", href: "/services#seo-growth" } };
  if (has("wordpress", "shopify", "cms", "webflow", "strapi", "woocommerce"))
    return { reply: "We build on WordPress, WooCommerce, Shopify, Webflow, Strapi, Contentful, Sanity and more, or create a custom CMS your team can run without a developer.", cta: { label: "CMS development", href: "/services#cms-development" } };
  if (has("meta", "facebook", "instagram", "ads", "marketing", "campaign", "lead"))
    return { reply: "We plan, create and manage Meta Ads and lead generation campaigns, with weekly updates and clear monthly reporting.", cta: { label: "Digital marketing", href: "/services#digital-marketing" } };
  if (has("design", "ui", "ux", "figma", "logo", "brand"))
    return { reply: "Our UI/UX team handles research, wireframes, prototypes and a design system, then hands it to developers ready to build.", cta: { label: "UI/UX design", href: "/services#ui-ux-design" } };
  if (has("app", "saas", "dashboard", "portal", "software", "platform"))
    return { reply: "We build custom web apps, SaaS platforms, dashboards and automation, starting with a fast MVP and growing with real user feedback.", cta: { label: "Web applications", href: "/services#web-applications" } };
  if (has("website", "web", "landing", "ecommerce", "e-commerce", "store"))
    return { reply: "We build fast, SEO-ready business websites, landing pages and e-commerce stores, designed and hand-coded around your goals.", cta: { label: "Web development", href: "/services#web-development" } };
  if (has("portfolio", "work", "case", "project", "example"))
    return { reply: "Take a look at our case studies for the kind of work we design, build and grow.", cta: { label: "View portfolio", href: "/portfolio" } };
  if (has("how long", "time", "timeline", "deadline", "weeks", "process"))
    return { reply: "Most websites take 3 to 6 weeks and apps 8 to 16, depending on scope. Our process is Discover, Strategize, Design & Build, Launch, Grow, with weekly updates throughout." };
  if (has("service", "offer", "do you do", "what do"))
    return { reply: `We offer ${SERVICE_LINKS.map((x) => x.title).join(", ")}.`, cta: { label: "Explore services", href: "/services" } };

  const faq = FAQS.find(([question]) => question.toLowerCase().split(" ").some((w) => w.length > 5 && s.includes(w)));
  if (faq) return { reply: faq[1] };
  return {
    reply: fallback ?? `I may not have the full answer to that. Our team can help directly on ${SITE.phoneDisplay}, or send us your project details for a proposal.`,
    cta: QUOTE,
  };
}

const SYSTEM = `You are Nex, the friendly website assistant for ${SITE.name}, a creative technology studio with its head office in Lahore, Pakistan (${SITE.domain}).
Services: ${SERVICE_LINKS.map((s) => `${s.title} (${s.desc})`).join("; ")}.
Contact: phone/WhatsApp ${SITE.phoneDisplay}, email ${SITE.email}. Quotes are answered within 48 hours via /get-quote.
Indicative pricing: websites from $1,200, web apps from $4,500, CMS from $1,800, marketing from $900/month, design from $2,000, SEO from $700/month.
Rules: answer in 2 to 4 short sentences, warm and professional, in the user's language. Never invent clients, results or guarantees. If unsure, suggest calling or requesting a quote. Do not discuss anything unrelated to the business.`;

/** Answers written in the dashboard win over everything else. */
function custom(q: string, chat: ChatConfig): Reply | null {
  const s = q.toLowerCase();
  let best: { score: number; e: ChatConfig["entries"][number] } | null = null;
  for (const e of chat.entries) {
    let score = e.keywords.filter((k) => s.includes(k.toLowerCase())).length * 2;
    const words = e.question.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
    score += words.filter((w) => s.includes(w)).length / Math.max(2, words.length);
    if (score >= 1 && (!best || score > best.score)) best = { score, e };
  }
  if (!best) return null;
  const { answer, ctaLabel, ctaHref } = best.e;
  return { reply: answer, ...(ctaLabel && ctaHref ? { cta: { label: ctaLabel, href: ctaHref } } : {}) };
}

/** System prompt plus any answers the team wrote in the dashboard. */
function withKnowledge(chat: ChatConfig): string {
  if (!chat.entries.length) return SYSTEM;
  const NL = String.fromCharCode(10);
  const extra = chat.entries.map((e) => `Q: ${e.question}${NL}A: ${e.answer}`).join(NL);
  return `${SYSTEM}${NL}Extra knowledge from the team (prefer these answers):${NL}${extra}`;
}

export async function POST(req: Request) {
  const chat = await getChat();
  if (!chat.enabled) return NextResponse.json({ reply: `The assistant is offline right now. Please call ${SITE.phoneDisplay}.` });
  let messages: Msg[] = [];
  try {
    const body = (await req.json()) as { messages?: Msg[] };
    messages = (body.messages ?? [])
      .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  } catch {
    return NextResponse.json({ reply: "Sorry, I could not read that." }, { status: 400 });
  }
  const last = [...messages].reverse().find((m) => m.role === "user");
  if (!last) return NextResponse.json({ reply: "Ask me anything about our services." });

  const mine = custom(last.content, chat);
  if (mine) return NextResponse.json(mine);

  const key = process.env["ANTHROPIC_API_KEY"];
  if (key) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: process.env["ANTHROPIC_MODEL"] ?? "claude-haiku-5-5", max_tokens: 300, system: withKnowledge(chat), messages }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: { type: string; text?: string }[] };
        const text = data.content?.find((c) => c.type === "text")?.text?.trim();
        if (text) {
          const rb = ruleBased(last.content, chat.fallback);
          return NextResponse.json({ reply: text, cta: rb.cta });
        }
      }
    } catch {
      /* fall through to rule-based */
    }
  }
  return NextResponse.json(ruleBased(last.content, chat.fallback));
}
