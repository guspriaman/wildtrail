import { db } from "@/src/lib/db";

export async function DELETE(req, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json({ error: "ID kategori tidak ditemukan" }, { status: 400 });
    }

    await db.query("DELETE FROM categories WHERE id = ?", [id]);

    return Response.json({ message: "Kategori berhasil dihapus" });
  } catch (error) {
    return Response.json({ error: "Gagal menghapus kategori" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const { name, slug } = await req.json();

    if (!id || !name || !slug) {
      return Response.json({ error: "ID, name, dan slug wajib diisi" }, { status: 400 });
    }

    await db.query("UPDATE categories SET name = ?, slug = ? WHERE id = ?", [name, slug, id]);

    return Response.json({ message: "Kategori berhasil diperbarui" });
  } catch (error) {
    return Response.json({ error: "Gagal memperbarui kategori" }, { status: 500 });
  }
}
