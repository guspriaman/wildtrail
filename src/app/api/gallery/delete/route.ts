import { db } from "@/src/lib/db";
import path from "path";
import fs from "fs";
import type { GalleryDeleteBody } from "@/src/types/api";

export async function POST(req: Request) {
  try {
    const { id } = (await req.json()) as GalleryDeleteBody;

    const [rows] = await db.query("SELECT * FROM media_library WHERE id = ?", [id]);
    const item = (rows as Array<{ filename: string }>)[0];

    if (!item) {
      return Response.json({ error: "Media tidak ditemukan" }, { status: 404 });
    }

    const filePath = path.join(process.cwd(), "public/media", item.filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await db.query("DELETE FROM media_library WHERE id = ?", [id]);

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE ERROR:", error);
    return Response.json({ error: "Gagal menghapus" }, { status: 500 });
  }
}
