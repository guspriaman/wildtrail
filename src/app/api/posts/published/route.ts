import { NextResponse } from "next/server";
import { db, ensurePostSchema } from "@/src/lib/db";
import type { PostWithMetrics } from "@/src/types/content";

export async function GET() {
  try {
    await ensurePostSchema();

    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.excerpt,
        p.seo_title,
        p.meta_description,
        p.featured_image,
        p.category_id,
        p.status,
        p.visibility,
        p.allow_comments,
        p.is_featured,
        p.template,
        p.author_name,
        p.last_edited_by,
        p.publish_at,
        p.created_at,
        c.name AS category_name,
        c.slug AS category_slug,
        COALESCE(pls.total_likes, 0) AS likes,
        COUNT(cmt.id) AS comment_count
      FROM posts p
      LEFT JOIN categories c 
        ON c.id = p.category_id
      LEFT JOIN post_likes_summary pls
        ON pls.post_id = p.id
      LEFT JOIN comments cmt
        ON cmt.post_id = p.id
      WHERE
        p.visibility = 'public'
        AND (
          p.status = 'published'
          OR (
            p.status = 'scheduled'
            AND p.publish_at IS NOT NULL
            AND p.publish_at <= NOW()
          )
        )
      GROUP BY
        p.id
      ORDER BY
        COALESCE(p.publish_at, p.created_at) DESC
    `);

    return NextResponse.json((rows as PostWithMetrics[]) || []);
  } catch (error) {
    console.error("GET /api/posts/published ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil post publish" },
      { status: 500 }
    );
  }
}
