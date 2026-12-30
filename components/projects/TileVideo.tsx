"use client";

import { useEffect, useRef, useState } from "react";
import useReducedMotion from "../../lib/useReducedMotion";

/**
 * A silent demo over a tile's picture. It is only downloaded near the screen, and plays while
 * most of it is in view. The CSS hides it until the picture has been pulled into place.
 */
export default function TileVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // Safari only starts a film by itself if this is set on the element, not just in the markup.
    video.muted = true;
    const seen = new IntersectionObserver(
      ([entry]) => {
        // Autoplay can be refused, for example to save data. The picture stays then.
        if (entry.intersectionRatio >= 0.5) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.5 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, [reduce]);

  if (reduce) return null;

  return (
    <video
      ref={ref}
      className="tile-video"
      data-playing={playing || undefined}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
    />
  );
}
