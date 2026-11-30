"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUp, X } from "lucide-react";
import { Mascot } from "./Mascot";
import { useSite } from "./ContentProvider";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; cta?: { label: string; href: string } };

const GREETING: Msg = {
  role: "assistant",
  content: "Hi, I'm Nex, the Nexvora assistant. Ask me about our services, pricing, the process, or how to reach our Lahore team.",
};
const QUICK = ["What services do you offer?", "How much does a website cost?", "Where are you based?", "I want a quote"];

/**
 * Floating assistant. Everything that moves is GSAP: the launcher bobs and pulls toward the pointer,
 * the panel grows out of the launcher, messages and quick replies rise in, the typing dots ripple.
 */
export function AiAgent() {
  const { business } = useSite();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // panel stays in the DOM while it animates out
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [quick, setQuick] = useState<string[]>(QUICK);
  const [enabled, setEnabled] = useState(true);
  const [hover, setHover] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const seen = useRef(1); // messages that already played their entrance

  // greeting, quick replies and on/off are managed in Dashboard > Settings > AI assistant
  useEffect(() => {
    fetch("/api/agent/config")
      .then((r) => r.json())
      .then((c: { enabled: boolean; greeting: string; quick: string[] }) => {
        setEnabled(c.enabled);
        setQuick(c.quick);
        setMsgs((m) => (m.length === 1 ? [{ role: "assistant", content: c.greeting }] : m));
      })
      .catch(() => {});
  }, []);

  /* one-time nudge bubble */
  useEffect(() => {
    let done = false;
    try {
      done = sessionStorage.getItem("nex-nudge") === "1";
    } catch {}
    if (done) return;
    const t = setTimeout(() => {
      setNudge(true);
      try {
        sessionStorage.setItem("nex-nudge", "1");
      } catch {}
    }, 4500);
    const h = setTimeout(() => setNudge(false), 12000);
    return () => {
      clearTimeout(t);
      clearTimeout(h);
    };
  }, []);

  /* launcher: idle bob, attention ring, magnetic pull */
  useGSAP(
    () => {
      if (!enabled || !launcher.current) return;
      gsap.fromTo(launcher.current, { scale: 0, rotate: -25 }, { scale: 1, rotate: 0, duration: 0.9, ease: "back.out(1.8)", delay: 1.2, clearProps: "rotate" });
      const bob = gsap.to(launcher.current, { y: -7, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });

      if (!window.matchMedia("(pointer: fine)").matches) return;
      const btn = launcher.current;
      const qx = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
      const qy = gsap.quickTo(btn, "rotation", { duration: 0.5, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < 120) {
          qx(dx * 0.18);
          qy(dx * 0.06);
          bob.pause();
        } else {
          qx(0);
          qy(0);
          bob.resume();
        }
      };
      const leave = () => {
        qx(0);
        qy(0);
        bob.resume();
      };
      window.addEventListener("pointermove", move, { passive: true });
      btn.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        btn.removeEventListener("pointerleave", leave);
      };
    },
    { scope: root, dependencies: [enabled] },
  );

  /* nudge bubble pops in */
  useEffect(() => {
    if (nudge && bubble.current) gsap.fromTo(bubble.current, { x: 24, opacity: 0, scale: 0.85 }, { x: 0, opacity: 1, scale: 1, duration: 0.7, ease: "back.out(1.6)", transformOrigin: "100% 50%" });
  }, [nudge]);

  /* open / close: the panel grows out of the launcher and shrinks back into it */
  const toggle = useCallback(() => {
    setNudge(false);
    if (!open) {
      setMounted(true);
      setOpen(true);
    } else {
      setOpen(false);
      const el = panel.current;
      if (!el) return setMounted(false);
      gsap.to(el, { y: 24, scale: 0.9, opacity: 0, duration: 0.35, ease: "power3.in", transformOrigin: "100% 100%", onComplete: () => setMounted(false) });
    }
  }, [open]);

  useEffect(() => {
    if (!open || !mounted || !panel.current) return;
    const el = panel.current;
    const tl = gsap.timeline();
    tl.fromTo(el, { y: 40, scale: 0.55, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.7, ease: "expo.out", transformOrigin: "100% 100%" })
      .fromTo(el.querySelectorAll("[data-agent-head] > *"), { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.07 }, 0.12)
      .fromTo(el.querySelectorAll("[data-quick] > *"), { y: 16, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)", stagger: 0.07 }, 0.4)
      .add(() => field.current?.focus({ preventScroll: true }), 0.6);
    return () => {
      tl.kill();
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && toggle();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, toggle]);

  /* each new message rises in; the list follows the conversation */
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const fresh = Array.from(box.querySelectorAll<HTMLElement>("[data-msg]")).slice(seen.current);
    if (fresh.length) {
      gsap.fromTo(fresh, { y: 18, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.4)", stagger: 0.08, transformOrigin: "0% 100%", clearProps: "transform" });
    }
    seen.current = box.querySelectorAll("[data-msg]").length;
    gsap.to(box, { scrollTop: box.scrollHeight, duration: 0.6, ease: "power2.out" });
  }, [msgs, busy, mounted]);

  /* typing dots ripple */
  useEffect(() => {
    if (!busy || !list.current) return;
    const dots = list.current.querySelectorAll("[data-dot]");
    const t = gsap.to(dots, { y: -5, opacity: 1, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.14 });
    return () => {
      t.kill();
    };
  }, [busy]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-10).map(({ role, content }) => ({ role, content })) }),
      });
      const data = (await res.json()) as { reply?: string; cta?: Msg["cta"] };
      setMsgs((m) => [...m, { role: "assistant", content: data.reply ?? `Please call us on ${business.phoneDisplay}.`, cta: data.cta }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: `I could not connect just now. Please call ${business.phoneDisplay} and our team will help.` }]);
    } finally {
      setBusy(false);
    }
  };

  if (!enabled) return null;

  return (
    <div ref={root} className={cn("fixed bottom-5 right-5 flex flex-col items-end gap-3 max-sm:bottom-3 max-sm:right-3", open ? "z-[60]" : "z-[39]")}>
      {mounted && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Chat with Nex"
          className="flex h-[min(560px,calc(100svh-9.5rem))] w-[min(380px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-charcoal opacity-0 shadow-[0_40px_100px_-20px_rgb(0_0_0/0.95)]"
        >
          <div data-agent-head className="flex items-center gap-3 bg-graphite px-5 py-4">
            <Mascot className="size-11" talking={busy} />
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-tight">Nex</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                Online · Nexvora assistant
              </p>
            </div>
            <button onClick={toggle} aria-label="Close chat" className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground">
              <X className="size-4" />
            </button>
          </div>

          <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-lenis-prevent>
            {msgs.map((m, i) => (
              <div key={i} data-msg className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.92rem] leading-relaxed", m.role === "user" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-graphite text-foreground")}>
                  {m.content}
                  {m.cta && (
                    <Link href={m.cta.href} onClick={toggle} className="mt-2 block rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-white">
                      {m.cta.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div data-msg className="flex">
                <div className="flex gap-1.5 rounded-2xl rounded-bl-md bg-graphite px-4 py-3.5">
                  {[0, 1, 2].map((d) => (
                    <span key={d} data-dot className="size-1.5 rounded-full bg-muted-foreground opacity-50" />
                  ))}
                </div>
              </div>
            )}
            {msgs.length === 1 && (
              <div data-quick className="flex flex-wrap gap-2 pt-1">
                {quick.map((q) => (
                  <button key={q} onClick={() => send(q)} className="rounded-full bg-graphite px-3.5 py-2 text-left text-sm text-foreground/90 transition-colors hover:bg-primary hover:text-primary-foreground">
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="flex items-center gap-2 p-3"
          >
            <input
              ref={field}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              maxLength={400}
              aria-label="Message Nex"
              className="h-11 min-w-0 flex-1 rounded-full bg-graphite px-5 text-base text-foreground outline-none placeholder:text-muted-foreground focus:bg-[#222] sm:text-sm"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[opacity,background-color] hover:bg-white disabled:opacity-40">
              <ArrowUp className="size-4" />
            </button>
          </form>
        </div>
      )}

      <div className="relative flex items-center gap-3">
        {nudge && !open && (
          <button ref={bubble} onClick={toggle} className="hidden rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-xl sm:block">
            Hi! Need a hand with your project?
          </button>
        )}
        <div className="relative">
          <button
            ref={launcher}
            onClick={toggle}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={() => setHover(false)}
            aria-label={open ? "Close assistant" : "Chat with Nex, the Nexvora assistant"}
            aria-expanded={open}
            className="relative flex size-[68px] items-center justify-center rounded-full bg-graphite shadow-[0_18px_40px_-10px_rgb(0_0_0/0.9)] transition-colors hover:bg-[#262626] max-sm:size-[60px]"
          >
            <Mascot className="size-[52px] max-sm:size-[46px]" talking={busy} happy={hover && !busy} />
          </button>
        </div>
      </div>
    </div>
  );
}
