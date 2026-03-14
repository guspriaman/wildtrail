import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CreateStoryBody } from "@/src/types/api";
import type { PostStatus, StoryRecord, StoryType } from "@/src/types/content";
import type { UserIdRow } from "@/src/types/user";

function normalizeEmbed(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  if (url.includes("instagram.com")) {
    const match = url.match(/reel\/([^\/\?]+)/);
    if (match) {
      return `https://www.instagram.com/reel/${match[1]}/embed`;
    }
  }

  if (url.includes("tiktok")) {
    return url;
  }

  return url;
}

async function autoPublishScheduledStories() {
  await db.query(`
    UPDATE stories
    SET status='published', publish_at=NULL
    WHERE status='scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
  `);
}

const ALLOWED_STORY_TYPES: StoryType[] = ["media", "embed"];
const ALLOWED_STORY_STATUS: PostStatus[] = ["draft", "published", "scheduled"];

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateStoryBody;

    let {
      title,
      slug,
      story_category_id,
      type = "media",
      embed_url = null,
      featured_media = null,
      status = "draft",
      publish_at = null,
    } = body;

    if (!title || !slug || !story_category_id) {
      return NextResponse.json(
        { error: "title, slug, dan story_category_id wajib diisi" },
        { status: 400 }
      );
    }

    if (!ALLOWED_STORY_TYPES.includes(type)) {
      return NextResponse.json({ error: "type story tidak valid" }, { status: 400 });
    }

    if (type === "media" && !featured_media) {
      return NextResponse.json({ error: "Media wajib diisi" }, { status: 400 });
    }

    if (type === "embed" && !embed_url) {
      return NextResponse.json({ error: "Embed URL wajib" }, { status: 400 });
    }

    if (!ALLOWED_STORY_STATUS.includes(status)) {
      return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json({ error: "publish_at wajib" }, { status: 400 });
    }

    embed_url = normalizeEmbed(embed_url);

    const [existing] = await db.query(
      "SELECT id FROM stories WHERE slug=? LIMIT 1",
      [slug]
    );

    if ((existing as UserIdRow[]).length > 0) {
      return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 400 });
    }

    const [result] = await db.query(
      `
      INSERT INTO stories (
        title, slug, story_category_id, type,
        embed_url, featured_media, status, publish_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title.trim(),
        slug.trim(),
        story_category_id,
        type,
        type === "embed" ? embed_url : null,
        type === "media" ? JSON.stringify(featured_media) : null,
        status,
        status === "scheduled" ? publish_at : null,
      ]
    );

    return NextResponse.json({
      success: true,
      id: (result as { insertId: number }).insertId,
    });
  } catch (error) {
    console.error("POST STORIES:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await autoPublishScheduledStories();

    const [rows] = await db.query(`
      SELECT
        s.*,
        sc.name AS story_category_name
      FROM stories s
      LEFT JOIN story_categories sc
        ON sc.id = s.story_category_id
      ORDER BY s.created_at DESC
    `);

    return NextResponse.json(
      (rows as StoryRecord[]).map((row) => ({
        ...row,
        featured_media: row.featured_media
          ? JSON.parse(row.featured_media as string)
          : null,
      }))
    );
  } catch (error) {
    console.error("GET STORIES:", error);
    return NextResponse.json({ error: "Gagal ambil stories" }, { status: 500 });
  }
}
