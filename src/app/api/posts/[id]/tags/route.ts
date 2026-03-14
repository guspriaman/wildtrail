import { NextResponse } from "next/server";
import { getTagsByPost, assignTagsToPost } from "@/src/lib/db";
import type { TagIdsBody } from "@/src/types/api";
import type { Tag } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const postId = Number(id);

  if (!postId) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const tags = (await getTagsByPost(postId)) as Tag[];
    return NextResponse.json(tags);
  } catch (err) {
    console.error("GET /api/posts/:id/tags error:", err);
    return NextResponse.json({ error: "Gagal mengambil tags" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const postId = Number(id);

  if (!postId) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const body = (await request.json()) as TagIdsBody;
    const tagIds = Array.isArray(body.tagIds) ? body.tagIds.map(Number) : [];

    for (const tagId of tagIds) {
      if (!Number.isInteger(tagId) || tagId <= 0) {
        return NextResponse.json(
          { error: "Invalid tag id in list" },
          { status: 400 }
        );
      }
    }

    await assignTagsToPost(postId, tagIds);

    return NextResponse.json({ message: "Tags updated", tagIds });
  } catch (err) {
    console.error("PUT /api/posts/:id/tags error:", err);
    return NextResponse.json({ error: "Gagal mengupdate tags" }, { status: 500 });
  }
}
