import Link from "next/link";
import { profile, socials } from "../lib/profile";
import MotionToggle from "./motion/MotionToggle";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <p className="footer-name">{profile.name}</p>
            <p className="footer-sub">{profile.subtitle} · Universitas Indonesia</p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <Link href="/about">About</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/contact">Contact</Link>
            {socials
              .filter((s) => s.label !== "Email")
              .map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <div className="footer-meta">
            <span>{profile.location}</span>
            <span className="footer-meta-sep" aria-hidden="true">
              ·
            </span>
            <MotionToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
