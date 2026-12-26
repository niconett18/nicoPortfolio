import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { education, profile } from "../lib/profile";
import "./globals.css";
import "./home.css";

/* One family at two widths: wide for display, normal for text. */
const monaSans = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const description =
  "Fullstack developer in Jakarta. I design, build, and run websites for Indonesian businesses, and study Computer Engineering at Universitas Indonesia.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: `${profile.name} | Fullstack Developer`,
    template: `%s | ${profile.name}`,
  },
  description,
  keywords: [
    profile.name,
    profile.shortName,
    "Fullstack Developer",
    "Software Engineer",
    "Computer Engineering",
    "Universitas Indonesia",
    "Next.js",
    "React",
    "TypeScript",
    "Jakarta",
    "Web Development",
  ],
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: profile.siteUrl,
    title: `${profile.name} | Fullstack Developer`,
    description,
    siteName: `${profile.name} Portfolio`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} | Fullstack Developer`,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#141414",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${profile.siteUrl}/#person`,
      name: profile.name,
      alternateName: profile.shortName,
      jobTitle: profile.title,
      url: profile.siteUrl,
      email: `mailto:${profile.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jakarta",
        addressCountry: "ID",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Universitas Indonesia",
      },
      knowsAbout: [
        "Next.js",
        "React",
        "TypeScript",
        "Fullstack Web Development",
        "Distributed Systems",
        "Computer Engineering",
        education.degree,
      ],
      sameAs: [profile.github, profile.instagram],
    },
    {
      "@type": "WebSite",
      "@id": `${profile.siteUrl}/#website`,
      url: profile.siteUrl,
      name: `${profile.name} Portfolio`,
      description,
      publisher: { "@id": `${profile.siteUrl}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={monaSans.variable}
      suppressHydrationWarning
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem("nico-portfolio-motion");if(m==="full"||m==="reduced")document.documentElement.dataset.motion=m;}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId="G-HWG4GJDC39" />}
      </body>
    </html>
  );
}
