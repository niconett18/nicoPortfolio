import Footer from "./Footer";
import Header from "./Header";
import Dock from "./nav/Dock";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header />
      <Dock />
      <main id="main-content" className="site-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
