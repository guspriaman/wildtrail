// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// export async function GET() {
//   try {
    
//     const [rows] = await db.query(`
//       SELECT
//         s.id,
//         s.title,
//         s.slug,
//         s.type,
//         s.embed_url,
//         s.featured_media,
//         s.story_category_id,
//         s.status,
//         s.publish_at,
//         s.created_at,
//         sc.name AS story_category_name

//       FROM stories s

//       LEFT JOIN story_categories sc
//         ON sc.id = s.story_category_id

//       WHERE
//         s.status = 'published'
//         OR (
//           s.status = 'scheduled'
//           AND s.publish_at IS NOT NULL
//           AND s.publish_at <= NOW()
//         )

//       ORDER BY
//         COALESCE(s.publish_at, s.created_at) DESC
//     `);

//     return NextResponse.json(rows || []);
//   } catch (error) {
//     console.error("GET /api/stories/published ERROR:", error);
//     return NextResponse.json(
//       { error: "Gagal mengambil stories publish" },
//       { status: 500 }
//     );
//   }
// }



import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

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
      rows.map((r) => ({
        ...r,
        featured_media: r.featured_media
          ? JSON.parse(r.featured_media)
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
