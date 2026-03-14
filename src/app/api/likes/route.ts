import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { LikeBody } from "@/src/types/api";
import type { UserIdRow } from "@/src/types/user";

export async function POST(req: Request) {
  try {
    const { post_id, post_title } = (await req.json()) as LikeBody;
    if (!post_id || !post_title) {
      return NextResponse.json(
        { error: "post_id dan post_title diperlukan" },
        { status: 400 }
      );
    }

    const user_ip = req.headers.get("x-forwarded-for") || "0.0.0.0";
    const user_agent = req.headers.get("user-agent") || "";

    const [existing] = await db.query(
      "SELECT id FROM likes WHERE post_id=? AND user_ip=? AND user_agent=?",
      [post_id, user_ip, user_agent]
    );

    if ((existing as UserIdRow[]).length > 0) {
      return NextResponse.json({ error: "Sudah like" }, { status: 400 });
    }

    await db.query(
      "INSERT INTO likes (post_id, user_ip, user_agent) VALUES (?, ?, ?)",
      [post_id, user_ip, user_agent]
    );

    await db.query(
      `INSERT INTO post_likes_summary (post_id, post_title, total_likes)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE total_likes = total_likes + 1`,
      [post_id, post_title]
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
