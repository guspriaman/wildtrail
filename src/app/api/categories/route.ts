import { db } from "@/src/lib/db";
import type { Category } from "@/src/types/content";
import type { CreateCategoryBody } from "@/src/types/api";

export async function GET() {
  try {
    const [rows] = await db.query("SELECT * FROM categories ORDER BY id DESC");
    return Response.json(rows as Category[]);
  } catch {
    return Response.json({ error: "Error mengambil kategori" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name, slug } = (await req.json()) as CreateCategoryBody;

    if (!name || !slug) {
      return Response.json(
        { error: "Name dan slug wajib diisi" },
        { status: 400 }
      );
    }

    await db.query("INSERT INTO categories (name, slug) VALUES (?, ?)", [
      name,
      slug,
    ]);

    return Response.json({ message: "Kategori berhasil ditambahkan" });
  } catch {
    return Response.json({ error: "Gagal menambah kategori" }, { status: 500 });
  }
}
