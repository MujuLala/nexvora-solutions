"use client";

import { useEffect } from "react";
import { getLenis } from "@/lib/smooth-scroll";

const STYLE = `
[data-edit-key]{cursor:pointer !important;transition:outline-color .15s,background-color .15s;outline:2px solid transparent;outline-offset:4px;border-radius:6px}
[data-edit-key]:hover{outline-color:rgba(245,237,0,.75)}
[data-edit-key].nx-selected{outline-color:#F5ED00;background-color:rgba(245,237,0,.08)}
#nx-tag{position:fixed;z-index:2147483647;pointer-events:none;background:#F5ED00;color:#0a0a0a;font:600 11px/1 system-ui,sans-serif;padding:5px 8px;border-radius:6px;opacity:0;transition:opacity .12s;white-space:nowrap}
html.lenis,html{scroll-behavior:auto}
`;

/**
 * Runs inside the Visual editor's preview frame. Highlights editable text on hover, reports clicks and the
 * list of editable elements to the editor window, and blocks navigation so clicking never leaves the page.
 */
export function EditBridge() {
  useEffect(() => {
    const post = (m: unknown) => window.parent.postMessage(m, window.location.origin);
    const style = document.createElement("style");
    style.textContent = STYLE;
    document.head.appendChild(style);
    const tag = document.createElement("div");
    tag.id = "nx-tag";
    document.body.appendChild(tag);

    let selected: HTMLElement | null = null;
    const select = (el: HTMLElement | null) => {
      selected?.classList.remove("nx-selected");
      selected = el;
      el?.classList.add("nx-selected");
    };
    const keyEl = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>("[data-edit-key]") : null);

    const onClick = (e: MouseEvent) => {
      const el = keyEl(e.target);
      e.preventDefault();
      e.stopPropagation();
      if (!el) return;
      select(el);
      post({ type: "nx-select", key: el.dataset["editKey"] });
    };
    const onOver = (e: MouseEvent) => {
      const el = keyEl(e.target);
      if (!el) {
        tag.style.opacity = "0";
        return;
      }
      const r = el.getBoundingClientRect();
      tag.textContent = el.dataset["editLabel"] ?? "Text";
      tag.style.left = `${Math.max(4, r.left)}px`;
      tag.style.top = `${Math.max(4, r.top - 26)}px`;
      tag.style.opacity = "1";
    };
    const hide = () => (tag.style.opacity = "0");
    const onSubmit = (e: Event) => e.preventDefault();

    const list = () => {
      const seen = new Set<string>();
      const keys: string[] = [];
      document.querySelectorAll<HTMLElement>("[data-edit-key]").forEach((el) => {
        const k = el.dataset["editKey"]!;
        if (!seen.has(k)) {
          seen.add(k);
          keys.push(k);
        }
      });
      return keys;
    };
    let last = "";
    const report = () => {
      const keys = list();
      const sig = keys.join("|");
      if (sig !== last) {
        last = sig;
        post({ type: "nx-ready", keys, path: window.location.pathname });
      }
    };
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data as { type?: string; key?: string } | null;
      if (d?.type === "nx-focus" && d.key) {
        const el = document.querySelector<HTMLElement>(`[data-edit-key="${CSS.escape(d.key)}"]`);
        if (!el) return;
        select(el);
        const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(y, { duration: 0.9 });
        else window.scrollTo({ top: y, behavior: "smooth" });
      }
      if (d?.type === "nx-ping") report();
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseleave", hide);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("message", onMsg);
    const mo = new MutationObserver(() => report());
    mo.observe(document.body, { childList: true, subtree: true });
    report();
    const t = window.setTimeout(report, 800);
    return () => {
      window.clearTimeout(t);
      mo.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("message", onMsg);
      style.remove();
      tag.remove();
    };
  }, []);
  return null;
}
