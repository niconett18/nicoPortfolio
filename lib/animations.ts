/**
 * Unified easing & motion tokens (Emil Kowalski × Hallmark canon).
 * Strong custom ease-out for entering/interactive UI, faster exit, zero bounce on chrome.
 */
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const EASE_IN: [number, number, number, number] = [0.7, 0, 0.84, 0];
export const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];
export const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const TAB_INDICATOR_TRANSITION = {
  duration: 0.24,
  ease: EASE_OUT,
} as const;

export const ICON_MORPH_VARIANTS = {
  initial: { opacity: 0, scale: 0.86, filter: "blur(2px)" },
  animate: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.16, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.86,
    filter: "blur(2px)",
    transition: { duration: 0.11, ease: EASE_OUT },
  },
};

/** Origin-aware floating popover (scales from bottom-right trigger). */
export const popoverPanel = {
  hidden: { opacity: 0, y: -10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.22, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.97,
    transition: { duration: 0.15, ease: EASE_OUT },
  },
};
