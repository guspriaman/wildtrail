// import { db } from "@/src/lib/db";

// export async function GET() {
//   const [rows] = await db.query(
//     "SELECT id, filename, url, mime, created_at FROM media_library ORDER BY id DESC"
//   );
//   return Response.json(rows);
// }

import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const perPage = parseInt(url.searchParams.get("perPage") || "24");
    const q = url.searchParams.get("q") || ""; // search filename / title / alt
    const type = url.searchParams.get("type") || ""; // image / video / empty
    const offset = (page - 1) * perPage;

    let where = "WHERE 1=1";
    const params = [];

    if (q) {
      where += " AND (filename LIKE ? OR title LIKE ? OR alt LIKE ?)";
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    if (type) {
      if (type === "image") {
        where += " AND mime LIKE 'image/%'";
      } else if (type === "video") {
        where += " AND mime LIKE 'video/%'";
      }
    }

    // total count
    const [countRows] = await db.query(
      `SELECT COUNT(*) as total FROM media_library ${where}`,
      params
    );
    const total = countRows[0].total;

    // list rows
    const [rows] = await db.query(
      `SELECT id, filename, url, mime, title, alt, created_at FROM media_library ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, perPage, offset]
    );

    return NextResponse.json({
      success: true,
      data: rows,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (err) {
    console.error("LIST ERROR", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
