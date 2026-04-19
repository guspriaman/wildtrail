import { ImageResponse } from "next/og";
import { getCategoryBySlug } from "@/src/lib/public-content";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface OgProps {
  params: Promise<{ category: string }>;
}

export default async function Image({ params }: OgProps) {
  const { category } = await params;
  const categoryData = await getCategoryBySlug(category);
  const categoryName = categoryData?.name || category.replace(/-/g, " ");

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
          background: "#feffff",
          border: "18px solid #2a8f68",
          color: "#1a1519",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 8, textTransform: "uppercase", color: "#2a8f68" }}>
          Category
        </div>
        <div style={{ display: "grid", gap: "18px", maxWidth: "860px" }}>
          <div style={{ fontSize: 84, lineHeight: 1.02, fontWeight: 400 }}>{categoryName}</div>
          <div style={{ fontSize: 28, lineHeight: 1.45, color: "#4b5b50" }}>
            Curated WildTrail stories around landscapes, routes, and natural moods.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#1c5a41" }}>wildtrail / category</div>
      </div>
    ),
    size
  );
}
