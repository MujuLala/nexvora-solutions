import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One masked line of a heading; GSAP slides the inner span up on reveal. */
export function Line({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className="line-mask">
      <span data-line className={cn("block will-change-transform", className)}>
        {children}
      </span>
    </span>
  );
}

/** The yellow logo dot, used as a full stop. */
export function Dot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("ml-[0.04em] inline-block size-[0.2em] translate-y-[-0.02em] rounded-full bg-primary align-baseline", className)}
    />
  );
}
