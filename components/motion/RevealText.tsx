import { Fragment, type CSSProperties } from "react";

type RevealTextProps = {
  text: string;
  /** Seconds before the first word starts rising. */
  delay?: number;
  /** Seconds between consecutive words. */
  stagger?: number;
};

/**
 * One-shot masked word-rise entrance for hero display typography.
 * Renders identically on server and client, settles permanently after entrance,
 * and stays static under prefers-reduced-motion (WCAG 2.2.2 compliant).
 */
export default function RevealText({ text, delay = 0, stagger = 0.055 }: RevealTextProps) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="reveal-mask">
            <span
              className="reveal-word"
              style={{ "--reveal-delay": `${delay + i * stagger}s` } as CSSProperties}
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
