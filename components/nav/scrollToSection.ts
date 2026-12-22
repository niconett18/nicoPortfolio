function headerOffsetPx(): number {
  const header = document.querySelector<HTMLElement>(".header");
  const height = header?.getBoundingClientRect().height ?? 64;
  return height + 20;
}

/**
 * Scroll smoothly to a section by id using native browser scrolling,
 * respecting prefers-reduced-motion with zero background RAF overhead.
 */
export function scrollToSection(id: string, opts?: { immediate?: boolean }): void {
  const el = document.getElementById(id);
  if (!el) return;

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const instant = Boolean(opts?.immediate || prefersReduced);
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffsetPx());

  window.scrollTo({
    top,
    behavior: instant ? "auto" : "smooth",
  });
}
