"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { EASE_OUT, ICON_MORPH_VARIANTS, TAB_INDICATOR_TRANSITION } from "../lib/animations";
import { closeChat, OPEN_CHAT_EVENT } from "../lib/chatEvents";
import { profile, socials } from "../lib/profile";
import { useFocusTrap } from "../lib/useFocusTrap";
import useReducedMotion from "../lib/useReducedMotion";
import { useScrollLock } from "../lib/useScrollLock";
import { scrollToSection } from "./nav/scrollToSection";
import { useScrollSpy } from "./nav/useScrollSpy";
import JakartaClock from "./ui/JakartaClock";

const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
] as const;

const CONNECT_ID = "contact";
const SECTION_IDS = ["hero", ...NAV.map((item) => item.id), CONNECT_ID];

export default function Header() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const { activeId, setActiveOptimistic } = useScrollSpy(SECTION_IDS, onHome);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pendingScrollRef = useRef<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });

  useScrollLock(menuOpen);

  const dismissMenu = useCallback(() => setMenuOpen(false), []);
  useFocusTrap(menuRef, menuOpen, dismissMenu);

  const hrefFor = (id: string) => {
    if (!onHome) return id === "hero" ? "/" : `/#${id}`;
    return `#${id}`;
  };

  const isActive = (id: string) =>
    onHome ? activeId === id : pathname.startsWith(`/${id}`);

  const goToSection = useCallback(
    (id: string) => {
      setActiveOptimistic(id);
      scrollToSection(id);
      history.replaceState(null, "", id === "hero" ? "/" : `#${id}`);
    },
    [setActiveOptimistic],
  );

  const handleNavClick = (e: React.MouseEvent, id: string) => {
    if (!onHome) return;
    e.preventDefault();
    goToSection(id);
  };

  const toggleMenu = () => {
    setMenuOpen((open) => {
      const next = !open;
      if (next) closeChat();
      return next;
    });
  };

  const closeMenu = (id?: string) => {
    if (id) pendingScrollRef.current = id;
    setMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onChatOpen = () => setMenuOpen(false);
    window.addEventListener(OPEN_CHAT_EVENT, onChatOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onChatOpen);
  }, []);

  useEffect(() => {
    if (menuOpen) return;
    const id = pendingScrollRef.current;
    if (!id) return;
    pendingScrollRef.current = null;
    requestAnimationFrame(() => {
      if (onHome) {
        goToSection(id);
      } else {
        window.location.href = id === "hero" ? "/" : `/#${id}`;
      }
    });
  }, [menuOpen, onHome, goToSection]);

  const navAnchor = (id: string, className: string, label: string, showIndicator = false) => {
    const active = isActive(id);
    const props = {
      className: `${className}${showIndicator ? " nav-link--animated" : ""}${active ? " is-active" : ""}`,
      "aria-current": active ? ("page" as const) : undefined,
    };
    const inner = (
      <>
        <span>{label}</span>
        {showIndicator && active && (
          <motion.span
            layoutId="header-nav-underline"
            className="nav-link-indicator"
            transition={reduce ? { duration: 0 } : TAB_INDICATOR_TRANSITION}
            aria-hidden="true"
          />
        )}
      </>
    );

    return onHome ? (
      <a key={id} href={hrefFor(id)} onClick={(e) => handleNavClick(e, id)} {...props}>
        {inner}
      </a>
    ) : (
      <Link key={id} href={hrefFor(id)} {...props}>
        {inner}
      </Link>
    );
  };

  const brandContent = (
    <>
      <span className="header-brand-name">{profile.shortName}</span>
      <span className="header-brand-sep" aria-hidden="true">
        ·
      </span>
      <JakartaClock className="clock" />
    </>
  );

  return (
    <>
      <header className={`header${scrolled || menuOpen ? " header--scrolled" : ""}`}>
        <div className="header-inner">
          {onHome ? (
            <a
              href="#hero"
              className="header-brand"
              onClick={(e) => handleNavClick(e, "hero")}
              aria-label={`${profile.name}, back to top`}
            >
              {brandContent}
            </a>
          ) : (
            <Link href="/" className="header-brand" aria-label={`${profile.name}, home`}>
              {brandContent}
            </Link>
          )}

          <nav className="header-nav" aria-label="Main navigation">
            {NAV.map((item) => navAnchor(item.id, "nav-link", item.label, true))}
            {navAnchor(CONNECT_ID, "nav-connect", "Connect", false)}
          </nav>

          <button
            type="button"
            className="menu-trigger"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? "close" : "menu"}
                variants={ICON_MORPH_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {menuOpen ? "Close" : "Menu"}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        <motion.div
          className={`header-progress${scrolled && !menuOpen ? " is-visible" : ""}`}
          style={{ scaleX: reduce ? scrollYProgress : smoothProgress }}
          aria-hidden="true"
        />
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            id="site-menu"
            className="menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <nav className="menu-nav" aria-label="Mobile navigation">
              {[...NAV, { id: CONNECT_ID, label: "Connect" }].map((item, i) => {
                const active = isActive(item.id);
                return (
                  <motion.a
                    key={item.id}
                    href={hrefFor(item.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      closeMenu(item.id);
                    }}
                    className={`menu-link${active ? " is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: 0.26,
                        ease: EASE_OUT,
                        delay: reduce ? 0 : 0.03 + i * 0.04,
                      },
                    }}
                  >
                    {item.label}
                  </motion.a>
                );
              })}
            </nav>

            <div className="menu-foot">
              <span className="status">
                <span className="status-dot status-dot--live" aria-hidden="true" />
                {profile.status}
              </span>
              <span className="menu-foot-links">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    {...(s.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {s.label}
                  </a>
                ))}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
