import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CommentActionBody } from "@/src/types/api";

export async function POST(req: Request) {
  try {
    const { id } = (await req.json()) as CommentActionBody;

    if (!id) {
      return NextResponse.json(
        { error: "Missing comment ID" },
        { status: 400 }
      );
    }

    await db.query("UPDATE comments SET status='approved' WHERE id=?", [id]);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
