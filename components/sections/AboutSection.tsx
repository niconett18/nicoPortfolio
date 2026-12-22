"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT, TAB_INDICATOR_TRANSITION } from "../../lib/animations";
import { about, skillGroups } from "../../lib/profile";
import useReducedMotion from "../../lib/useReducedMotion";
import FadeIn from "../motion/FadeIn";
import SectionHead from "../ui/SectionHead";
import { TechIcon } from "../ui/TechIcon";

const ALL = "All";

/** Unique skills across every group, in first-seen order. */
const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.items)));

function SkillsBrowser() {
  const [tab, setTab] = useState(ALL);
  const baseId = useId();
  const reduce = useReducedMotion();
  const tabs = [ALL, ...skillGroups.map((g) => g.label)];
  const items = tab === ALL ? allSkills : (skillGroups.find((g) => g.label === tab)?.items ?? []);

  return (
    <FadeIn className="skills">
      <div className="skills-head">
        <h3 className="skills-title">Tools of the trade</h3>
        <p className="skills-sub">What I reach for when building.</p>
      </div>

      <div className="tabs tabs--ruled" role="tablist" aria-label="Skill categories">
        {tabs.map((t, i) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              aria-selected={active}
              aria-controls={`${baseId}-panel`}
              className={`tab tab--animated${active ? " is-active" : ""}`}
              onClick={() => setTab(t)}
            >
              <span>{t}</span>
              {active && (
                <motion.span
                  layoutId="skills-tab-underline"
                  className="tab-indicator"
                  transition={reduce ? { duration: 0 } : TAB_INDICATOR_TRANSITION}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={tab}
          className="skills-list"
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${tabs.indexOf(tab)}`}
          initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(2px)" }}
          animate={{
            opacity: 1,
            filter: "blur(0px)",
            transition: { duration: 0.18, ease: EASE_OUT },
          }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0.1 } }
              : { opacity: 0, filter: "blur(2px)", transition: { duration: 0.12, ease: EASE_OUT } }
          }
        >
          {items.map((name, idx) => (
            <motion.li
              key={name}
              initial={reduce ? false : { opacity: 0, y: 5 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.24,
                  ease: EASE_OUT,
                  delay: reduce ? 0 : Math.min(idx, 10) * 0.018,
                },
              }}
            >
              <TechIcon name={name} className="skill-icon" />
              <span>{name}</span>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </FadeIn>
  );
}

export default function AboutSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHead
          title={about.headline}
          titleMuted={about.headlineMuted}
          level={standalone ? "h1" : "h2"}
        />

        <div className="about-grid">
          <FadeIn className="about-copy">
            <p className="about-lead">{about.lead}</p>
            <p className="about-body">{about.body}</p>
          </FadeIn>

          <div className="about-aside">
            <FadeIn delay={0.04}>
              <p className="eyebrow">At a glance</p>
            </FadeIn>
            <dl className="facts">
              {about.facts.map((f, idx) => (
                <FadeIn key={f.label} delay={0.06 + idx * 0.05} className="fact">
                  <dt>{f.label}</dt>
                  <dd>
                    {f.value}
                    {f.meta && <span className="fact-meta">{f.meta}</span>}
                  </dd>
                </FadeIn>
              ))}
            </dl>
          </div>
        </div>

        <SkillsBrowser />
      </div>
    </section>
  );
}
