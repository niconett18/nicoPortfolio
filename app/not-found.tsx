import Link from "next/link";
import SiteShell from "../components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="section status-page">
        <div className="container status-page-inner">
          <p className="eyebrow status-page-code">404 · Page not found</p>
          <h1 className="sec-title">
            Nothing at this address.
            <br />
            <span className="sec-title-muted">Try heading back home.</span>
          </h1>
          <p className="sec-lead">
            The link may have moved or been mistyped. Everything shipped lives on the main index and
            projects archive.
          </p>
          <div className="hero-actions">
            <Link href="/" className="btn btn--solid">
              Back to Home
            </Link>
            <Link href="/projects" className="btn">
              Browse All Projects
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
