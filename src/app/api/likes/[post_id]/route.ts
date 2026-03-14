import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CountRow } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ post_id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { post_id } = await context.params;

    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM likes WHERE post_id = ?",
      [post_id]
    );

    return NextResponse.json(
      { total: (rows as CountRow[])[0]?.total ?? 0 },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
