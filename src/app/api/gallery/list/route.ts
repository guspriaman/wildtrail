import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { GalleryListResponse } from "@/src/types/api";
import type { CountRow, MediaLibraryItem } from "@/src/types/content";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const perPage = parseInt(url.searchParams.get("perPage") || "24", 10);
    const q = url.searchParams.get("q") || "";
    const type = url.searchParams.get("type") || "";
    const offset = (page - 1) * perPage;

    let where = "WHERE 1=1";
    const params: Array<string | number> = [];

    if (q) {
      where += " AND (filename LIKE ? OR title LIKE ? OR alt LIKE ?)";
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    if (type === "image") {
      where += " AND mime LIKE 'image/%'";
    } else if (type === "video") {
      where += " AND mime LIKE 'video/%'";
    }

    const [countRows] = await db.query(
      `SELECT COUNT(*) as total FROM media_library ${where}`,
      params
    );
    const total = (countRows as CountRow[])[0]?.total ?? 0;

    const [rows] = await db.query(
      `SELECT id, filename, url, mime, title, alt, created_at FROM media_library ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, perPage, offset]
    );

    return NextResponse.json({
      success: true,
      data: rows as MediaLibraryItem[],
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    } satisfies GalleryListResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    console.error("LIST ERROR", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
