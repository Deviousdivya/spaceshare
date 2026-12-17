import { ImageResponse } from "next/og";

export const alt = "SpaceShare — rent unused business spaces";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 80, background: "linear-gradient(135deg,#0c6563,#0a7e7a 55%,#26bdb0)", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 40, fontWeight: 700, opacity: 0.9 }}>SpaceShare</div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, marginTop: 24 }}>Space for every plan, only when you need it.</div>
        <div style={{ fontSize: 32, marginTop: 28, opacity: 0.9 }}>Rent meeting rooms, kitchens, studios &amp; storage — hourly, daily or monthly.</div>
      </div>
    ),
    size,
  );
}
