import { NextResponse } from "next/server";
import { getTagById, updateTag, deleteTag } from "@/src/lib/db";
import type { UpdateTagBody } from "@/src/types/api";
import type { Tag } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const tagId = Number(id);

  if (!tagId) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const tag = (await getTagById(tagId)) as Tag | null;
  return NextResponse.json(tag || {});
}

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const tagId = Number(id);

  if (!tagId) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const body = (await request.json()) as UpdateTagBody;

  if (!body.name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const updated = (await updateTag(tagId, {
    name: body.name,
    slug: body.slug,
    type: body.type,
  })) as Tag;
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const tagId = Number(id);

  if (!tagId) {
    return NextResponse.json({ error: "Invalid tag ID" }, { status: 400 });
  }

  await deleteTag(tagId);
  return NextResponse.json({ message: "Tag deleted" });
}
