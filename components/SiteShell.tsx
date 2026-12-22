"use client";

import Header from "./Header";
import Footer from "./Footer";
import ChatWidget from "./ChatWidget";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="site-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
