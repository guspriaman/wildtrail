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
      `SELECT * FROM posts WHERE id = ? LIMIT 1`,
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
