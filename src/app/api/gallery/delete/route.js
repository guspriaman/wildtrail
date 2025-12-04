import { db } from "@/src/lib/db";
import path from "path";
import fs from "fs";

export async function POST(req) {
  try {
    const { id } = await req.json();

    const [[item]] = await db.query(
      "SELECT * FROM media_library WHERE id = ?",
      [id]
    );

    if (!item) {
      return Response.json({ error: "Media tidak ditemukan" }, { status: 404 });
    }

    const filePath = path.join(process.cwd(), "public/media", item.filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await db.query("DELETE FROM media_library WHERE id = ?", [id]);

    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE ERROR:", err);
    return Response.json({ error: "Gagal menghapus" }, { status: 500 });
  }
}
