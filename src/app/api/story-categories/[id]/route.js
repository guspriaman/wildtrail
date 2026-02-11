import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* =========================
   DELETE STORY CATEGORY
========================= */
export async function DELETE(req, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { error: "ID category tidak ditemukan" },
        { status: 400 }
      );
    }

    /* CEK APAKAH MASIH DIPAKAI STORY */
    const [used] = await db.query(
      "SELECT id FROM stories WHERE story_category_id=? LIMIT 1",
      [id]
    );

    if (used.length) {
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

/* =========================
   UPDATE STORY CATEGORY
========================= */
export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const { name, slug } = await req.json();

    if (!id || !name || !slug) {
      return NextResponse.json(
        { error: "ID, name, dan slug wajib diisi" },
        { status: 400 }
      );
    }

    /* CEK SLUG DUPLIKAT */
    const [exist] = await db.query(
      "SELECT id FROM story_categories WHERE slug=? AND id!=?",
      [slug, id]
    );

    if (exist.length) {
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
