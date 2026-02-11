import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* =========================
   GET ALL STORY CATEGORIES
========================= */
export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM story_categories
      ORDER BY id DESC
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET story-categories:", error);

    return NextResponse.json(
      { error: "Error mengambil story categories" },
      { status: 500 }
    );
  }
}

/* =========================
   CREATE STORY CATEGORY
========================= */
export async function POST(req) {
  try {
    const { name, slug } = await req.json();

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Name dan slug wajib diisi" },
        { status: 400 }
      );
    }

    /* CEK SLUG */
    const [exist] = await db.query(
      "SELECT id FROM story_categories WHERE slug=? LIMIT 1",
      [slug]
    );

    if (exist.length) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      );
    }

    await db.query(
      `
      INSERT INTO story_categories (name, slug)
      VALUES (?, ?)
      `,
      [name.trim(), slug.trim()]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST story-categories:", error);

    return NextResponse.json(
      { error: "Gagal menambah story category" },
      { status: 500 }
    );
  }
}
