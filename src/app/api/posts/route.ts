import { NextResponse } from "next/server";
import { db, ensurePostSchema } from "@/src/lib/db";
import { getAuthPayloadFromReq } from "@/src/lib/requireAuth";
import type { CreatePostBody } from "@/src/types/api";
import type { PostStatus, PostWithTagSummary } from "@/src/types/content";
import type { UserIdRow } from "@/src/types/user";

const ALLOWED_POST_STATUS: PostStatus[] = ["draft", "published", "scheduled"];

async function autoPublishScheduledPosts() {
  await db.query(`
    UPDATE posts
    SET status = 'published',
        publish_at = NULL
    WHERE status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
  `);
}

export async function POST(req: Request) {
  try {
    await ensurePostSchema();
    const body = (await req.json()) as CreatePostBody;

    const {
      title,
      slug,
      content,
      excerpt = null,
      seo_title = null,
      meta_description = null,
      featured_image,
      category_id = null,
      status = "draft",
      visibility = "public",
      allow_comments = true,
      is_featured = false,
      template = null,
      author_name = null,
      last_edited_by = null,
      publish_at = null,
      tagIds = [],
    } = body;

    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "title, slug, dan content wajib diisi" },
        { status: 400 }
      );
    }

    if (!featured_image) {
      return NextResponse.json(
        { error: "Gambar wajib di-upload" },
        { status: 400 }
      );
    }

    if (!ALLOWED_POST_STATUS.includes(status)) {
      return NextResponse.json(
        { error: "Status post tidak valid" },
        { status: 400 }
      );
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json(
        { error: "publish_at wajib untuk scheduled post" },
        { status: 400 }
      );
    }

    const [existing] = await db.query(
      "SELECT id FROM posts WHERE slug = ? LIMIT 1",
      [slug]
    );

    if ((existing as UserIdRow[]).length > 0) {
      return NextResponse.json(
        { error: "Slug sudah digunakan" },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `
      INSERT INTO posts (
        title,
        slug,
        content,
        excerpt,
        seo_title,
        meta_description,
        featured_image,
        category_id,
        status,
        visibility,
        allow_comments,
        is_featured,
        template,
        author_name,
        last_edited_by,
        publish_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title.trim(),
        slug.trim(),
        content,
        excerpt,
        seo_title,
        meta_description,
        featured_image,
        category_id,
        status,
        visibility,
        allow_comments ? 1 : 0,
        is_featured ? 1 : 0,
        template,
        author_name,
        last_edited_by ?? author_name,
        status === "scheduled" ? publish_at : null,
      ]
    );

    const postId = (result as { insertId: number }).insertId;

    if (Array.isArray(tagIds) && tagIds.length > 0) {
      for (const tagId of tagIds) {
        await db.query("INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)", [
          postId,
          tagId,
        ]);
      }
    }

    return NextResponse.json({
      success: true,
      id: postId,
      message: "Post berhasil dibuat",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("POST /api/posts ERROR:", error);
    return NextResponse.json(
      { error: "Server error", detail },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    await ensurePostSchema();
    await autoPublishScheduledPosts();
    const authPayload = getAuthPayloadFromReq(req);

    const [rows] = await db.query(`
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.content,
        p.excerpt,
        p.seo_title,
        p.meta_description,
        p.featured_image,
        p.category_id,
        p.status,
        p.visibility,
        p.allow_comments,
        p.is_featured,
        p.template,
        p.author_name,
        p.last_edited_by,
        p.publish_at,
        p.created_at,
        p.updated_at,
        c.name AS category_name,
        c.slug AS category_slug,
        GROUP_CONCAT(DISTINCT t.name ORDER BY t.name ASC SEPARATOR ', ') AS tags
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN post_tags pt ON pt.post_id = p.id
      LEFT JOIN tags t ON t.id = pt.tag_id
      ${
        authPayload
          ? ""
          : `
      WHERE p.visibility = 'public'
        AND p.status = 'published'
      `
      }
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);

    return NextResponse.json(rows as PostWithTagSummary[]);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    console.error("GET /api/posts ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data posts", detail },
      { status: 500 }
    );
  }
}
