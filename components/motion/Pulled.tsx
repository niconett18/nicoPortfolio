"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Pull, type Crop } from "../../lib/pull";
import useReducedMotion from "../../lib/useReducedMotion";

type PulledProps = {
  /** One `next/image`. It stays in the page for screen readers and for when motion is off. */
  children: ReactNode;
  /**
   * "scroll" settles with the scroll position, or on phones by itself once it is in view.
   * "portrait" forms on load and lets go as it leaves.
   */
  mode: "scroll" | "portrait";
  /** Pull into place on mounting, after this many ms, instead of waiting for a scroll. */
  enterAfter?: number;
  crop?: Crop;
  strip?: number;
  settle?: number;
  seed?: number;
  className?: string;
};

const INTRO_MS = 1900;
const ENTER_MS = 1300;
const PHONE_ENTER_MS = 1000;
const FLINCH_MS = 900;
/** Phones show one picture at a time, so none may be left half done where the scrolling stops. */
const PHONE = "(max-width: 47.99rem), (pointer: coarse)";
/** The right-hand picture of a pair starts when the left-hand one is nearly done. */
const NEXT_COLUMN_MS = 480;
const COLUMN_LAG = 0.35;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 1.5;

/** 1 for the right-hand picture of a pair, otherwise 0. */
const columnOf = (rect: DOMRect) => (rect.left > window.innerWidth * 0.4 ? 1 : 0);
const isPaired = (rect: DOMRect) => rect.width < window.innerWidth * 0.6;

/** Where the scroll position says the picture should be. */
function goalFor(mode: PulledProps["mode"], box: HTMLElement): number {
  const view = window.innerHeight;
  const rect = box.getBoundingClientRect();
  if (mode === "portrait") {
    const start = rect.top + window.scrollY;
    return 1 - 0.85 * clamp(window.scrollY / (start + rect.height * 0.7));
  }
  const from = view * 0.98;
  // On a tall screen the page can end before the last pictures get that far up, so they settle by its end.
  const left = Math.max(0, document.documentElement.scrollHeight - view - window.scrollY);
  const to = Math.min(from - 1, Math.max(view * 0.08, view * 0.58 - rect.height / 2, rect.top - left));
  const way = (from - rect.top) / (from - to);
  // A pair settles as one row from left to right, so the left picture goes first.
  return isPaired(rect)
    ? clamp((way - columnOf(rect) * COLUMN_LAG) / (1 - COLUMN_LAG)) ** 1.2
    : clamp(way) ** 1.2;
}

/**
 * A picture that arrives as streaks of its own pixels. In "scroll" mode it
 * settles from left to right, and lets go for a moment on hover or focus.
 * See `lib/pull.ts` for the drawing.
 */
export default function Pulled({
  children,
  mode,
  enterAfter,
  crop,
  strip = 14,
  settle,
  seed,
  className = "",
}: PulledProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  // Before paint, so a picture that is about to be pulled in never shows itself settled first.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const image = box?.querySelector("img");
    if (!box || !canvas || !image) return;
    // Without motion a settled picture is just the picture.
    if (reduce && mode === "scroll") return;

    const pull = new Pull(canvas, image, { crop, strip, settle, seed, sweep: mode === "scroll" });
    const alone = mode === "scroll" && window.matchMedia(PHONE).matches;
    const plays = !reduce && (mode === "portrait" || enterAfter !== undefined || alone);
    const introMs = mode === "portrait" ? INTRO_MS : alone ? PHONE_ENTER_MS : ENTER_MS;
    // Someone who just chose a category is waiting for it, so those start fast.
    const introEase = mode === "portrait" ? easeInOut : easeOut;
    let ready = false;
    let gone = false;
    let near = false;
    let frame = 0;
    let before = 0;
    let shown = 0;
    /** Set by the first frame drawn, so a page opened in a background tab still gets its opening. */
    let introStart: number | null = null;
    let flinchStart = -FLINCH_MS;

    const tick = (now: number) => {
      frame = 0;
      if (!ready) return;
      const goal = reduce || alone ? 1 : goalFor(mode, box);
      const elapsed = Math.min(now - before, 48);
      before = now;
      if (introStart === null) {
        const rect = box.getBoundingClientRect();
        if (alone && rect.top > window.innerHeight * 0.92) return;
        const wait = mode === "scroll" && isPaired(rect) ? columnOf(rect) * NEXT_COLUMN_MS : 0;
        // Coming back up to a picture that was skipped: it is simply there.
        introStart = alone && rect.top < 0 ? now - introMs : now + (enterAfter ?? 0) + wait;
        if (introStart < now) shown = 1;
      }

      let busy = false;
      if (plays && now - introStart < introMs) {
        shown = goal * introEase(clamp((now - introStart) / introMs));
        busy = true;
      } else {
        shown += (goal - shown) * (1 - Math.exp(-elapsed / 130));
        if (Math.abs(goal - shown) < 0.0015) shown = goal;
        else busy = true;
      }

      const flinch = clamp((now - flinchStart) / FLINCH_MS);
      const dip = flinch < 1 ? 0.5 * Math.sin(Math.PI * flinch ** 0.6) : 0;
      if (flinch < 1) busy = true;

      pull.draw(shown, dip);
      box.dataset.state = mode === "portrait" || shown < 1 || dip > 0 ? "pulled" : "settled";
      if (busy && near) frame = requestAnimationFrame(tick);
    };

    const request = () => {
      if (!frame && near) frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      ready = pull.measure();
      if (!ready) {
        delete box.dataset.state;
        return;
      }
      if (introStart === null) {
        shown = reduce ? 1 : plays ? 0 : goalFor(mode, box);
      }
      pull.draw(shown);
      box.dataset.state = mode === "portrait" || shown < 1 ? "pulled" : "settled";
      request();
    };

    /** Safari calls a picture loaded before it can be drawn, so it has to be unpacked first. */
    const prepare = () => {
      if (!image.complete || !image.naturalWidth) return;
      const next = () => {
        if (!gone) measure();
      };
      image.decode().then(next, next);
    };

    const flinch = (e: Event) => {
      // A finger lands on pictures just to scroll past them.
      if (e instanceof PointerEvent && e.pointerType !== "mouse") return;
      if (!ready || shown < 1 || performance.now() - flinchStart < FLINCH_MS) return;
      flinchStart = performance.now();
      request();
    };

    /** The browser can drop a canvas to free memory. The picture itself takes over until it's back. */
    const lost = () => {
      ready = false;
      delete box.dataset.state;
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        request();
      },
      { rootMargin: "20% 0px" },
    );
    const sized = new ResizeObserver(prepare);
    const host = box.closest<HTMLElement>("[data-pull-host]");

    // The canvas is still empty here: nothing shows until there is something to pull.
    if (plays) box.dataset.state = "pulled";
    seen.observe(box);
    sized.observe(box);
    image.addEventListener("load", prepare);
    image.addEventListener("error", lost);
    canvas.addEventListener("contextlost", lost);
    canvas.addEventListener("contextrestored", measure);
    window.addEventListener("scroll", request, { passive: true });
    if (mode === "scroll") {
      host?.addEventListener("pointerenter", flinch);
      host?.addEventListener("focusin", flinch);
    }

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      image.removeEventListener("load", prepare);
      image.removeEventListener("error", lost);
      canvas.removeEventListener("contextlost", lost);
      canvas.removeEventListener("contextrestored", measure);
      window.removeEventListener("scroll", request);
      host?.removeEventListener("pointerenter", flinch);
      host?.removeEventListener("focusin", flinch);
      delete box.dataset.state;
    };
  }, [mode, enterAfter, crop, strip, settle, seed, reduce]);

  return (
    <div ref={boxRef} className={`pulled pulled--${mode} ${className}`.trim()}>
      {children}
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
