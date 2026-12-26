"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "../lib/profile";
import JakartaClock from "./ui/JakartaClock";

/** Who and where, printed at the top of the page. Navigation lives in the dock. */
export default function Header() {
  const onHome = usePathname() === "/";

  return (
    <header className="header">
      {onHome ? (
        <p className="header-title">{profile.shortName}</p>
      ) : (
        <Link href="/" className="header-title header-title--link">
          {profile.shortName}
        </Link>
      )}
      <p className="header-place">
        <span className="header-city">{profile.location}</span>
        <JakartaClock />
      </p>
    </header>
  );
}
