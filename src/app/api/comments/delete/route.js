import { db } from "@/src/lib/db";
export async function POST(req) {
  const { id } = await req.json();

  try {
    await db.query("DELETE FROM comments WHERE id=?", [id]);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}
