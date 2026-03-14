import { db } from "@/src/lib/db";
import type { PostRecord } from "@/src/types/content";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");

    let query = `
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        p.category_id,
        c.name AS category_name,
        c.slug AS category_slug,
        p.status,
        COALESCE(p.publish_at, p.created_at) AS published_at
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.status = 'published'
    `;

    const params: string[] = [];

    if (id) {
      query += " AND p.category_id = ?";
      params.push(id);
    } else if (slug) {
      query += " AND c.slug = ?";
      params.push(slug);
    }

    query += " ORDER BY published_at DESC";

    const [rows] = await db.query(query, params);

    return Response.json(Array.isArray(rows) ? (rows as PostRecord[]) : []);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/posts/category ERROR:", error);
    return Response.json(
      { error: "Gagal mengambil post kategori", detail },
      { status: 500 }
    );
  }
}
