"use client";

import Link from "next/link";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="section status-page">
      <div className="container status-page-inner">
        <p className="eyebrow status-page-code">Unexpected error</p>
        <h1 className="sec-title">
          Something interrupted this view.
          <br />
          <span className="sec-title-muted">You can reload or return home.</span>
        </h1>
        <div className="hero-actions">
          <button type="button" className="btn btn--solid" onClick={reset}>
            Try Again
          </button>
          <Link href="/" className="btn">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
