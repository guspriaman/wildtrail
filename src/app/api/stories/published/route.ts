import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { StoryRecord } from "@/src/types/content";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT
        s.id,
        s.title,
        s.slug,
        s.type,
        s.embed_url,
        s.featured_media,
        s.story_category_id,
        s.status,
        s.publish_at,
        s.created_at,
        sc.name AS story_category_name
      FROM stories s
      LEFT JOIN story_categories sc
        ON sc.id = s.story_category_id
      WHERE
        s.status = 'published'
        OR (
          s.status = 'scheduled'
          AND s.publish_at IS NOT NULL
          AND s.publish_at <= NOW()
        )
      ORDER BY
        COALESCE(s.publish_at, s.created_at) DESC
    `);

    return NextResponse.json(
      (rows as StoryRecord[]).map((row) => ({
        ...row,
        featured_media: row.featured_media
          ? JSON.parse(row.featured_media as string)
          : null,
      }))
    );
  } catch (error) {
    console.error("GET /api/stories/published ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil stories publish" },
      { status: 500 }
    );
  }
}
