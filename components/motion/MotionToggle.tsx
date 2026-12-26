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

  const label = effectiveReduced ? "Turn motion on" : "Turn motion off";

  return (
    <button
      type="button"
      className="motion-toggle text-link"
      onClick={cycle}
      title={
        effectiveReduced && mode === "system" && osReduced
          ? "Your system asks for less motion"
          : undefined
      }
    >
      {label}
    </button>
  );
}
