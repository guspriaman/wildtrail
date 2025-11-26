import { NextResponse } from "next/server";
import { getTagById, updateTag, deleteTag } from "@/src/lib/db";

/* =============================
   GET TAG
============================= */
export async function GET(request, contextPromise) {
  const context = await contextPromise;
  const params = await context.params; // <--- FIX TERPENTING
  const id = Number(params.id);

  if (!id) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const tag = await getTagById(id);
  return NextResponse.json(tag || {});
}

/* =============================
   UPDATE TAG
============================= */
export async function PUT(request, contextPromise) {
  const context = await contextPromise;
  const params = await context.params; // WAJIB
  const id = Number(params.id);

  if (!id) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const body = await request.json();

  // validasi simple
  if (!body.name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const updated = await updateTag(id, body);
  return NextResponse.json(updated);
}

/* =============================
   DELETE TAG
============================= */
export async function DELETE(request, contextPromise) {
  const context = await contextPromise;
  const params = await context.params; // <--- FIX TERPENTING
  const id = Number(params.id);

  if (!id)
    return NextResponse.json({ error: "Invalid tag ID" }, { status: 400 });

  await deleteTag(id);
  return NextResponse.json({ message: "Tag deleted" });
}
