import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import { writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import type { GalleryMutationResponse } from "@/src/types/api";
import type { MediaLibraryItem } from "@/src/types/content";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const titleValue = form.get("title");
    const altValue = form.get("alt");
    const title = typeof titleValue === "string" ? titleValue : null;
    const alt = typeof altValue === "string" ? altValue : null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File tidak ditemukan" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);
    const hash = crypto.createHash("md5").update(buffer).digest("hex");

    const [exist] = await db.query("SELECT * FROM media_library WHERE hash = ?", [hash]);
    const existingRows = exist as MediaLibraryItem[];
    if (existingRows.length > 0) {
      return NextResponse.json({
        success: true,
        reused: true,
        data: existingRows[0],
      } satisfies GalleryMutationResponse);
    }

    const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const publicDir = path.join(process.cwd(), "public/media");
    const savePath = path.join(publicDir, filename);

    await writeFile(savePath, buffer);

    const url = `/media/${filename}`;

    const [insert] = await db.query(
      "INSERT INTO media_library (filename, url, hash, mime, title, alt) VALUES (?, ?, ?, ?, ?, ?)",
      [filename, url, hash, file.type, title, alt]
    );

    const [newRow] = await db.query(
      "SELECT id, filename, url, mime, title, alt, created_at FROM media_library WHERE id = ?",
      [(insert as { insertId: number }).insertId]
    );

    return NextResponse.json({
      success: true,
      reused: false,
      data: (newRow as MediaLibraryItem[])[0],
    } satisfies GalleryMutationResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    console.error("UPLOAD ERROR", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
