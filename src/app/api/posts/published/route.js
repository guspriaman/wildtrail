import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        p.category_id,
        p.status,
        p.publish_at,
        p.created_at,
        c.name AS category_name
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE
        p.status = 'published'
        OR (
          p.status = 'scheduled'
          AND p.publish_at IS NOT NULL
          AND p.publish_at <= NOW()
        )
      ORDER BY
        COALESCE(p.publish_at, p.created_at) DESC
    `);

    return NextResponse.json(rows || []);
  } catch (error) {
    console.error("GET /api/posts/published ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil post publish" },
      { status: 500 }
    );
  }
}
