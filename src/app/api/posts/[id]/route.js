// import { getDb } from "@/lib/db";

// // GET /api/posts/:id → detail post
// export async function GET(_, { params }) {
//   try {
//     const db = getDb();
//     const [rows] = await db.query(
//       `SELECT * FROM posts WHERE id = ?`,
//       [params.id]
//     );

//     if (rows.length === 0) {
//       return Response.json({ error: "Post tidak ditemukan" }, { status: 404 });
//     }

//     return Response.json(rows[0]);
//   } catch (err) {
//     return Response.json({ error: err.message }, { status: 500 });
//   }
// }

// // PUT /api/posts/:id → update post
// export async function PUT(req, { params }) {
//   try {
//     const db = getDb();
//     const body = await req.json();

//     const { title, slug, content, featured_image, category_id } = body;

//     const sql = `
//       UPDATE posts
//       SET title = ?, slug = ?, content = ?, featured_image = ?, category_id = ?
//       WHERE id = ?
//     `;

//     await db.query(sql, [
//       title,
//       slug,
//       content,
//       featured_image || null,
//       category_id || null,
//       params.id
//     ]);

//     return Response.json({ success: true });
//   } catch (err) {
//     return Response.json({ error: err.message }, { status: 500 });
//   }
// }

// // DELETE /api/posts/:id → hapus post
// export async function DELETE(_, { params }) {
//   try {
//     const db = getDb();
//     await db.query(`DELETE FROM posts WHERE id = ?`, [params.id]);

//     return Response.json({ success: true });
//   } catch (err) {
//     return Response.json({ error: err.message }, { status: 500 });
//   }
// }




import { db } from "@/src/lib/db";
import { NextResponse } from "next/server";


// ===============================
// GET detail post
// ===============================
export async function GET(req, context) {
  const { id } = await context.params; // ⬅ WAJIB await

  try {
    const [rows] = await db.query(
      `
      SELECT 
        p.*, 
        c.name AS category_name,
        GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      WHERE p.id = ?
      GROUP BY p.id
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Post tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengambil detail post", details: error.message },
      { status: 500 }
    );
  }
}

// ===============================
// PUT Update post
// ===============================
export async function PUT(req, context) {
  const { id } = await context.params; // ⬅ WAJIB await
  const { title, slug, content, featured_image, category_id } =
    await req.json();

  try {
    await db.query(
      `UPDATE posts 
       SET title=?, slug=?, content=?, featured_image=?, category_id=? 
       WHERE id=?`,
      [title, slug, content, featured_image ?? null, category_id ?? null, id]
    );

    return NextResponse.json({ message: "Post berhasil diupdate" });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengupdate post", details: error.message },
      { status: 500 }
    );
  }
}

// ===============================
// DELETE post
// ===============================
export async function DELETE(req, context) {
  const { id } = await context.params; // ⬅ WAJIB await

  try {
    await db.query(`DELETE FROM posts WHERE id=?`, [id]);

    return NextResponse.json({ message: "Post berhasil dihapus" });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal menghapus post", details: error.message },
      { status: 500 }
    );
  }
}



// import { db } from "@/src/lib/db";
// import { NextResponse } from "next/server";

// // ===============================
// // CLEAN HTML (sanitizer ringan)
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
// // GET detail post
// // ===============================
// export async function GET(req, context) {
//   const { id } = context.params; // ⬅ TIDAK PERLU await

//   try {
//     const [rows] = await db.query(
//       `
//       SELECT 
//         p.*, 
//         c.name AS category_name,
//         GROUP_CONCAT(t.name SEPARATOR ', ') AS tags
//       FROM posts p
//       LEFT JOIN categories c ON c.id = p.category_id
//       LEFT JOIN post_tags pt ON pt.post_id = p.id
//       LEFT JOIN tags t ON t.id = pt.tag_id
//       WHERE p.id = ?
//       GROUP BY p.id
//       LIMIT 1
//       `,
//       [id]
//     );

//     if (rows.length === 0) {
//       return NextResponse.json(
//         { error: "Post tidak ditemukan" },
//         { status: 404 }
//       );
//     }

//     const fixed = {
//       ...rows[0],
//       content: cleanHTML(rows[0].content || ""),
//       tags: rows[0].tags || "",
//     };

//     return NextResponse.json(fixed);
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Gagal mengambil detail post", details: error.message },
//       { status: 500 }
//     );
//   }
// }

// // ===============================
// // PUT Update post
// // ===============================
// export async function PUT(req, context) {
//   const { id } = context.params;

//   const { title, slug, content, featured_image, category_id } =
//     await req.json();

//   try {
//     await db.query(
//       `UPDATE posts 
//        SET title=?, slug=?, content=?, featured_image=?, category_id=? 
//        WHERE id=?`,
//       [
//         title,
//         slug,
//         cleanHTML(content || ""),
//         featured_image ?? null,
//         category_id ?? null,
//         id,
//       ]
//     );

//     return NextResponse.json({ message: "Post berhasil diupdate" });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Gagal mengupdate post", details: error.message },
//       { status: 500 }
//     );
//   }
// }

// // ===============================
// // DELETE post
// // ===============================
// export async function DELETE(req, context) {
//   const { id } = context.params;

//   try {
//     await db.query(`DELETE FROM posts WHERE id=?`, [id]);

//     return NextResponse.json({ message: "Post berhasil dihapus" });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Gagal menghapus post", details: error.message },
//       { status: 500 }
//     );
//   }
// }
