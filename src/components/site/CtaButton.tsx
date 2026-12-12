"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  variant?: "solid" | "outline";
  href?: string;
  onClick?: () => void;
  className?: string;
  cursor?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  /** opens href in a new tab (for links to other websites) */
  external?: boolean;
};

/** Pill button with a GSAP magnetic pull: the button and its label follow the pointer, then spring back. */
export function CtaButton({ children, variant = "solid", href, onClick, className, cursor, type = "button", disabled, external }: Props) {
  const el = useRef<HTMLElement | null>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const solid = variant === "solid";

  useEffect(() => {
    const node = el.current;
    const content = inner.current;
    if (!node || !content || !window.matchMedia("(pointer: fine)").matches) return;

    const bx = gsap.quickTo(node, "x", { duration: 0.6, ease: "power3.out" });
    const by = gsap.quickTo(node, "y", { duration: 0.6, ease: "power3.out" });
    const cx = gsap.quickTo(content, "x", { duration: 0.6, ease: "power3.out" });
    const cy = gsap.quickTo(content, "y", { duration: 0.6, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      bx(dx * 0.32);
      by(dy * 0.42);
      cx(dx * 0.12);
      cy(dy * 0.18);
    };
    const leave = () => {
      gsap.to(node, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
      gsap.to(content, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([node, content]);
    };
  }, []);

  const body = (
    <span ref={inner} className="flex items-center gap-[0.9rem]">
      <span className="relative block">{children}</span>
      <span
        className={cn(
          "flex size-[2.6rem] shrink-0 items-center justify-center rounded-full transition-colors duration-300",
          solid ? "bg-background text-foreground" : "bg-foreground text-background",
        )}
      >
        <ArrowUpRight className="size-4" />
      </span>
    </span>
  );

  const cls = cn("group btn-base", solid ? "btn-solid" : "btn-outline", disabled && "pointer-events-none opacity-50", className);
  if (href && external) {
    return (
      <a ref={(n) => { el.current = n; }} href={href} target="_blank" rel="noopener noreferrer" data-cursor={cursor} className={cls}>
        {body}
      </a>
    );
  }
  if (href) {
    return (
      <Link ref={(n) => { el.current = n; }} href={href} data-cursor={cursor} className={cls}>
        {body}
      </Link>
    );
  }
  return (
    <button ref={(n) => { el.current = n; }} type={type} onClick={onClick} disabled={disabled} data-cursor={cursor} className={cls}>
      {body}
    </button>
  );
}
