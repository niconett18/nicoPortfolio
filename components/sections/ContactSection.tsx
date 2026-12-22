"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Mail, MessageCircle } from "lucide-react";
import { SiGithub, SiInstagram } from "react-icons/si";
import { ICON_MORPH_VARIANTS } from "../../lib/animations";
import { openChat } from "../../lib/chatEvents";
import { profile, socials } from "../../lib/profile";
import FadeIn from "../motion/FadeIn";
import JakartaClock from "../ui/JakartaClock";

const ICONS = {
  Email: Mail,
  GitHub: SiGithub,
  Instagram: SiInstagram,
} as const;

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked; anchor remains clickable.
    }
  };

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied" : "Copy"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "copied" : "copy"}
          className="icon-morph-slot"
          variants={ICON_MORPH_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {copied ? <Check size={15} strokeWidth={1.9} /> : <Copy size={15} strokeWidth={1.75} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";

  return (
    <section id="contact" className="section section--contact">
      <div className="container contact-grid">
        <FadeIn className="contact-main">
          <Heading className="sec-title">Let&apos;s Connect</Heading>
          <p className="contact-lead">
            Open to collaborations, internships, and interesting product work. Drop a line and I
            usually reply within a day.
          </p>
          <div className="contact-actions">
            <a href={`mailto:${profile.email}`} className="btn btn--solid">
              <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
              Send an Email
            </a>
            <button type="button" className="btn btn--ghost" onClick={openChat}>
              <MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />
              Ask my AI assistant
            </button>
          </div>
          <p className="contact-where">
            <span className="status">
              <span className="status-dot status-dot--live" aria-hidden="true" />
              {profile.status}
            </span>
            <span className="contact-where-sep" aria-hidden="true">
              ·
            </span>
            <span>
              {profile.location}, <JakartaClock className="clock clock--inline" />
            </span>
          </p>
        </FadeIn>

        <div className="contact-links">
          <ul>
            {socials.map((s, idx) => {
              const Icon = ICONS[s.label];
              return (
                <FadeIn as="li" key={s.label} delay={0.05 + idx * 0.05} className="contact-link">
                  <Icon className="contact-link-icon" aria-hidden="true" />
                  <a
                    href={s.href}
                    {...(s.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {s.value}
                  </a>
                  <CopyButton value={s.value} label={s.label} />
                </FadeIn>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
