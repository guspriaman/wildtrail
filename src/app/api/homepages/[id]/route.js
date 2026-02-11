import { NextResponse } from "next/server";
import { db } from "@/src/lib/db";

/* ==========================
   AUTO PUBLISH (SINGLE)
========================== */
async function autoPublishScheduledHomepage(id) {
  await db.query(
    `
    UPDATE homepages
    SET status = 'published', publish_at = NULL
    WHERE id = ?
      AND status = 'scheduled'
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    `,
    [id]
  );
}

/* ==========================
   GET DETAIL HOMEPAGE
========================== */
export async function GET(req, context) {
  const { id } = await context.params; // ✅ WAJIB await

  try {
    await autoPublishScheduledHomepage(id);

    const [rows] = await db.query(
      `
      SELECT
        id,
        title,
        title_link,
        description,
        featured_image,
        background_image,
        status,
        publish_at,
        created_at,
        updated_at
      FROM homepages
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!rows.length) {
      return NextResponse.json(
        { error: "Homepage tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("GET /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail homepage", detail: error.message },
      { status: 500 }
    );
  }
}

/* ==========================
   UPDATE HOMEPAGE
========================== */
export async function PUT(req, context) {
  const { id } = await context.params; // ✅ WAJIB await
  const body = await req.json();

  const {
    title,
    title_link,
    description,
    featured_image,
    background_image,
    status = "draft",
    publish_at = null,
  } = body;

  try {
    /* ========= VALIDATION ========= */
    if (!title || !title_link || !description) {
      return NextResponse.json(
        { error: "title, title_link, dan description wajib diisi" },
        { status: 400 }
      );
    }

    const allowedStatus = ["draft", "published", "scheduled"];
    if (!allowedStatus.includes(status)) {
      return NextResponse.json(
        { error: "Status homepage tidak valid" },
        { status: 400 }
      );
    }

    if (status === "scheduled" && !publish_at) {
      return NextResponse.json(
        { error: "publish_at wajib untuk scheduled homepage" },
        { status: 400 }
      );
    }

    /* ========= UPDATE ========= */
    await db.query(
      `
      UPDATE homepages
      SET
        title = ?,
        title_link = ?,
        description = ?,
        featured_image = ?,
        background_image = ?,
        status = ?,
        publish_at = ?
      WHERE id = ?
      `,
      [
        title,
        title_link,
        description,
        featured_image || null,
        background_image || null,
        status,
        status === "scheduled" ? publish_at : null,
        id,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Homepage berhasil diperbarui",
    });
  } catch (error) {
    console.error("PUT /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal mengupdate homepage", detail: error.message },
      { status: 500 }
    );
  }
}

/* ==========================
   DELETE HOMEPAGE
========================== */
export async function DELETE(req, context) {
  const { id } = await context.params; // ✅ WAJIB await

  try {
    await db.query(`DELETE FROM homepages WHERE id = ?`, [id]);

    return NextResponse.json({
      success: true,
      message: "Homepage berhasil dihapus",
    });
  } catch (error) {
    console.error("DELETE /api/homepages/[id] ERROR:", error);
    return NextResponse.json(
      { error: "Gagal menghapus homepage", detail: error.message },
      { status: 500 }
    );
  }
}
