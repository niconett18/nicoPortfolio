"use client";

import { motion } from "framer-motion";
import { EASE_OUT } from "../../lib/animations";
import useReducedMotion from "../../lib/useReducedMotion";

type FadeInProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Animate on mount instead of when scrolled into view (for above-the-fold content). */
  onMount?: boolean;
  as?: "div" | "section" | "li" | "article";
};

/**
 * Restrained one-shot entrance: subtle fade + 10px rise on exponential ease-out.
 * Collapses spatial motion under prefers-reduced-motion.
 */
export default function FadeIn({
  children,
  className,
  delay = 0,
  onMount = false,
  as = "div",
}: FadeInProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const hidden = { opacity: 0, y: reduce ? 0 : 10 };
  const shown = {
    opacity: 1,
    y: 0,
    transition: { duration: reduce ? 0.12 : 0.38, ease: EASE_OUT, delay: reduce ? 0 : delay },
  };

  return onMount ? (
    <Tag className={className} initial={hidden} animate={shown}>
      {children}
    </Tag>
  ) : (
    <Tag
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
    >
      {children}
    </Tag>
  );
}
