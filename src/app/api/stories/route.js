import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* =====================================================
   EMBED NORMALIZER
===================================================== */

function normalizeEmbed(url) {
  if (!url) return null;

  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }

  // INSTAGRAM REEL
  if (url.includes("instagram.com")) {
    const m = url.match(/reel\/([^\/\?]+)/);
    if (m) return `https://www.instagram.com/reel/${m[1]}/embed`;
  }

  // TIKTOK
  if (url.includes("tiktok")) return url;

  return url;
}

/* =====================================================
   AUTO PUBLISH SCHEDULED
===================================================== */

async function autoPublishScheduledStories() {
  await db.query(`
    UPDATE stories
    SET status='published', publish_at=NULL
    WHERE status='scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
  `);
}

/* =====================================================
   CREATE STORY
===================================================== */

export async function POST(req) {
  try {
    const body = await req.json();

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

    /* ========= VALIDATION ========= */

    if (!title || !slug || !story_category_id) {
      return NextResponse.json(
        { error: "title, slug, dan story_category_id wajib diisi" },
        { status: 400 }
      );
    }

    if (!["media", "embed"].includes(type)) {
      return NextResponse.json({ error: "type story tidak valid" }, { status: 400 });
    }

    if (type === "media" && !featured_media) {
      return NextResponse.json({ error: "Media wajib diisi" }, { status: 400 });
    }

    if (type === "embed" && !embed_url) {
      return NextResponse.json({ error: "Embed URL wajib" }, { status: 400 });
    }

    const allowedStatus = ["draft", "published", "scheduled"];
    if (!allowedStatus.includes(status)) {
      return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json({ error: "publish_at wajib" }, { status: 400 });
    }

    embed_url = normalizeEmbed(embed_url);

    /* ========= CEK SLUG ========= */

    const [existing] = await db.query(
      "SELECT id FROM stories WHERE slug=? LIMIT 1",
      [slug]
    );

    if (existing.length) {
      return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 400 });
    }

    /* ========= INSERT ========= */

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
      id: result.insertId,
    });
  } catch (error) {
    console.error("POST STORIES:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* =====================================================
   GET ALL (ADMIN)
===================================================== */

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
      rows.map(r => ({
        ...r,
        featured_media: r.featured_media
          ? JSON.parse(r.featured_media)
          : null,
      }))
    );
  } catch (error) {
    console.error("GET STORIES:", error);
    return NextResponse.json({ error: "Gagal ambil stories" }, { status: 500 });
  }
}
