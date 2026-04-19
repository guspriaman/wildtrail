import { ImageResponse } from "next/og";
import { db, ensurePostSchema } from "@/src/lib/db";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

interface OgProps {
  params: Promise<{ id: string }>;
}

interface OgPostRow {
  title: string;
  excerpt?: string | null;
  seo_title?: string | null;
  category_name?: string | null;
}

async function getOgPost(id: string): Promise<OgPostRow | null> {
  await ensurePostSchema();
  const [rows] = await db.query<OgPostRow[]>(
    `
    SELECT p.title, p.excerpt, p.seo_title, c.name AS category_name
    FROM posts p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?
    LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

export default async function Image({ params }: OgProps) {
  const { id } = await params;
  const post = await getOgPost(id);
  const title = post?.seo_title?.trim() || post?.title || "WildTrail Story";
  const excerpt =
    post?.excerpt?.trim() ||
    "Outdoor stories, destination notes, and visual journeys shaped around the natural world.";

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
          background: "#1c5a41",
          color: "#feffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
          <span style={{ letterSpacing: 8, textTransform: "uppercase", color: "#9fd8b0" }}>
            WildTrail
          </span>
          <span style={{ color: "#d8f0df" }}>{post?.category_name || "Nature Story"}</span>
        </div>
        <div style={{ display: "grid", gap: "20px", maxWidth: "920px" }}>
          <div style={{ fontSize: 74, lineHeight: 1.02, fontWeight: 400 }}>{title}</div>
          <div style={{ fontSize: 28, lineHeight: 1.45, color: "rgba(254,255,255,0.86)" }}>
            {excerpt}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#d8f0df" }}>
          <span>trail / coast / forest / landscape</span>
          <span>story #{id}</span>
        </div>
      </div>
    ),
    size
  );
}
