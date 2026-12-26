import Link from "next/link";
import SiteShell from "../components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="section section--page status-page" data-tone="light">
        <div className="container">
          <h1 className="sec-title">Page not found</h1>
          <p className="sec-lead">
            There&apos;s no page at this address. The link may have moved or been mistyped.
          </p>
          <div className="status-actions">
            <Link href="/" className="btn btn--solid">
              Go to the home page
            </Link>
            <Link href="/projects" className="btn">
              See all projects
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
