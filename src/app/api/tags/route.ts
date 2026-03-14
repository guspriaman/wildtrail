import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { CountRow, Tag, TagType } from "@/src/types/content";
import type { CreateTagBody } from "@/src/types/api";

const ALLOWED_TAG_TYPES: TagType[] = ["topic", "location", "season"];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 10;
  const search = searchParams.get("search") || "";
  const offset = (page - 1) * limit;

  const countQuery = search
    ? "SELECT COUNT(*) AS total FROM tags WHERE name LIKE ?"
    : "SELECT COUNT(*) AS total FROM tags";
  const countValues = search ? [`%${search}%`] : [];
  const [countRows] = await db.query(countQuery, countValues);
  const total = (countRows as CountRow[])[0]?.total ?? 0;

  const dataQuery = search
    ? "SELECT * FROM tags WHERE name LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?"
    : "SELECT * FROM tags ORDER BY id DESC LIMIT ? OFFSET ?";
  const dataValues = search ? [`%${search}%`, limit, offset] : [limit, offset];

  const [rows] = await db.query(dataQuery, dataValues);

  return NextResponse.json({
    data: rows as Tag[],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(req: Request) {
  const { name, type } = (await req.json()) as CreateTagBody;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const finalType = ALLOWED_TAG_TYPES.includes(type ?? "topic")
    ? (type ?? "topic")
    : "topic";
  const slug = name.toLowerCase().trim().replace(/\s+/g, "-");

  const [result] = await db.query(
    "INSERT INTO tags (name, slug, type) VALUES (?, ?, ?)",
    [name, slug, finalType]
  );

  return NextResponse.json({
    id: (result as { insertId: number }).insertId,
    name,
    slug,
    type: finalType,
  });
}
