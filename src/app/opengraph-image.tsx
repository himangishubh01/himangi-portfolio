import { ImageResponse } from "next/og";
import { profile } from "@/config/profile";

export const alt = `${profile.name} — ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Generated at build time — no image file needed. Edit text/colours in profile.ts or below.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "90px",
          background: "#0a1c28",
          color: "#e9f0f3",
          borderLeft: "14px solid #34c0b8",
        }}
      >
        <div style={{ display: "flex", fontSize: 110, fontWeight: 700, letterSpacing: -3 }}>{profile.name}</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 20, color: "#34c0b8" }}>{profile.headline}</div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 36, color: "#93a9b6" }}>
          M.Tech (AI/ML) at BIT Mesra
        </div>
      </div>
    ),
    size,
  );
}
