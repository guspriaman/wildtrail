import { NextResponse } from "next/server";
import { assignTagsToPost, getTagsByPost } from "@/src/lib/db";

export async function POST(req, { params }) {
  const postId = params.id;
  const { tagIds } = await req.json(); // array of tag ids
  await assignTagsToPost(postId, tagIds);
  return NextResponse.json({ message: "Tags assigned" });
}

export async function GET(req, { params }) {
  const postId = params.id;
  const tags = await getTagsByPost(postId);
  return NextResponse.json(tags);
}