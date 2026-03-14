import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { StoryCategoryBody } from "@/src/types/api";
import type { UserIdRow } from "@/src/types/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "ID category tidak ditemukan" },
        { status: 400 }
      );
    }

    const [used] = await db.query(
      "SELECT id FROM stories WHERE story_category_id=? LIMIT 1",
      [id]
    );

    if ((used as UserIdRow[]).length > 0) {
      return NextResponse.json(
        { error: "Category masih digunakan oleh story" },
        { status: 400 }
      );
    }

    await db.query("DELETE FROM story_categories WHERE id=?", [id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE story-categories:", error);

    return NextResponse.json(
      { error: "Gagal menghapus story category" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { name, slug } = (await req.json()) as StoryCategoryBody;

    if (!id || !name || !slug) {
      return NextResponse.json(
        { error: "ID, name, dan slug wajib diisi" },
        { status: 400 }
      );
    }

    const [exist] = await db.query(
      "SELECT id FROM story_categories WHERE slug=? AND id!=?",
      [slug, id]
    );

    if ((exist as UserIdRow[]).length > 0) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      );
    }

    await db.query(
      `
      UPDATE story_categories
      SET name=?, slug=?
      WHERE id=?
      `,
      [name.trim(), slug.trim(), id]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT story-categories:", error);

    return NextResponse.json(
      { error: "Gagal memperbarui story category" },
      { status: 500 }
    );
  }
}
