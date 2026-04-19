import { NextResponse } from "next/server";
import { db, ensurePinnedPostsSchema } from "@/src/lib/db";
import { getAuthPayloadFromReq, requireRole } from "@/src/lib/requireAuth";
import type { PinnedPostBody, PinnedPostsResponse } from "@/src/types/api";
import type { PinnedPostRecord, PinnedMediaType } from "@/src/types/content";

const ADMIN_ROLES = ["admin", "karyawan"] as const;
const SLOT_LIMITS: Record<PinnedMediaType, number> = {
  image: 5,
  video: 2,
};

function getWhereClause(isAdminView: boolean): string {
  if (isAdminView) {
    return "";
  }

  return `
    WHERE p.status = 'published'
      AND p.visibility = 'public'
  `;
}

export async function GET(req: Request) {
  try {
    await ensurePinnedPostsSchema();
    const authPayload = getAuthPayloadFromReq(req);
    const isAdminView = Boolean(authPayload);

    const [rows] = await db.query<PinnedPostRecord[]>(
      `
      SELECT
        pp.id AS pin_id,
        pp.post_id,
        pp.media_type,
        pp.media_url,
        pp.sort_order,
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
        c.slug AS category_slug
      FROM pinned_posts pp
      INNER JOIN posts p ON p.id = pp.post_id
      LEFT JOIN categories c ON c.id = p.category_id
      ${getWhereClause(isAdminView)}
      ORDER BY
        CASE WHEN pp.media_type = 'video' THEN 0 ELSE 1 END,
        pp.sort_order ASC,
        pp.updated_at DESC
      `
    );

    return NextResponse.json({ items: rows } satisfies PinnedPostsResponse);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal mengambil pinned posts", detail },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = requireRole(req, [...ADMIN_ROLES]);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensurePinnedPostsSchema();
    const body = (await req.json()) as PinnedPostBody;
    const { id, post_id, media_type, media_url = null, sort_order } = body;

    if (!post_id || !media_type || !sort_order) {
      return NextResponse.json(
        { error: "post_id, media_type, dan sort_order wajib diisi" },
        { status: 400 }
      );
    }

    if (!["image", "video"].includes(media_type)) {
      return NextResponse.json({ error: "Jenis media tidak valid" }, { status: 400 });
    }

    if (sort_order < 1 || sort_order > SLOT_LIMITS[media_type]) {
      return NextResponse.json(
        { error: `Slot ${media_type} hanya tersedia 1-${SLOT_LIMITS[media_type]}` },
        { status: 400 }
      );
    }

    const [postRows] = await db.query<Array<{ id: number; featured_image: string | null }>>(
      "SELECT id, featured_image FROM posts WHERE id = ? LIMIT 1",
      [post_id]
    );

    if (!postRows[0]) {
      return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
    }

    if (media_type === "image" && !postRows[0].featured_image) {
      return NextResponse.json(
        { error: "Post ini belum punya featured image untuk dipin" },
        { status: 400 }
      );
    }

    if (media_type === "video" && !media_url) {
      return NextResponse.json(
        { error: "Pinned video wajib memilih media video" },
        { status: 400 }
      );
    }

    const [conflictRows] = await db.query<Array<{ pin_id: number }>>(
      `
      SELECT id AS pin_id
      FROM pinned_posts
      WHERE media_type = ?
        AND sort_order = ?
        AND id <> COALESCE(?, 0)
      LIMIT 1
      `,
      [media_type, sort_order, id ?? 0]
    );

    if (conflictRows[0]) {
      return NextResponse.json(
        { error: `Slot ${media_type} #${sort_order} sudah dipakai` },
        { status: 400 }
      );
    }

    const [duplicateRows] = await db.query<Array<{ pin_id: number }>>(
      `
      SELECT id AS pin_id
      FROM pinned_posts
      WHERE post_id = ?
        AND media_type = ?
        AND id <> COALESCE(?, 0)
      LIMIT 1
      `,
      [post_id, media_type, id ?? 0]
    );

    if (duplicateRows[0]) {
      return NextResponse.json(
        { error: "Post ini sudah ada di slot pinned dengan tipe media yang sama" },
        { status: 400 }
      );
    }

    const finalMediaUrl =
      media_type === "image" ? postRows[0].featured_image : media_url;

    if (id) {
      await db.query(
        `
        UPDATE pinned_posts
        SET post_id = ?, media_type = ?, media_url = ?, sort_order = ?
        WHERE id = ?
        `,
        [post_id, media_type, finalMediaUrl, sort_order, id]
      );
    } else {
      const [countRows] = await db.query<Array<{ total: number }>>(
        "SELECT COUNT(*) AS total FROM pinned_posts WHERE media_type = ?",
        [media_type]
      );

      if ((countRows[0]?.total ?? 0) >= SLOT_LIMITS[media_type]) {
        return NextResponse.json(
          { error: `Maksimal ${SLOT_LIMITS[media_type]} pinned ${media_type}` },
          { status: 400 }
        );
      }

      await db.query(
        `
        INSERT INTO pinned_posts (post_id, media_type, media_url, sort_order)
        VALUES (?, ?, ?, ?)
        `,
        [post_id, media_type, finalMediaUrl, sort_order]
      );
    }

    return NextResponse.json({ success: true, message: "Pinned post berhasil disimpan" });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal menyimpan pinned post", detail },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = requireRole(req, [...ADMIN_ROLES]);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensurePinnedPostsSchema();
    const url = new URL(req.url);
    const id = Number(url.searchParams.get("id"));

    if (!id) {
      return NextResponse.json({ error: "ID pinned post wajib diisi" }, { status: 400 });
    }

    await db.query("DELETE FROM pinned_posts WHERE id = ?", [id]);
    return NextResponse.json({ success: true, message: "Pinned post berhasil dihapus" });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Server error";
    return NextResponse.json(
      { error: "Gagal menghapus pinned post", detail },
      { status: 500 }
    );
  }
}
