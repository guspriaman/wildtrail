import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";
import type { RelatedPostsResponse } from "@/src/types/api";
import type { PostTagLinkRow, RelatedPost } from "@/src/types/content";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json(
        { error: "postId wajib dikirim" },
        { status: 400 }
      );
    }

    const [postRows] = await db.query(
      `SELECT category_id FROM posts WHERE id = ? LIMIT 1`,
      [postId]
    );
    const post = (postRows as Array<{ category_id: number | null }>)[0];

    if (!post) {
      return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
    }

    const [tagRows] = await db.query(`SELECT tag_id FROM post_tags WHERE post_id = ?`, [
      postId,
    ]);

    const tagIds = (tagRows as PostTagLinkRow[]).map((tag) => tag.tag_id);

    const [relatedByCategory] = await db.query(
      `
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        p.category_id,
        c.name AS category_name
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.category_id = ?
      AND p.id != ?
      ORDER BY p.id DESC
      LIMIT 5
      `,
      [post.category_id, postId]
    );

    let relatedByTags: RelatedPost[] = [];

    if (tagIds.length > 0) {
      const [tagPosts] = await db.query(
        `
        SELECT DISTINCT
          p.id,
          p.title,
          p.slug,
          p.content,
          p.featured_image,
          p.category_id,
          c.name AS category_name
        FROM posts p
        JOIN post_tags pt ON pt.post_id = p.id
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE pt.tag_id IN (?)
        AND p.id != ?
        ORDER BY p.id DESC
        LIMIT 5
        `,
        [tagIds, postId]
      );

      relatedByTags = tagPosts as RelatedPost[];
    }

    const [trending] = await db.query(
      `
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        p.category_id,
        c.name AS category_name
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id != ?
      ORDER BY p.created_at DESC
      LIMIT 5
      `,
      [postId]
    );

    const [popular] = await db.query(
      `
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.featured_image,
        p.category_id,
        c.name AS category_name,
        COUNT(l.id) AS likes
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN likes l ON l.post_id = p.id
      WHERE p.id != ?
      GROUP BY p.id
      ORDER BY likes DESC
      LIMIT 5
      `,
      [postId]
    );

    return NextResponse.json({
      category: relatedByCategory as RelatedPost[],
      tags: relatedByTags,
      trending: trending as RelatedPost[],
      popular: popular as RelatedPost[],
    } satisfies RelatedPostsResponse);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("RELATED POSTS ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil related posts", detail },
      { status: 500 }
    );
  }
}
