import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { HomepageBody } from "@/src/types/api";
import type { HomepageRecord, PostStatus } from "@/src/types/content";

const ALLOWED_HOMEPAGE_STATUS: PostStatus[] = ["draft", "published", "scheduled"];

async function autoPublishScheduledHomepages() {
  await db.query(`
    UPDATE homepages
    SET status = 'published', publish_at = NULL
    WHERE status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
  `);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as HomepageBody;

    const {
      title,
      title_link,
      description,
      featured_image,
      background_image,
      status = "draft",
      publish_at = null,
    } = body;

    if (!title || !title_link || !description) {
      return NextResponse.json(
        { error: "title, title_link, dan description wajib diisi" },
        { status: 400 }
      );
    }

    if (!ALLOWED_HOMEPAGE_STATUS.includes(status)) {
      return NextResponse.json(
        { error: "Status homepage tidak valid" },
        { status: 400 }
      );
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json(
        { error: "publish_at wajib untuk scheduled homepage" },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `
      INSERT INTO homepages
        (
          title,
          title_link,
          description,
          featured_image,
          background_image,
          status,
          publish_at
        )
      VALUES
        (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        title_link,
        description,
        featured_image || null,
        background_image || null,
        status,
        status === "scheduled" ? publish_at : null,
      ]
    );

    return NextResponse.json({
      success: true,
      id: (result as { insertId: number }).insertId,
      message: "Homepage berhasil dibuat",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("POST /api/homepages ERROR:", error);
    return NextResponse.json({ error: "Server error", detail }, { status: 500 });
  }
}

export async function GET() {
  try {
    await autoPublishScheduledHomepages();

    const [rows] = await db.query(`
      SELECT
        id,
        title,
        title_link,
        description,
        featured_image,
        background_image,
        status,
        publish_at,
        created_at,
        updated_at
      FROM homepages
      ORDER BY created_at DESC
    `);

    return NextResponse.json((rows as HomepageRecord[]) || []);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/homepages ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data homepages", detail },
      { status: 500 }
    );
  }
}
