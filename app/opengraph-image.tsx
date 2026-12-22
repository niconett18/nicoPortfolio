import { ImageResponse } from "next/og";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

export const alt = `${profile.name} | ${profile.subtitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const clientCount = projects.filter((p) => p.type === "Client").length;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          backgroundColor: "#141414",
          color: "#f5f5f0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: "#8b9cc8",
              }}
            />
            <span
              style={{
                fontSize: "20px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "rgba(245, 245, 240, 0.72)",
              }}
            >
              {profile.status}
            </span>
          </div>
          <span
            style={{
              fontSize: "20px",
              letterSpacing: "0.06em",
              color: "rgba(245, 245, 240, 0.55)",
            }}
          >
            niconet.my.id
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "82px",
              fontWeight: 600,
              letterSpacing: "-0.045em",
              lineHeight: 1.02,
              color: "#f5f5f0",
            }}
          >
            {profile.shortName}
          </div>
          <div
            style={{
              fontSize: "34px",
              fontWeight: 400,
              letterSpacing: "-0.02em",
              lineHeight: 1.3,
              color: "#8b9cc8",
              maxWidth: "880px",
            }}
          >
            {profile.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "28px",
            borderTop: "1px solid rgba(245, 245, 240, 0.14)",
            fontSize: "21px",
            color: "rgba(245, 245, 240, 0.64)",
          }}
        >
          <span>Universitas Indonesia · {profile.location}</span>
          <span>
            {projects.length} builds · {clientCount} client platforms
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
