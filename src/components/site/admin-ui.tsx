"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shared building blocks for the dashboard (used by AdminDashboard and AdminSite). */
export async function api<T = unknown>(path: string, init?: { method?: string; body?: unknown; form?: FormData }): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    method: init?.method ?? (init?.body || init?.form ? "POST" : "GET"),
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.form ?? (init?.body ? JSON.stringify(init.body) : undefined),
    credentials: "same-origin",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}
export const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Something went wrong");
/* ───────── ui atoms ───────── */
export const inp = "w-full rounded-xl bg-graphite px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:bg-[#242424]";
export const btn = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50";
export const btnPrimary = `${btn} bg-primary text-primary-foreground hover:bg-white`;
export const btnGhost = `${btn} bg-graphite text-foreground hover:bg-[#2a2a2a]`;
export const Label = ({ children }: { children: ReactNode }) => <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{children}</span>;
export const Card = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn("rounded-3xl bg-charcoal p-5 md:p-6", className)}>{children}</div>;
export const Section = ({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) => (
  <Card>
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="font-semibold">{title}</h3>{hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}</div>
      {action}
    </div>
    {children}
  </Card>
);
export const Avatar = ({ name }: { name: string }) => <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-graphite text-sm font-semibold">{name[0]?.toUpperCase()}</span>;
export const Switch = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex items-center gap-3 text-sm">
    <span className={cn("relative h-6 w-11 rounded-full transition-colors", on ? "bg-primary" : "bg-graphite")}><span className={cn("absolute top-0.5 size-5 rounded-full transition-all", on ? "left-[22px] bg-primary-foreground" : "left-0.5 bg-muted-foreground")} /></span>
    {label}
  </button>
);

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    // the latest onClose is read through a ref, so typing (which re-renders the dialog) never re-binds the listener
    const k = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <div className="adm-fade fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cn("adm-pop flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-charcoal sm:rounded-3xl", wide ? "max-w-4xl" : "max-w-xl")} data-lenis-prevent>
        <div className="flex items-center justify-between px-6 py-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="flex size-9 items-center justify-center rounded-full bg-graphite hover:bg-[#2a2a2a]"><X className="size-4" /></button>
        </div>
        <div className="overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </div>
  );
}

