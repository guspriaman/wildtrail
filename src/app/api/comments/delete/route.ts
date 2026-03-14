import { db } from "@/src/lib/db";
import type { CommentActionBody } from "@/src/types/api";

export async function POST(req: Request) {
  const { id } = (await req.json()) as CommentActionBody;

  try {
    await db.query("DELETE FROM comments WHERE id=?", [id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
    });
  }
}
