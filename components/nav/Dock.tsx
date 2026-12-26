"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { animate, motion, useMotionValue, useTransform, useVelocity } from "framer-motion";
import { AppWindow, Mail, Milestone, UserRound } from "lucide-react";
import useReducedMotion from "../../lib/useReducedMotion";
import ChatWidget from "../ChatWidget";
import GlassSurface from "../glass/GlassSurface";
import { scrollToSection } from "./scrollToSection";
import { useScrollSpy } from "./useScrollSpy";
import { useToneAtDock } from "./useToneAtDock";

const ITEMS = [
  { id: "projects", label: "Work", Icon: AppWindow },
  { id: "about", label: "About", Icon: UserRound },
  { id: "experience", label: "Experience", Icon: Milestone },
  { id: "contact", label: "Contact", Icon: Mail },
] as const;

const SECTION_IDS = ["hero", ...ITEMS.map((item) => item.id)];
const SELECTOR_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 } as const;

/**
 * The site's only navigation: a slab of glass that stays at the top, with a lens
 * that slides to the current section.
 */
export default function Dock() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const tone = useToneAtDock(pathname);
  const { activeId, setActiveOptimistic } = useScrollSpy(SECTION_IDS, onHome);

  const listRef = useRef<HTMLUListElement>(null);
  const placedRef = useRef(false);

  const current = ITEMS.findIndex((item) =>
    onHome ? activeId === item.id : pathname.startsWith(`/${item.id}`),
  );
  const resting = Math.max(current, 0);

  const x = useMotionValue(0);
  const speed = useVelocity(x);
  // A lens dragged through liquid gets longer and thinner.
  const scaleX = useTransform(speed, (v) => (reduce ? 1 : 1 + Math.min(Math.abs(v) / 5200, 0.34)));
  const scaleY = useTransform(scaleX, (s) => 1 / Math.sqrt(s));

  const place = useCallback(
    (instant: boolean) => {
      const item = listRef.current?.children[resting] as HTMLElement | undefined;
      if (!item) return;
      if (instant || reduce) {
        x.set(item.offsetLeft);
        return;
      }
      return animate(x, item.offsetLeft, SELECTOR_SPRING);
    },
    [reduce, resting, x],
  );

  useLayoutEffect(() => {
    const controls = place(!placedRef.current);
    placedRef.current = true;
    return () => controls?.stop();
  }, [place]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => place(true));
    observer.observe(list);
    return () => observer.disconnect();
  }, [place]);

  const go = (e: React.MouseEvent, id: string) => {
    if (!onHome) return;
    e.preventDefault();
    setActiveOptimistic(id);
    scrollToSection(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="dock" data-tone={tone}>
      <nav className="dock-bar" aria-label="Main navigation">
        <GlassSurface bevel={18} depth={30} />
        <motion.span
          className={`dock-selector${current >= 0 ? " is-visible" : ""}`}
          style={{ x, scaleX, scaleY }}
          aria-hidden="true"
        >
          <GlassSurface className="glass--lens" bevel={15} depth={11} frost={0} />
        </motion.span>
        <ul ref={listRef} className="dock-list">
          {ITEMS.map(({ id, label, Icon }, i) => {
            const active = i === current;
            const inner = (
              <>
                <Icon className="dock-icon" strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </>
            );
            const shared = {
              className: `dock-item${active ? " is-active" : ""}`,
              "aria-current": active ? (onHome ? ("true" as const) : ("page" as const)) : undefined,
            };
            return (
              <li key={id} data-dock-current={i === resting ? "" : undefined}>
                {onHome ? (
                  <a href={`#${id}`} onClick={(e) => go(e, id)} {...shared}>
                    {inner}
                  </a>
                ) : (
                  <Link href={`/#${id}`} {...shared}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <ChatWidget />
    </div>
  );
}
