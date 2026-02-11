import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* ==========================
   GET PUBLISHED HOMEPAGES
   (FRONTEND)
========================== */
export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        title,
        title_link,
        description,
        featured_image,
        background_image,
        status,
        publish_at,
        created_at,
        updated_at
      FROM homepages
      WHERE
        status = 'published'
        OR (
          status = 'scheduled'
          AND publish_at IS NOT NULL
          AND publish_at <= NOW()
        )
      ORDER BY
        COALESCE(publish_at, created_at) DESC
    `);

    return NextResponse.json(rows || []);
  } catch (error) {
    console.error("GET /api/homepages/published ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil homepage publish" },
      { status: 500 }
    );
  }
}
