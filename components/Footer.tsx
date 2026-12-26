"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile, socials } from "../lib/profile";
import MotionToggle from "./motion/MotionToggle";

const DARK_PAGES = ["/", "/projects", "/contact"];
const SHOWS_PROJECTS = ["/", "/projects"];
/** The contact section right above already lists these. */
const ENDS_WITH_CONTACT = ["/", "/contact"];

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer className="footer" data-tone={DARK_PAGES.includes(pathname) ? "dark" : "light"}>
      <div className="container footer-line">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <nav className="footer-nav" aria-label="Footer navigation">
          {!SHOWS_PROJECTS.includes(pathname) && (
            <Link href="/projects" className="text-link">
              All projects
            </Link>
          )}
          {!ENDS_WITH_CONTACT.includes(pathname) &&
            socials
              .filter((s) => s.label !== "Email")
              .map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="text-link">
                  {s.label}
                </a>
              ))}
          <MotionToggle />
        </nav>
      </div>
    </footer>
  );
}
