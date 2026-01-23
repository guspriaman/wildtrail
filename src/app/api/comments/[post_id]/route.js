import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET(req, { params }) {
  try {
    const { post_id } = await params;

    const [rows] = await db.query(
      `SELECT * FROM comments 
       WHERE post_id = ? AND status = 'approved'
       ORDER BY created_at ASC`,
      [post_id]
    );

    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json(
      { error: e.message },
      { status: 500 }
    );
  }
}
