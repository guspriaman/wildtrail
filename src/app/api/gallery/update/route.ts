import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { GalleryMutationResponse, GalleryUpdateBody } from "@/src/types/api";
import type { MediaLibraryItem } from "@/src/types/content";

export async function POST(req: Request) {
  try {
    const { id, title, alt, url } = (await req.json()) as GalleryUpdateBody;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "id required" },
        { status: 400 }
      );
    }

    await db.query(
      "UPDATE media_library SET title = ?, alt = ?, url = ? WHERE id = ?",
      [title || null, alt || null, url || null, id]
    );

    const [rows] = await db.query(
      "SELECT id, filename, url, mime, title, alt, created_at FROM media_library WHERE id = ?",
      [id]
    );

    return NextResponse.json({
      success: true,
      data: (rows as MediaLibraryItem[])[0],
    } satisfies GalleryMutationResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    console.error("UPDATE ERROR", error);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
