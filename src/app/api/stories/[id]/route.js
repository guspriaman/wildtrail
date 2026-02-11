import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* =====================================================
   EMBED NORMALIZER
===================================================== */

function normalizeEmbed(url) {
  if (!url) return null;

  // YOUTUBE (normal + shorts)
  if (url.includes("youtu")) {
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  // INSTAGRAM REEL
  if (url.includes("instagram.com")) {
    const m = url.match(/reel\/([^\/\?]+)/);
    if (m) return `https://www.instagram.com/reel/${m[1]}/embed`;
  }

  // TIKTOK (ONLY FULL URL)
  if (url.includes("tiktok.com/@")) {
    return url;
  }

  return url;
}

/* =====================================================
   GET SINGLE STORY
===================================================== */

export async function GET(req, { params }) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM stories WHERE id=? LIMIT 1",
      [params.id]
    );

    if (!rows.length) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      ...rows[0],
      featured_media: rows[0].featured_media
        ? JSON.parse(rows[0].featured_media)
        : null,
    });
  } catch (e) {
    console.error("GET STORY ERROR:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* =====================================================
   UPDATE STORY
===================================================== */

export async function PUT(req, { params }) {
  try {
    const body = await req.json();

    let {
      title,
      slug,
      story_category_id,
      type,
      embed_url,
      featured_media,
    } = body;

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
        params.id,
      ]
    );

    if (!result.affectedRows) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("UPDATE STORY ERROR:", e);
    return NextResponse.json({ error: "Update gagal" }, { status: 500 });
  }
}

/* =====================================================
   DELETE STORY
===================================================== */

export async function DELETE(req, { params }) {
  try {
    if (!params?.id) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const [result] = await db.query(
      "DELETE FROM stories WHERE id=?",
      [params.id]
    );

    if (!result.affectedRows) {
      return NextResponse.json({ error: "Story tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE STORY ERROR:", e);
    return NextResponse.json(
      { error: "Gagal menghapus story" },
      { status: 500 }
    );
  }
}
