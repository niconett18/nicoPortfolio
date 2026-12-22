"use client";

import { useCallback, useSyncExternalStore } from "react";

export type MotionMode = "system" | "full" | "reduced";

const STORAGE_KEY = "nico-portfolio-motion";
const CHANGE_EVENT = "portfolio:motion-change";

function readStoredMode(): MotionMode {
  if (typeof window === "undefined") return "system";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === "full" || val === "reduced" || val === "system") return val;
  } catch {
    // storage unavailable
  }
  return "system";
}

export function applyMotionDataset(mode: MotionMode): void {
  if (typeof document === "undefined") return;
  if (mode === "system") {
    delete document.documentElement.dataset.motion;
  } else {
    document.documentElement.dataset.motion = mode;
  }
}

export function setMotionMode(mode: MotionMode): void {
  if (typeof window === "undefined") return;
  try {
    if (mode === "system") {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, mode);
    }
  } catch {
    // ignore quota/privacy errors
  }
  applyMotionDataset(mode);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribeMotion(onStoreChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    mq.removeEventListener("change", onStoreChange);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useMotionSetting(): {
  mode: MotionMode;
  osReduced: boolean;
  effectiveReduced: boolean;
} {
  const snapshot = useSyncExternalStore(
    subscribeMotion,
    () => {
      const mode = readStoredMode();
      const osReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      return `${mode}:${osReduced ? "1" : "0"}`;
    },
    () => "system:0",
  );

  const [mode, osFlag] = snapshot.split(":") as [MotionMode, string];
  const osReduced = osFlag === "1";
  const effectiveReduced = mode === "reduced" || (mode === "system" && osReduced);

  return { mode, osReduced, effectiveReduced };
}

/**
 * Hydration-safe reduced-motion hook that respects both OS `prefers-reduced-motion`
 * and the visitor's explicit Motion override (useful when OS window animations are
 * disabled on Windows while browsing the web).
 */
export default function useReducedMotion(): boolean {
  const { effectiveReduced } = useMotionSetting();
  return effectiveReduced;
}

export function useCycleMotionMode(): () => void {
  const { mode, osReduced } = useMotionSetting();
  return useCallback(() => {
    if (mode === "system") {
      // Flip immediately to the opposite of what the OS currently gives them
      setMotionMode(osReduced ? "full" : "reduced");
    } else if (mode === "full") {
      setMotionMode(osReduced ? "system" : "reduced");
    } else {
      setMotionMode(osReduced ? "full" : "system");
    }
  }, [mode, osReduced]);
}
