import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET() {
  try {
    // Ambil semua post dengan total likes
    const [rows] = await db.query(
      `SELECT p.id, p.title, COALESCE(s.total_likes, 0) AS total_likes
       FROM posts p
       LEFT JOIN post_likes_summary s ON p.id = s.post_id
       ORDER BY total_likes DESC`
    );

    return NextResponse.json(rows);
  } catch (err) {
    console.error("❌ Error fetch likes summary:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
