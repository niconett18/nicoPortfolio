"use client";

import Image from "next/image";
import { IoMail } from "react-icons/io5";
import { SiGithub, SiInstagram } from "react-icons/si";
import portraitSrc from "../../assets/portrait.png";
import { profile, socials } from "../../lib/profile";
import MotionNote from "../motion/MotionNote";
import Pulled from "../motion/Pulled";
import Stretch from "../motion/Stretch";
import { scrollToSection } from "../nav/scrollToSection";

const SOCIAL_ICONS = { GitHub: SiGithub, Email: IoMail, Instagram: SiInstagram } as const;
const SOCIAL_ORDER = ["GitHub", "Email", "Instagram"] as const;

/** The figure's own outline inside the file, which has empty space around it. */
const FIGURE = { x: 284 / 1297, y: 319 / 1824, w: 734 / 1297, h: 1505 / 1824 };

export default function HeroSection() {
  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <section id="hero" className="hero" data-tone="dark">
      <div className="hero-inner container">
        <div className="hero-copy">
          <p className="hero-status">{profile.status}</p>
          <h1 className="hero-name">
            <Stretch text={profile.shortName} on="load" />
          </h1>
          <p className="hero-role">{profile.subtitle}</p>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <a href="#projects" onClick={goTo("projects")} className="btn btn--solid">
              See the work
            </a>
            <a href="#contact" onClick={goTo("contact")} className="btn">
              Get in touch
            </a>
            <ul className="hero-socials" aria-label="Elsewhere">
              {SOCIAL_ORDER.map((label) => {
                const link = socials.find((s) => s.label === label)!;
                const Icon = SOCIAL_ICONS[label];
                const external = link.href.startsWith("http");
                return (
                  <li key={label}>
                    <a
                      href={link.href}
                      aria-label={label === "Email" ? `Email ${link.value}` : `${label}: ${link.value}`}
                      title={label}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <Icon aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <MotionNote />
        </div>

        <Pulled mode="portrait" crop={FIGURE} settle={0.68} strip={7} seed={4} className="hero-figure">
          <Image
            src={portraitSrc}
            alt={`Portrait of ${profile.name}`}
            preload
            fetchPriority="high"
            sizes="(min-width: 768px) 32rem, 18rem"
          />
        </Pulled>
      </div>
    </section>
  );
}
