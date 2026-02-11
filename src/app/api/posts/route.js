// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// /* ==========================
//    CREATE POST
// ========================== */
// export async function POST(req) {
//   try {
//     const body = await req.json();

//     const {
//       title,
//       slug,
//       content,
//       featured_image,
//       category_id,
//       status = "draft",
//       publish_at = null,
//     } = body;

//     /* ========= VALIDATION ========= */
//     if (!title || !slug || !content) {
//       return NextResponse.json(
//         { error: "title, slug, dan content wajib diisi" },
//         { status: 400 }
//       );
//     }

//     if (!featured_image) {
//       return NextResponse.json(
//         { error: "Gambar wajib di-upload" },
//         { status: 400 }
//       );
//     }

//     const allowedStatus = ["draft", "published", "scheduled"];
//     if (!allowedStatus.includes(status)) {
//       return NextResponse.json(
//         { error: "Status post tidak valid" },
//         { status: 400 }
//       );
//     }

//     if (status === "scheduled" && !publish_at) {
//       return NextResponse.json(
//         { error: "publish_at wajib untuk scheduled post" },
//         { status: 400 }
//       );
//     }

//     /* ========= CEK SLUG ========= */
//     const [existing] = await db.query(
//       "SELECT id FROM posts WHERE slug = ? LIMIT 1",
//       [slug]
//     );

//     if (existing.length > 0) {
//       return NextResponse.json(
//         { error: "Slug sudah digunakan" },
//         { status: 400 }
//       );
//     }

//     /* ========= INSERT ========= */
//     const [result] = await db.query(
//       `
//       INSERT INTO posts
//         (title, slug, content, featured_image, category_id, status, publish_at)
//       VALUES
//         (?, ?, ?, ?, ?, ?, ?)
//       `,
//       [
//         title,
//         slug,
//         content,
//         featured_image,
//         category_id || null,
//         status,
//         status === "scheduled" ? publish_at : null,
//       ]
//     );

//     return NextResponse.json({
//       success: true,
//       id: result.insertId,
//       message: "Post berhasil dibuat",
//     });
//   } catch (error) {
//     console.error("POST /api/posts ERROR:", error);
//     return NextResponse.json(
//       { error: "Server error", detail: error.message },
//       { status: 500 }
//     );
//   }
// }

// async function autoPublishScheduledPosts() {
//   await db.query(`
//     UPDATE posts
//     SET status = 'published', publish_at = NULL
//     WHERE status = 'scheduled'
//       AND publish_at IS NOT NULL
//       AND publish_at <= NOW()
//   `);
// }

// /* ==========================
//    GET ALL POSTS (ADMIN)
// ========================== */
// export async function GET() {
//   try {
//     await autoPublishScheduledPosts();

//     const [rows] = await db.query(`
//       SELECT 
//         p.id,
//         p.title,
//         p.slug,
//         p.content,
//         p.featured_image,
//         p.category_id,
//         p.status,
//         p.publish_at,
//         p.created_at,
//         p.updated_at,
//         c.name AS category_name,
//         GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
//       FROM posts p
//       LEFT JOIN categories c ON c.id = p.category_id
//       LEFT JOIN post_tags pt ON pt.post_id = p.id
//       LEFT JOIN tags t ON t.id = pt.tag_id
//       GROUP BY p.id
//       ORDER BY p.created_at DESC
//     `);

//     return NextResponse.json(rows || []);
//   } catch (error) {
//     console.error("GET /api/posts ERROR:", error);
//     return NextResponse.json(
//       { error: "Gagal mengambil data posts", detail: error.message },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* =====================================================
   HELPER: AUTO PUBLISH SCHEDULED POSTS
   ✨ BARU: dipindah ke atas agar reusable & rapi
===================================================== */
async function autoPublishScheduledPosts() {
  await db.query(`
    UPDATE posts
    SET status = 'published',
        publish_at = NULL
    WHERE status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
  `);
}

/* =====================================================
   CREATE POST
===================================================== */
export async function POST(req) {
  try {
    const body = await req.json();

    const {
      title,
      slug,
      content,
      featured_image,
      category_id = null, // 🔁 DIUBAH: default null
      status = "draft",
      publish_at = null,
      tagIds = [], // ✨ BARU: siap untuk relasi tags
    } = body;

    /* ========= VALIDATION ========= */
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "title, slug, dan content wajib diisi" },
        { status: 400 }
      );
    }

    if (!featured_image) {
      return NextResponse.json(
        { error: "Gambar wajib di-upload" },
        { status: 400 }
      );
    }

    const allowedStatus = ["draft", "published", "scheduled"];
    if (!allowedStatus.includes(status)) {
      return NextResponse.json(
        { error: "Status post tidak valid" },
        { status: 400 }
      );
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json(
        { error: "publish_at wajib untuk scheduled post" },
        { status: 400 }
      );
    }

    /* ========= CEK SLUG ========= */
    const [existing] = await db.query(
      "SELECT id FROM posts WHERE slug = ? LIMIT 1",
      [slug]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      );
    }

    /* ========= INSERT POST ========= */
    const [result] = await db.query(
      `
      INSERT INTO posts (
        title,
        slug,
        content,
        featured_image,
        category_id,
        status,
        publish_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title.trim(),
        slug.trim(),
        content,
        featured_image,
        category_id,
        status,
        status === "scheduled" ? publish_at : null,
      ]
    );

    const postId = result.insertId;

    /* ========= ASSIGN TAGS ========= */
    // ✨ BARU: relasi post_tags
    if (Array.isArray(tagIds) && tagIds.length > 0) {
      for (const tagId of tagIds) {
        await db.query(
          "INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)",
          [postId, tagId]
        );
      }
    }

    return NextResponse.json({
      success: true,
      id: postId,
      message: "Post berhasil dibuat",
    });
  } catch (error) {
    console.error("POST /api/posts ERROR:", error);
    return NextResponse.json(
      { error: "Server error", detail: error.message },
      { status: 500 }
    );
  }
}

/* =====================================================
   GET ALL POSTS (ADMIN)
===================================================== */
export async function GET() {
  try {
    // 🔁 DIUBAH: auto publish dipanggil di awal
    await autoPublishScheduledPosts();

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
        p.updated_at,
        c.name AS category_name,
        GROUP_CONCAT(DISTINCT t.name ORDER BY t.name ASC SEPARATOR ', ') AS tags
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/posts ERROR:", error);
    return NextResponse.json(
      {
        error: "Gagal mengambil data posts",
        detail: error.message,
      },
      { status: 500 }
    );
  }
}
