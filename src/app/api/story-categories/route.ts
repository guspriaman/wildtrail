import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { StoryCategoryBody } from "@/src/types/api";
import type { StoryCategory } from "@/src/types/content";
import type { UserIdRow } from "@/src/types/user";

export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM story_categories
      ORDER BY id DESC
    `);

    return NextResponse.json(rows as StoryCategory[]);
  } catch (error) {
    console.error("GET story-categories:", error);

    return NextResponse.json(
      { error: "Error mengambil story categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { name, slug } = (await req.json()) as StoryCategoryBody;

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Name dan slug wajib diisi" },
        { status: 400 }
      );
    }

    const [exist] = await db.query(
      "SELECT id FROM story_categories WHERE slug=? LIMIT 1",
      [slug]
    );

    if ((exist as UserIdRow[]).length > 0) {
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
