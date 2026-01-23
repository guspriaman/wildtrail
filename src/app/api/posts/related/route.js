import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json(
        { error: "postId wajib dikirim" },
        { status: 400 }
      );
    }

    // ============================
    // CEK POST
    // ============================
    const [[post]] = await db.query(
      `SELECT category_id FROM posts WHERE id = ? LIMIT 1`,
      [postId]
    );

    if (!post) {
      return NextResponse.json(
        { error: "Post tidak ditemukan" },
        { status: 404 }
      );
    }

    // ============================
    // AMBIL TAG ID
    // ============================
    const [tagRows] = await db.query(
      `SELECT tag_id FROM post_tags WHERE post_id = ?`,
      [postId]
    );

    const tagIds = tagRows.map((t) => t.tag_id);

    // ============================================================
    // 1. RELATED BY CATEGORY (WITH IMAGE)
    // ============================================================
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

    // ============================================================
    // 2. RELATED BY TAGS (WITH IMAGE)
    // ============================================================
    let relatedByTags = [];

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

      relatedByTags = tagPosts;
    }

    // ============================================================
    // 3. TRENDING (NEWEST POSTS + IMAGE)
    // ============================================================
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

    // ============================================================
    // 4. POPULAR (LIKES + IMAGE)
    // ============================================================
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

    // ============================================================
    // RETURN DATA
    // ============================================================
    return NextResponse.json({
      category: relatedByCategory,
      tags: relatedByTags,
      trending,
      popular,
    });
  } catch (error) {
    console.error("RELATED POSTS ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil related posts", detail: error.message },
      { status: 500 }
    );
  }
}
