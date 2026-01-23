import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET(req, { params }) {
  try {
    const { post_id } = await params;

    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM likes WHERE post_id = ?",
      [post_id]
    );

    return NextResponse.json(
      { total: rows[0]?.total ?? 0 },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
