"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Send } from "lucide-react";
import { IoMail } from "react-icons/io5";
import { SiGithub, SiInstagram } from "react-icons/si";
import portraitSrc from "../../assets/portrait.png";
import { EASE_OUT } from "../../lib/animations";
import { profile, socials } from "../../lib/profile";
import useReducedMotion from "../../lib/useReducedMotion";
import FadeIn from "../motion/FadeIn";
import RevealText from "../motion/RevealText";
import { scrollToSection } from "../nav/scrollToSection";

const SOCIAL_ICONS = { GitHub: SiGithub, Email: IoMail, Instagram: SiInstagram } as const;
const SOCIAL_ORDER = ["GitHub", "Email", "Instagram"] as const;

export default function HeroSection() {
  const reduce = useReducedMotion();

  // Subtle spring-damped pointer depth on desktop (Emil Kowalski useSpring recipe).
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.6 });
  const springY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 10);
    rawY.set(ny * 7);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <section
      id="hero"
      className="hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="hero-inner">
        <div className="hero-copy">
          <FadeIn onMount delay={0.02}>
            <p className="status">
              <span className="status-dot status-dot--live" aria-hidden="true" />
              {profile.status}
            </p>
          </FadeIn>
          <h1 className="hero-name">
            <RevealText text={profile.shortName} delay={0.04} stagger={0.055} />
          </h1>
          <p className="hero-role">
            <RevealText text={profile.subtitle} delay={0.11} stagger={0.024} />
          </p>
          <FadeIn onMount delay={0.16} className="hero-actions">
            <a href="#contact" onClick={goTo("contact")} className="btn btn--solid">
              <Send size={15} strokeWidth={1.75} aria-hidden="true" />
              Get In Touch
            </a>
            <a href="#projects" onClick={goTo("projects")} className="btn">
              View Projects
              <ArrowUpRight
                size={15}
                strokeWidth={1.75}
                className="btn-icon-diag"
                aria-hidden="true"
              />
            </a>
          </FadeIn>
          <FadeIn onMount delay={0.2}>
            <ul className="hero-socials" aria-label="Elsewhere">
              {SOCIAL_ORDER.map((label) => {
                const link = socials.find((s) => s.label === label)!;
                const Icon = SOCIAL_ICONS[label];
                const external = link.href.startsWith("http");
                return (
                  <li key={label}>
                    <a
                      href={link.href}
                      aria-label={
                        label === "Email" ? `Email ${link.value}` : `${label}: ${link.value}`
                      }
                      title={label}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <Icon aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </FadeIn>
        </div>

        <motion.div
          className="hero-portrait"
          style={reduce ? undefined : { x: springX, y: springY }}
          initial={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.03, clipPath: "inset(10% 0% 0% 0%)" }
          }
          animate={
            reduce
              ? { opacity: 1, transition: { duration: 0.16 } }
              : {
                  opacity: 1,
                  scale: 1,
                  clipPath: "inset(0% 0% 0% 0%)",
                  transition: { duration: 0.52, ease: EASE_OUT, delay: 0.06 },
                }
          }
        >
          <Image
            src={portraitSrc}
            alt={`Portrait of ${profile.name}`}
            priority
            fetchPriority="high"
            placeholder="blur"
            className="hero-portrait-img"
            sizes="(min-width: 900px) 22rem, 62vw"
          />
        </motion.div>
      </div>
    </section>
  );
}
