import { db } from "@/src/lib/db";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");
    const slug = searchParams.get("slug");

    // safety: "13-acara" → 13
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

    const params = [];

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
    return Response.json(rows || []);
  } catch (error) {
    console.error("GET /api/posts/tags ERROR:", error);
    return Response.json(
      { error: "Gagal mengambil post berdasarkan tag", detail: error.message },
      { status: 500 }
    );
  }
}
