import { db } from "@/src/lib/db";
import type { StoryRecord } from "@/src/types/content";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");

    let query = `
      SELECT
        s.id,
        s.title,
        s.slug,
        s.type,
        s.embed_url,
        s.featured_media,
        s.story_category_id,
        sc.name AS story_category_name,
        sc.slug AS story_category_slug,
        s.status,
        COALESCE(s.publish_at, s.created_at) AS published_at
      FROM stories s
      LEFT JOIN story_categories sc
        ON sc.id = s.story_category_id
      WHERE s.status = 'published'
    `;

    const params: string[] = [];

    if (id) {
      query += " AND s.story_category_id = ?";
      params.push(id);
    } else if (slug) {
      query += " AND sc.slug = ?";
      params.push(slug);
    }

    query += " ORDER BY published_at DESC";

    const [rows] = await db.query(query, params);

    return Response.json(Array.isArray(rows) ? (rows as StoryRecord[]) : []);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/stories/category ERROR:", error);
    return Response.json(
      { error: "Gagal mengambil story berdasarkan kategori", detail },
      { status: 500 }
    );
  }
}
