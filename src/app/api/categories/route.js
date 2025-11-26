import { db } from "@/src/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query("SELECT * FROM categories ORDER BY id DESC");
    return Response.json(rows);
  } catch (error) {
    return Response.json({ error: "Error mengambil kategori" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name, slug } = await req.json();

    if (!name || !slug) {
      return Response.json({ error: "Name dan slug wajib diisi" }, { status: 400 });
    }

    await db.query(
      "INSERT INTO categories (name, slug) VALUES (?, ?)",
      [name, slug]
    );

    return Response.json({ message: "Kategori berhasil ditambahkan" });
  } catch (error) {
    return Response.json({ error: "Gagal menambah kategori" }, { status: 500 });
  }
}
