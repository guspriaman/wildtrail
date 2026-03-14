import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CommentActionBody, CommentBody } from "@/src/types/api";
import type { CommentRecord } from "@/src/types/content";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CommentBody;
    const { post_id, parent_id, user_name, user_email, comment } = body;

    if (!post_id || !user_name || !user_email || !comment) {
      return NextResponse.json({ error: "Missing field" }, { status: 400 });
    }

    await db.query(
      `INSERT INTO comments (post_id, parent_id, user_name, user_email, comment, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        post_id,
        parent_id || null,
        user_name,
        user_email,
        comment,
        req.headers.get("x-forwarded-for") || "0.0.0.0",
        req.headers.get("user-agent") || "",
      ]
    );

    return NextResponse.json({ message: "Comment added" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const [rows] = await db.query(`
        SELECT *
        FROM comments
        ORDER BY created_at DESC
      `);

    return NextResponse.json(rows as CommentRecord[], { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
