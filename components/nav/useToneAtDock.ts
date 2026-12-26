"use client";

import { useEffect, useState } from "react";

export type Tone = "light" | "dark";

/** Distance from the viewport top to the middle of the dock, px. */
const DOCK_LINE = 48;

/**
 * Glass takes the tone of whatever is behind it. Watches a one-pixel line at
 * the dock's height and reports the `data-tone` of the section crossing it.
 */
export function useToneAtDock(key: string): Tone {
  const [tone, setTone] = useState<Tone>("dark");

  useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const watch = () => {
      observer?.disconnect();
      const below = Math.max(0, Math.floor(window.innerHeight - DOCK_LINE - 1));
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const { tone: own } = (entry.target as HTMLElement).dataset;
              setTone(own === "dark" ? "dark" : "light");
            }
          }
        },
        { rootMargin: `-${DOCK_LINE}px 0px -${below}px 0px` },
      );
      document
        .querySelectorAll<HTMLElement>("main [data-tone], .footer[data-tone]")
        .forEach((el) => observer?.observe(el));
    };

    watch();
    window.addEventListener("resize", watch);
    return () => {
      window.removeEventListener("resize", watch);
      observer?.disconnect();
    };
  }, [key]);

  return tone;
}
