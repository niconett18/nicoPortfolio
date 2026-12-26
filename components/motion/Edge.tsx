import type { CSSProperties } from "react";

const BARS = 40;

/** Between two sections: the next background rises in strips as you scroll. */
export default function Edge({ to }: { to: "light" | "dark" }) {
  return (
    <div className={`edge edge--${to}`} aria-hidden="true">
      {/* Tells the dock's glass what is behind it once the strips have risen this far. */}
      <div className="edge-tone" data-tone={to} />
      {Array.from({ length: BARS }, (_, i) => {
        const late = (Math.sin(i * 0.33) + Math.sin(i * 0.13 + 2) + 2) / 4;
        return <span key={i} style={{ "--late": late.toFixed(3) } as CSSProperties} />;
      })}
    </div>
  );
}
