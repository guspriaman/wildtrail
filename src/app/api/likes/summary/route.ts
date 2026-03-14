import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { LikeSummaryRow } from "@/src/types/content";

export async function GET() {
  try {
    const [rows] = await db.query(
      `SELECT p.id, p.title, COALESCE(s.total_likes, 0) AS total_likes
       FROM posts p
       LEFT JOIN post_likes_summary s ON p.id = s.post_id
       ORDER BY total_likes DESC`
    );

    return NextResponse.json(rows as LikeSummaryRow[]);
  } catch (error) {
    console.error("Error fetch likes summary:", error);
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
