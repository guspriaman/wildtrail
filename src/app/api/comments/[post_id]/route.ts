import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CommentRecord } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ post_id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { post_id } = await context.params;

    const [rows] = await db.query(
      `SELECT * FROM comments 
       WHERE post_id = ? AND status = 'approved'
       ORDER BY created_at ASC`,
      [post_id]
    );

    return NextResponse.json(rows as CommentRecord[]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
