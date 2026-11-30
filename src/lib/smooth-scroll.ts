import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Smoothly scroll to a section id (falls back to native when Lenis is off). */
export function scrollToId(id: string) {
  if (id === "top") {
    if (instance) instance.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  if (instance) instance.scrollTo(el, { offset: -40, duration: 1.3 });
  else el.scrollIntoView({ behavior: "smooth" });
}
