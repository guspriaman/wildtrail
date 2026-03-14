import { db } from "@/src/lib/db";
import type { PostWithTagSummary } from "@/src/types/content";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");
    const slug = searchParams.get("slug");

    if (id && id.includes("-")) {
      id = id.split("-")[0];
    }

    let query = `
      SELECT DISTINCT
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        COALESCE(p.publish_at, p.created_at) AS published_at,
        GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
      FROM posts p
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      WHERE p.status = 'published'
    `;

    const params: string[] = [];

    if (id) {
      query += " AND t.id = ?";
      params.push(id);
    } else if (slug) {
      query += " AND t.slug = ?";
      params.push(slug);
    }

    query += `
      GROUP BY p.id
      ORDER BY published_at DESC
    `;

    const [rows] = await db.query(query, params);
    return Response.json((rows as PostWithTagSummary[]) || []);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/posts/tags ERROR:", error);
    return Response.json(
      { error: "Gagal mengambil post berdasarkan tag", detail },
      { status: 500 }
    );
  }
}
