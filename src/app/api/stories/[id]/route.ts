import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { UpdateStoryBody } from "@/src/types/api";
import type { StoryRecord } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function normalizeEmbed(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  if (url.includes("instagram.com")) {
    const match = url.match(/reel\/([^\/\?]+)/);
    if (match) {
      return `https://www.instagram.com/reel/${match[1]}/embed`;
    }
  }

  if (url.includes("tiktok.com/@")) {
    return url;
  }

  return url;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const [rows] = await db.query("SELECT * FROM stories WHERE id=? LIMIT 1", [id]);
    const stories = rows as StoryRecord[];

    if (stories.length === 0) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    const story = stories[0];

    return NextResponse.json({
      ...story,
      featured_media: story.featured_media
        ? JSON.parse(story.featured_media as string)
        : null,
    });
  } catch (error) {
    console.error("GET STORY ERROR:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as UpdateStoryBody;

    let { title, slug, story_category_id, type, embed_url, featured_media } = body;
    embed_url = normalizeEmbed(embed_url);

    const [result] = await db.query(
      `
      UPDATE stories SET
        title=?,
        slug=?,
        story_category_id=?,
        type=?,
        embed_url=?,
        featured_media=?
      WHERE id=?
      `,
      [
        title?.trim(),
        slug?.trim(),
        story_category_id,
        type,
        type === "embed" ? embed_url : null,
        type === "media" ? JSON.stringify(featured_media) : null,
        id,
      ]
    );

    if (!(result as { affectedRows: number }).affectedRows) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("UPDATE STORY ERROR:", error);
    return NextResponse.json({ error: "Update gagal" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const [result] = await db.query("DELETE FROM stories WHERE id=?", [id]);

    if (!(result as { affectedRows: number }).affectedRows) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE STORY ERROR:", error);
    return NextResponse.json({ error: "Gagal menghapus story" }, { status: 500 });
  }
}
