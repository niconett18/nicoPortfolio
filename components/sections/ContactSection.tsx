"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { ICON_MORPH_VARIANTS } from "../../lib/animations";
import { openChat } from "../../lib/chatEvents";
import { profile, socials } from "../../lib/profile";
import JakartaClock from "../ui/JakartaClock";
import Stretch from "../motion/Stretch";
import SectionHead from "../ui/SectionHead";

const [MAILBOX, MAIL_HOST] = profile.email.split("@");
const ELSEWHERE = socials.filter((s) => s.label !== "Email");

function CopyEmailButton() {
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
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked; the address itself is still a mailto link.
    }
  };

  return (
    <button type="button" className="btn btn--solid contact-copy" onClick={copy}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "copied" : "copy"}
          className="btn-morph-inner"
          variants={ICON_MORPH_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {copied ? (
            <>
              <Check size={16} strokeWidth={2} aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
              Copy email
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section
      id="contact"
      className={`section contact${standalone ? " section--page" : ""}`}
      data-tone="dark"
    >
      <div className="container">
        <SectionHead
          title="Write to me"
          lead="Open to freelance projects, internships, and collaborations. I usually reply within a day."
          level={standalone ? "h1" : "h2"}
        />

        <a href={`mailto:${profile.email}`} className="contact-address" aria-label={profile.email}>
          <Stretch text={`${MAILBOX} @${MAIL_HOST}`} on={standalone ? "load" : "scroll"} />
        </a>

        <div className="contact-foot">
          <div className="contact-actions">
            <CopyEmailButton />
            <button type="button" className="btn" onClick={openChat}>
              Ask my AI assistant
            </button>
          </div>
          <ul className="contact-links">
            {ELSEWHERE.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-link">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="contact-time">
            It&apos;s <JakartaClock /> in Jakarta
          </p>
        </div>
      </div>
    </section>
  );
}
