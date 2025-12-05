import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";
  const offset = (page - 1) * limit;

  // Hitung total dengan search jika ada
  const countQuery = search
    ? "SELECT COUNT(*) AS total FROM tags WHERE name LIKE ?"
    : "SELECT COUNT(*) AS total FROM tags";
  const countValues = search ? [`%${search}%`] : [];
  const [countRows] = await db.query(countQuery, countValues);
  const total = countRows[0].total;

  // Ambil data dengan search jika ada
  const dataQuery = search
    ? "SELECT * FROM tags WHERE name LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?"
    : "SELECT * FROM tags ORDER BY id DESC LIMIT ? OFFSET ?";
  const dataValues = search ? [`%${search}%`, limit, offset] : [limit, offset];

  const [rows] = await db.query(dataQuery, dataValues);

  return NextResponse.json({
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(req) {
  const { name, type } = await req.json();

  const allowedTypes = ["topic", "location", "season"];
  const finalType = allowedTypes.includes(type) ? type : "topic";

  const slug = name.toLowerCase().replace(/\s+/g, "-");

  const [result] = await db.query(
    "INSERT INTO tags (name, slug, type) VALUES (?, ?, ?)",
    [name, slug, finalType]
  );

  return NextResponse.json({
    id: result.insertId,
    name,
    slug,
    type: finalType,
  });
}
