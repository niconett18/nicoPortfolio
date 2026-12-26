"use client";

import Link from "next/link";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="section section--page status-page" data-tone="light">
      <div className="container">
        <h1 className="sec-title">This page failed to load</h1>
        <p className="sec-lead">Try again. If it keeps failing, the home page still works.</p>
        <div className="status-actions">
          <button type="button" className="btn btn--solid" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}
