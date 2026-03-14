import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { HomepageBody } from "@/src/types/api";
import type { HomepageRecord, PostStatus } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const ALLOWED_HOMEPAGE_STATUS: PostStatus[] = ["draft", "published", "scheduled"];

async function autoPublishScheduledHomepage(id: string) {
  await db.query(
    `
    UPDATE homepages
    SET status = 'published', publish_at = NULL
    WHERE id = ?
      AND status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    `,
    [id]
  );
}

export async function GET(_req: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await autoPublishScheduledHomepage(id);

    const [rows] = await db.query(
      `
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
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    const homepages = rows as HomepageRecord[];
    if (homepages.length === 0) {
      return NextResponse.json(
        { error: "Homepage tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(homepages[0]);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail homepage", detail },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, context: RouteContext) {
  const { id } = await context.params;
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

  try {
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

    await db.query(
      `
      UPDATE homepages
      SET
        title = ?,
        title_link = ?,
        description = ?,
        featured_image = ?,
        background_image = ?,
        status = ?,
        publish_at = ?
      WHERE id = ?
      `,
      [
        title,
        title_link,
        description,
        featured_image || null,
        background_image || null,
        status,
        status === "scheduled" ? publish_at : null,
        id,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Homepage berhasil diperbarui",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("PUT /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengupdate homepage", detail },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await db.query(`DELETE FROM homepages WHERE id = ?`, [id]);

    return NextResponse.json({
      success: true,
      message: "Homepage berhasil dihapus",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("DELETE /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal menghapus homepage", detail },
      { status: 500 }
    );
  }
}
