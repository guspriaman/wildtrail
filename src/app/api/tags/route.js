import { NextResponse } from "next/server";
import { db } from "@/src/lib/db"; // FIX ⬅

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 10;
  const offset = (page - 1) * limit;

  const [countRows] = await db.query("SELECT COUNT(*) AS total FROM tags");
  const total = countRows[0].total;

  const [rows] = await db.query(
    "SELECT * FROM tags ORDER BY id DESC LIMIT ? OFFSET ?",
    [limit, offset]
  );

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