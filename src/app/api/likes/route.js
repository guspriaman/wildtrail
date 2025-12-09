// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// export async function POST(req) {
//   try {
//     const body = await req.json();
//     const { post_id } = body;

//     if (!post_id) {
//       return NextResponse.json({ error: "post_id required" }, { status: 400 });
//     }

//     const ip = req.headers.get("x-forwarded-for") || "0.0.0.0";

//     // Cegah user like 2x dari IP yang sama
//     const [exist] = await db.query(
//       `SELECT id FROM likes WHERE post_id=? AND user_ip=? LIMIT 1`,
//       [post_id, ip]
//     );

//     if (exist.length > 0) {
//       return NextResponse.json({ error: "Already liked" }, { status: 403 });
//     }

//     await db.query(
//       `INSERT INTO likes (post_id, user_ip, user_agent)
//        VALUES (?, ?, ?)`,
//       [
//         post_id,
//         ip,
//         req.headers.get("user-agent") || "",
//       ]
//     );

//     return NextResponse.json({ message: "Liked" }, { status: 201 });
//   } catch (e) {
//     return NextResponse.json({ error: e.message }, { status: 500 });
//   }
// }


import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function POST(req) {
  try {
    const { post_id, post_title } = await req.json(); // pastikan frontend mengirim post_title
    if (!post_id || !post_title) {
      return NextResponse.json({ error: "post_id dan post_title diperlukan" }, { status: 400 });
    }

    const user_ip = req.headers.get("x-forwarded-for") || "0.0.0.0";
    const user_agent = req.headers.get("user-agent") || "";

    // Cek apakah user sudah like
    const [existing] = await db.query(
      "SELECT * FROM likes WHERE post_id=? AND user_ip=? AND user_agent=?",
      [post_id, user_ip, user_agent]
    );

    if (existing.length > 0) {
      return NextResponse.json({ error: "Sudah like" }, { status: 400 });
    }

    // 1️⃣ Insert like individual
    await db.query(
      "INSERT INTO likes (post_id, user_ip, user_agent) VALUES (?, ?, ?)",
      [post_id, user_ip, user_agent]
    );

    // 2️⃣ Update atau insert ke summary
    await db.query(
      `INSERT INTO post_likes_summary (post_id, post_title, total_likes)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE total_likes = total_likes + 1`,
      [post_id, post_title]
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}




// import { NextResponse } from "next/server";
// import { db } from "@/src/lib/db";

// export async function POST(req) {
//   try {
//     const { post_id } = await req.json();
//     if (!post_id) {
//       return NextResponse.json({ error: "post_id is required" }, { status: 400 });
//     }

//     const user_ip = req.headers.get("x-forwarded-for") || "0.0.0.0";
//     const user_agent = req.headers.get("user-agent") || "";

//     // Cek apakah user sudah like
//     const [existing] = await db.query(
//       "SELECT * FROM likes WHERE post_id=? AND user_ip=? AND user_agent=?",
//       [post_id, user_ip, user_agent]
//     );

//     if (existing.length > 0) {
//       return NextResponse.json({ error: "Sudah like" }, { status: 400 });
//     }

//     await db.query(
//       "INSERT INTO likes (post_id, user_ip, user_agent) VALUES (?, ?, ?)",
//       [post_id, user_ip, user_agent]
//     );

//     return NextResponse.json({ success: true }, { status: 201 });
//   } catch (err) {
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }
