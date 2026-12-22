"use client";

import { useEffect } from "react";
import {
  applyMotionDataset,
  useCycleMotionMode,
  useMotionSetting,
} from "../../lib/useReducedMotion";

export default function MotionToggle() {
  const { mode, osReduced, effectiveReduced } = useMotionSetting();
  const cycle = useCycleMotionMode();

  useEffect(() => {
    applyMotionDataset(mode);
  }, [mode]);

  let label = "Motion: Full";
  if (effectiveReduced) {
    label = mode === "system" && osReduced ? "Motion: Reduced (OS)" : "Motion: Reduced";
  }

  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={cycle}
      aria-pressed={!effectiveReduced}
      title={
        effectiveReduced
          ? "Spatial animations reduced. Click to enable full motion."
          : "Full motion active. Click to reduce motion."
      }
    >
      <span
        className={`motion-toggle-dot${effectiveReduced ? " is-reduced" : ""}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </button>
  );
}
