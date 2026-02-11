import { db } from "@/src/lib/db";

export async function GET(req) {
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

    const params = [];

    if (id) {
      query += " AND s.story_category_id = ?";
      params.push(id);
    } else if (slug) {
      query += " AND sc.slug = ?";
      params.push(slug);
    }

    query += " ORDER BY published_at DESC";

    const [rows] = await db.query(query, params);

    return Response.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error("GET /api/stories/category ERROR:", error);
    return Response.json(
      {
        error: "Gagal mengambil story berdasarkan kategori",
        detail: error.message,
      },
      { status: 500 }
    );
  }
}
