"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { buildDisplacementMap, supportsRefraction } from "../../lib/glass/displacementMap";

type Slab = { width: number; height: number; map: string };

type GlassSurfaceProps = {
  className?: string;
  /** How far the bevel reaches in from the edge, px. */
  bevel?: number;
  /** Maximum bend at the very edge, px. */
  depth?: number;
  /** Blur applied after refraction, px. Keeps text above it readable. */
  frost?: number;
};

/**
 * A slab of glass that fills its positioned parent. It is a sibling of the
 * content it sits behind, never a wrapper, so labels are never filtered.
 */
export default function GlassSurface({
  className = "",
  bevel = 16,
  depth = 26,
  frost = 1.4,
}: GlassSurfaceProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = `glass-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [slab, setSlab] = useState<Slab | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supportsRefraction()) return;

    const update = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (!width || !height) return;
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const map = buildDisplacementMap(width, height, radius, bevel);
      if (map) setSlab({ width, height, map });
    };

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [bevel]);

  const style = slab ? ({ "--glass-refract": `url(#${id})` } as CSSProperties) : undefined;

  return (
    <>
      <span
        ref={ref}
        className={`glass ${slab ? "glass--refracts" : ""} ${className}`.replace(/\s+/g, " ").trim()}
        style={style}
        aria-hidden="true"
      />
      {slab && (
        <svg className="glass-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <filter
            id={id}
            x="0"
            y="0"
            width={slab.width}
            height={slab.height}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={slab.map}
              x="0"
              y="0"
              width={slab.width}
              height={slab.height}
              preserveAspectRatio="none"
              result="map"
            />
            {/* All colours bend alike: splitting them would tint a black-and-white page. */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={depth * 2}
              xChannelSelector="R"
              yChannelSelector="G"
              result="bent"
            />
            <feGaussianBlur in="bent" stdDeviation={frost} />
          </filter>
        </svg>
      )}
    </>
  );
}
