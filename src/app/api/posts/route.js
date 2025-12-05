// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// // ==========================
// // CREATE POST
// // ==========================
// export async function POST(req) {
//   try {
//     console.log("POST /api/posts dipanggil");

//     const body = await req.json();
//     console.log("BODY:", body);

//     const { title, slug, content, featured_image, category_id } = body;

//     // VALIDASI
//     if (!title || !slug || !content) {
//       return NextResponse.json(
//         { error: "title, slug, content wajib diisi" },
//         { status: 400 }
//       );
//     }

//     if (!featured_image) {
//       return NextResponse.json(
//         { error: "Gambar wajib di-upload" },
//         { status: 400 }
//       );
//     }

//     // ❗ FIX: gunakan db langsung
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

//     // INSERT DATA
//     await db.query(
//       `INSERT INTO posts (title, slug, content, featured_image, category_id)
//        VALUES (?, ?, ?, ?, ?)`,
//       [title, slug, content, featured_image, category_id || null]
//     );

//     return NextResponse.json({ message: "Post berhasil dibuat" });

//   } catch (error) {
//     console.error("API ERROR:", error);
//     return NextResponse.json(
//       { error: "Server error", detail: error.message },
//       { status: 500 }
//     );
//   }
// }

// // ==========================
// // GET ALL POSTS
// // ==========================
// export async function GET() {
//   try {
//     const [rows] = await db.query(`
//       SELECT p.*, c.name AS category_name
//       FROM posts p
//       LEFT JOIN categories c ON c.id = p.category_id
//       ORDER BY p.id DESC
//     `);

//     return NextResponse.json(rows || []);
//   } catch (error) {
//     console.error("GET POSTS ERROR:", error);

//     return NextResponse.json(
//       { error: "Gagal mengambil data posts", detail: error.message },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

// ==========================
// CREATE POST
// ==========================
export async function POST(req) {
  try {
    console.log("POST /api/posts dipanggil");

    const body = await req.json();
    console.log("BODY:", body);

    const { title, slug, content, featured_image, category_id } = body;

    // VALIDASI
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "title, slug, content wajib diisi" },
        { status: 400 }
      );
    }

    if (!featured_image) {
      return NextResponse.json(
        { error: "Gambar wajib di-upload" },
        { status: 400 }
      );
    }

    // CEK SLUG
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

    // INSERT DATA & TANGKAP insertId
    const [result] = await db.query(
      `INSERT INTO posts (title, slug, content, featured_image, category_id)
       VALUES (?, ?, ?, ?, ?)`,
      [title, slug, content, featured_image, category_id || null]
    );

    return NextResponse.json({
      success: true,
      id: result.insertId, // ⬅️ WAJIB!
      message: "Post berhasil dibuat",
    });
  } catch (error) {
    console.error("API ERROR:", error);
    return NextResponse.json(
      { error: "Server error", detail: error.message },
      { status: 500 }
    );
  }
}

// ==========================
// GET ALL POSTS
// ==========================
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
        c.name AS category_name,
        GROUP_CONCAT(t.name SEPARATOR ', ') AS tags,
        p.created_at,
        p.updated_at
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);

    return NextResponse.json(rows || []);
  } catch (error) {
    console.error("GET POSTS ERROR:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data posts", detail: error.message },
      { status: 500 }
    );
  }
}




// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// // ===============================
// // CLEAN HTML GLOBAL
// // ===============================
// function cleanHTML(html = "") {
//   if (!html) return "";
//   return html
//     .replace(/<meta[^>]*>/gi, "")
//     .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
//     .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
//     .replace(/<!--[\s\S]*?-->/g, "")
//     .replace(/<\/?(html|head|body)[^>]*>/gi, "")
//     .trim();
// }

// // ===============================
// // CREATE POST
// // ===============================
// export async function POST(req) {
//   try {
//     const body = await req.json();

//     const { title, slug, content, featured_image, category_id } = body;

//     if (!title || !slug || !content) {
//       return NextResponse.json(
//         { error: "title, slug, content wajib diisi" },
//         { status: 400 }
//       );
//     }

//     if (!featured_image) {
//       return NextResponse.json(
//         { error: "Gambar wajib di-upload" },
//         { status: 400 }
//       );
//     }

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

//     const [result] = await db.query(
//       `INSERT INTO posts (title, slug, content, featured_image, category_id)
//        VALUES (?, ?, ?, ?, ?)`,
//       [
//         title,
//         slug,
//         cleanHTML(content),
//         featured_image,
//         category_id || null,
//       ]
//     );

//     return NextResponse.json({
//       success: true,
//       id: result.insertId,
//       message: "Post berhasil dibuat",
//     });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Server error", detail: error.message },
//       { status: 500 }
//     );
//   }
// }

// // ===============================
// // GET ALL POSTS
// // ===============================
// export async function GET() {
//   try {
//     const [rows] = await db.query(`
//       SELECT 
//         p.id,
//         p.title,
//         p.slug,
//         p.content,
//         p.featured_image,
//         p.category_id,
//         c.name AS category_name,
//         GROUP_CONCAT(t.name SEPARATOR ', ') AS tags,
//         p.created_at,
//         p.updated_at
//       FROM posts p
//       LEFT JOIN categories c ON c.id = p.category_id
//       LEFT JOIN post_tags pt ON pt.post_id = p.id
//       LEFT JOIN tags t ON t.id = pt.tag_id
//       GROUP BY p.id
//       ORDER BY p.id DESC
//     `);

//     const cleaned = rows.map((row) => ({
//       ...row,
//       content: cleanHTML(row.content || ""),
//       tags: row.tags || "",
//     }));

//     return NextResponse.json(cleaned);
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Gagal mengambil data posts", detail: error.message },
//       { status: 500 }
//     );
//   }
// }
