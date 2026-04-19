import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "WildTrail";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background: "#f4f8f5",
          color: "#1a1519",
          fontFamily: "sans-serif",
          border: "18px solid #1c5a41",
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 8, textTransform: "uppercase", color: "#2a8f68" }}>
          WildTrail
        </div>
        <div style={{ display: "grid", gap: "18px", maxWidth: "880px" }}>
          <div style={{ fontSize: 28, color: "#2a8f68", textTransform: "uppercase", letterSpacing: 6 }}>
            Nature Journal
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.02, fontWeight: 400 }}>
            Trails, coastlines, forests, and slower stories from the open air.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#4b5b50" }}>
          <span>Outdoor stories and visual journeys</span>
          <span>wildtrail</span>
        </div>
      </div>
    ),
    size
  );
}
