import type { CSSProperties } from "react";

/**
 * Text whose letters open from narrow to wide. Every letter keeps the space of
 * its final width, so nothing around it moves.
 */
export default function Stretch({ text, on = "scroll" }: { text: string; on?: "load" | "scroll" }) {
  let index = 0;
  const count = text.replaceAll(" ", "").length;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        className={`stretch stretch--${on}`}
        style={{ "--n": count } as CSSProperties}
        aria-hidden="true"
      >
        {text.split(" ").map((word, w) => (
          <span key={w} className="stretch-word">
            {[...word].map((letter) => {
              const i = index++;
              return (
                <span
                  key={i}
                  className="stretch-letter"
                  data-letter={letter}
                  style={{ "--i": i } as CSSProperties}
                />
              );
            })}
          </span>
        ))}
      </span>
    </>
  );
}
