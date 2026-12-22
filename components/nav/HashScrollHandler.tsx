"use client";

import { useEffect } from "react";
import { scrollToSection } from "./scrollToSection";

/** Lands on the right section for /#id deep links and browser back/forward. */
export default function HashScrollHandler() {
  useEffect(() => {
    const jumpToHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        scrollToSection(hash, { immediate: true });
      }
    };

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(jumpToHash);
    });

    const onPopState = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        scrollToSection(hash, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
