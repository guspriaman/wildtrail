import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function POST(req) {
  try {
    const { id, title, alt } = await req.json();
    if (!id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 });

    await db.query("UPDATE media_library SET title = ?, alt = ? WHERE id = ?", [title || null, alt || null, id]);

    const [[row]] = await db.query("SELECT id, filename, url, mime, title, alt, created_at FROM media_library WHERE id = ?", [id]);

    return NextResponse.json({ success: true, data: row });
  } catch (err) {
    console.error("UPDATE ERROR", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
