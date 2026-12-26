import { ImageResponse } from "next/og";
import { profile } from "../lib/profile";

export const alt = `${profile.name} | ${profile.subtitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      // The image renderer can't read CSS variables, so these colours repeat tokens.css.
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "72px 75px",
          backgroundColor: "#141413",
          color: "#f5f5f4",
        }}
      >
        <div style={{ fontSize: 132, letterSpacing: "-0.055em", lineHeight: 1 }}>{profile.shortName}</div>
        <div style={{ marginTop: 34, fontSize: 36, letterSpacing: "-0.01em" }}>{profile.subtitle}</div>
        <div style={{ marginTop: 6, fontSize: 36, letterSpacing: "-0.01em", color: "#a8a8a6" }}>
          {new URL(profile.siteUrl).hostname}
        </div>
      </div>
    ),
    { ...size },
  );
}
