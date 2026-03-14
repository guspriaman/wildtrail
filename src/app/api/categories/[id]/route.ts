import { db } from "@/src/lib/db";
import type { CreateCategoryBody } from "@/src/types/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!id) {
      return Response.json(
        { error: "ID kategori tidak ditemukan" },
        { status: 400 }
      );
    }

    await db.query("DELETE FROM categories WHERE id = ?", [id]);

    return Response.json({ message: "Kategori berhasil dihapus" });
  } catch {
    return Response.json({ error: "Gagal menghapus kategori" }, { status: 500 });
  }
}

export async function PUT(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { name, slug } = (await req.json()) as CreateCategoryBody;

    if (!id || !name || !slug) {
      return Response.json(
        { error: "ID, name, dan slug wajib diisi" },
        { status: 400 }
      );
    }

    await db.query("UPDATE categories SET name = ?, slug = ? WHERE id = ?", [
      name,
      slug,
      id,
    ]);

    return Response.json({ message: "Kategori berhasil diperbarui" });
  } catch {
    return Response.json({ error: "Gagal memperbarui kategori" }, { status: 500 });
  }
}
