import { db } from "@/src/lib/db";
import { NextResponse } from "next/server";

/* ===============================
   GET detail post
=============================== */
export async function GET(req, context) {
  const { id } = await context.params; // ✅ WAJIB await

  try {
    /* ===============================
       AUTO PUBLISH SCHEDULED POST
    =============================== */
    await db.query(
      `
      UPDATE posts
      SET status = 'published', publish_at = NULL
      WHERE id = ?
        AND status = 'scheduled'
        AND publish_at IS NOT NULL
        AND publish_at <= NOW()
      `,
      [id]
    );


        /* ===============================
       GET POST DETAIL (NO TAG JOIN)
    =============================== */
    const [postRows] = await db.query(
      `
      SELECT 
        p.*,
        c.name AS category_name
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!postRows.length) {
      return NextResponse.json(
        { error: "Post tidak ditemukan" },
        { status: 404 }
      );
    }

    const post = postRows[0];

    // const [rows] = await db.query(
    //   `
    //   SELECT 
    //     p.*,
    //     c.name AS category_name,
    //     GROUP_CONCAT(t.id) AS tag_ids,
    //     GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
    //   FROM posts p
    //   LEFT JOIN categories c ON c.id = p.category_id
    //   LEFT JOIN post_tags pt ON pt.post_id = p.id
    //   LEFT JOIN tags t ON t.id = pt.tag_id
    //   WHERE p.id = ?
    //   GROUP BY p.id
    //   LIMIT 1
    //   `,
    //   [id]
    // );

    // if (!rows.length) {
    //   return NextResponse.json(
    //     { error: "Post tidak ditemukan" },
    //     { status: 404 }
    //   );
    // }

    // const post = rows[0];


    /* ===============================
       GET TAGS (PROPER SHAPE)
    =============================== */
    const [tagRows] = await db.query(
      `
      SELECT 
        t.id,
        t.name,
        t.slug,
        t.type
      FROM tags t
      INNER JOIN post_tags pt ON pt.tag_id = t.id
      WHERE pt.post_id = ?
      ORDER BY t.name
      `,
      [id]
    );

    return NextResponse.json({
      ...post,
      tags: tagRows, // ✅ ARRAY OBJECT
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Gagal mengambil detail post",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

//     return NextResponse.json({
//       ...post,
//       tags: post.tag_ids
//         ? post.tag_ids.split(",").map((tid) => Number(tid))
//         : [],
//     });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Gagal mengambil detail post", details: error.message },
//       { status: 500 }
//     );
//   }
// }

/* ===============================
   PUT update post
=============================== */
export async function PUT(req, context) {
  const { id } = await context.params; // ✅ WAJIB await

  const {
    title,
    slug,
    content,
    featured_image,
    category_id,
    status,
    publish_at,
  } = await req.json();

  try {
    await db.query(
      `
      UPDATE posts 
      SET 
        title = ?,
        slug = ?,
        content = ?,
        featured_image = ?,
        category_id = ?,
        status = ?,
        publish_at = ?
      WHERE id = ?
      `,
      [
        title,
        slug,
        content,
        featured_image ?? null,
        category_id ?? null,
        status ?? "draft",
        status === "scheduled" ? publish_at : null,
        id,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengupdate post", details: error.message },
      { status: 500 }
    );
  }
}

/* ===============================
   DELETE post
=============================== */
export async function DELETE(req, context) {
  const { id } = await context.params; // ✅ WAJIB await

  try {
    await db.query(`DELETE FROM posts WHERE id=?`, [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal menghapus post", details: error.message },
      { status: 500 }
    );
  }
}
