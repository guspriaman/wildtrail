import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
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
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const [rows] = await db.query(`
        SELECT *
        FROM comments
        ORDER BY created_at DESC
      `);

    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
