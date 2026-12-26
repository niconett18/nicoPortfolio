"use client";

import { setMotionMode, useMotionSetting } from "../../lib/useReducedMotion";

/** Shown only when the device asks for less motion and the visitor hasn't chosen yet. */
export default function MotionNote() {
  const { mode, osReduced } = useMotionSetting();
  if (mode !== "system" || !osReduced) return null;

  return (
    <p className="motion-note">
      Motion is off on your device.{" "}
      <button type="button" className="text-link" onClick={() => setMotionMode("full")}>
        Turn it on
      </button>
    </p>
  );
}
