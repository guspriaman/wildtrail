// src/app/api/posts/[id]/tags/route.js
import { NextResponse } from "next/server";
import { getTagsByPost, assignTagsToPost, getTagById } from "@/src/lib/db";

/**
 * GET    /api/posts/:id/tags    --> ambil semua tag yg terkait dengan post
 * PUT    /api/posts/:id/tags    --> ganti seluruh tag post dengan tagIds (array)
 */

export async function GET(request, contextPromise) {
  const context = await contextPromise;
  const params = await context.params;
  const postId = Number(params.id);

  if (!postId) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const tags = await getTagsByPost(postId);
    return NextResponse.json(tags);
  } catch (err) {
    console.error("GET /api/posts/:id/tags error:", err);
    return NextResponse.json({ error: "Gagal mengambil tags" }, { status: 500 });
  }
}

export async function PUT(request, contextPromise) {
  const context = await contextPromise;
  const params = await context.params;
  const postId = Number(params.id);

  if (!postId) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    // expecting body.tagIds = [1,2,3]
    const tagIds = Array.isArray(body.tagIds) ? body.tagIds.map(Number) : [];

    // Optional: validate tag ids exist (prevent FK error)
    // you can skip or uncomment validation
    for (const tId of tagIds) {
      if (!Number.isInteger(tId) || tId <= 0) {
        return NextResponse.json({ error: "Invalid tag id in list" }, { status: 400 });
      }
      // optionally check exist:
      // const tag = await getTagById(tId);
      // if (!tag) return NextResponse.json({ error: `Tag ${tId} not found` }, { status: 400 });
    }

    await assignTagsToPost(postId, tagIds);

    return NextResponse.json({ message: "Tags updated", tagIds });
  } catch (err) {
    console.error("PUT /api/posts/:id/tags error:", err);
    return NextResponse.json({ error: "Gagal mengupdate tags" }, { status: 500 });
  }
}
