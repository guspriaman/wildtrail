import { db, ensurePostSchema } from "@/src/lib/db";
import { NextResponse } from "next/server";
import { getAuthPayloadFromReq } from "@/src/lib/requireAuth";
import type { UpdatePostBody } from "@/src/types/api";
import type { PostRecord, Tag } from "@/src/types/content";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await ensurePostSchema();
    await db.query(
      `
      UPDATE posts
      SET status = 'published', publish_at = NULL
      WHERE id = ?
        AND status = 'scheduled'
        AND publish_at IS NOT NULL
        AND publish_at <= NOW()
      `,
      [id]
    );

    const [postRows] = await db.query(
      `
      SELECT 
        p.*,
        c.name AS category_name,
        c.slug AS category_slug
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
      LIMIT 1
      `,
      [id]
    );

    const posts = postRows as PostRecord[];
    if (posts.length === 0) {
      return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
    }

    const post = posts[0];
    const authPayload = getAuthPayloadFromReq(req);

    if (!authPayload) {
      const isPubliclyVisible =
        post.visibility === "public" &&
        (post.status === "published" ||
          (post.status === "scheduled" &&
            post.publish_at !== null &&
            new Date(post.publish_at).getTime() <= Date.now()));

      if (!isPubliclyVisible) {
        return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
      }
    }

    const [tagRows] = await db.query(
      `
      SELECT 
        t.id,
        t.name,
        t.slug,
        t.type
      FROM tags t
      INNER JOIN post_tags pt ON pt.tag_id = t.id
      WHERE pt.post_id = ?
      ORDER BY t.name
      `,
      [id]
    );

    return NextResponse.json({
      ...post,
      tags: tagRows as Tag[],
    });
  } catch (error) {
    const details = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal mengambil detail post", details },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, context: RouteContext) {
  const { id } = await context.params;
  const {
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
    publish_at,
  } = (await req.json()) as UpdatePostBody;

  try {
    await ensurePostSchema();
    await db.query(
      `
      UPDATE posts 
      SET 
        title = ?,
        slug = ?,
        content = ?,
        excerpt = ?,
        seo_title = ?,
        meta_description = ?,
        featured_image = ?,
        category_id = ?,
        status = ?,
        visibility = ?,
        allow_comments = ?,
        is_featured = ?,
        template = ?,
        author_name = ?,
        last_edited_by = ?,
        publish_at = ?
      WHERE id = ?
      `,
      [
        title,
        slug,
        content,
        excerpt ?? null,
        seo_title ?? null,
        meta_description ?? null,
        featured_image ?? null,
        category_id ?? null,
        status ?? "draft",
        visibility ?? "public",
        allow_comments ? 1 : 0,
        is_featured ? 1 : 0,
        template ?? null,
        author_name ?? null,
        last_edited_by ?? author_name ?? null,
        status === "scheduled" ? publish_at : null,
        id,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    const details = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal mengupdate post", details },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    await db.query(`DELETE FROM posts WHERE id=?`, [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    const details = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal menghapus post", details },
      { status: 500 }
    );
  }
}
