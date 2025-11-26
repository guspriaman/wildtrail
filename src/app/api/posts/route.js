import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

// ==========================
// CREATE POST
// ==========================
export async function POST(req) {
  try {
    console.log("POST /api/posts dipanggil");

    const body = await req.json();
    console.log("BODY:", body);

    const { title, slug, content, featured_image, category_id } = body;

    // VALIDASI
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "title, slug, content wajib diisi" },
        { status: 400 }
      );
    }

    if (!featured_image) {
      return NextResponse.json(
        { error: "Gambar wajib di-upload" },
        { status: 400 }
      );
    }

    // ❗ FIX: gunakan db langsung
    const [existing] = await db.query(
      "SELECT id FROM posts WHERE slug = ? LIMIT 1",
      [slug]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      );
    }

    // INSERT DATA
    await db.query(
      `INSERT INTO posts (title, slug, content, featured_image, category_id)
       VALUES (?, ?, ?, ?, ?)`,
      [title, slug, content, featured_image, category_id || null]
    );

    return NextResponse.json({ message: "Post berhasil dibuat" });

  } catch (error) {
    console.error("API ERROR:", error);
    return NextResponse.json(
      { error: "Server error", detail: error.message },
      { status: 500 }
    );
  }
}

// ==========================
// GET ALL POSTS
// ==========================
export async function GET() {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name AS category_name
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.id DESC
    `);

    return NextResponse.json(rows || []);
  } catch (error) {
    console.error("GET POSTS ERROR:", error);

    return NextResponse.json(
      { error: "Gagal mengambil data posts", detail: error.message },
      { status: 500 }
    );
  }
}