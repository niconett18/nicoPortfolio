/** Mirrors `useReducedMotion` for code that runs outside React. */
function prefersLessMotion(): boolean {
  const chosen = document.documentElement.dataset.motion;
  if (chosen === "full") return false;
  if (chosen === "reduced") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Bring a section to the top of the screen. Its own spacing keeps the heading clear of the menu. */
export function scrollToSection(id: string, opts?: { immediate?: boolean }): void {
  document.getElementById(id)?.scrollIntoView({
    block: "start",
    behavior: opts?.immediate || prefersLessMotion() ? "auto" : "smooth",
  });
}
