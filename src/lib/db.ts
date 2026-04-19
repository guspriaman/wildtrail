import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";
import type { Tag } from "@/src/types/content";

interface TagPayload {
  name: string;
  slug?: string;
  type?: string;
}

type GlobalMySql = typeof globalThis & {
  mysqlPool?: Pool;
};

const globalForMySQL = globalThis as GlobalMySql;
let postSchemaReady: Promise<void> | null = null;
let pinnedPostsSchemaReady: Promise<void> | null = null;

if (!globalForMySQL.mysqlPool) {
  globalForMySQL.mysqlPool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "blogapp",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

export const db = globalForMySQL.mysqlPool;

export async function ensurePostSchema() {
  if (!postSchemaReady) {
    postSchemaReady = (async () => {
      const requiredColumns = [
        { name: "excerpt", sql: "ALTER TABLE posts ADD COLUMN excerpt TEXT NULL AFTER content" },
        {
          name: "seo_title",
          sql: "ALTER TABLE posts ADD COLUMN seo_title VARCHAR(255) NULL AFTER excerpt",
        },
        {
          name: "meta_description",
          sql: "ALTER TABLE posts ADD COLUMN meta_description TEXT NULL AFTER seo_title",
        },
        {
          name: "visibility",
          sql: "ALTER TABLE posts ADD COLUMN visibility ENUM('public','private') NOT NULL DEFAULT 'public' AFTER status",
        },
        {
          name: "allow_comments",
          sql: "ALTER TABLE posts ADD COLUMN allow_comments TINYINT(1) NOT NULL DEFAULT 1 AFTER visibility",
        },
        {
          name: "is_featured",
          sql: "ALTER TABLE posts ADD COLUMN is_featured TINYINT(1) NOT NULL DEFAULT 0 AFTER allow_comments",
        },
        {
          name: "template",
          sql: "ALTER TABLE posts ADD COLUMN template VARCHAR(64) NULL AFTER is_featured",
        },
        {
          name: "author_name",
          sql: "ALTER TABLE posts ADD COLUMN author_name VARCHAR(255) NULL AFTER template",
        },
        {
          name: "last_edited_by",
          sql: "ALTER TABLE posts ADD COLUMN last_edited_by VARCHAR(255) NULL AFTER author_name",
        },
      ];

      for (const column of requiredColumns) {
        const [rows] = await db.query<Array<{ total: number }>>(
          `
          SELECT COUNT(*) AS total
          FROM INFORMATION_SCHEMA.COLUMNS
          WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = 'posts'
            AND COLUMN_NAME = ?
          `,
          [column.name]
        );

        if (!rows[0]?.total) {
          await db.query(column.sql);
        }
      }
    })();
  }

  await postSchemaReady;
}

export async function ensurePinnedPostsSchema() {
  if (!pinnedPostsSchemaReady) {
    pinnedPostsSchemaReady = (async () => {
      await ensurePostSchema();
      await db.query(`
        CREATE TABLE IF NOT EXISTS pinned_posts (
          id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
          post_id INT NOT NULL,
          media_type ENUM('image', 'video') NOT NULL DEFAULT 'image',
          media_url VARCHAR(2048) NULL,
          sort_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_pinned_posts_post
            FOREIGN KEY (post_id) REFERENCES posts(id)
            ON DELETE CASCADE,
          UNIQUE KEY unique_pinned_media_slot (media_type, sort_order)
        )
      `);
    })();
  }

  await pinnedPostsSchemaReady;
}

function buildSlug(name: string, slug?: string): string {
  return (
    slug?.trim() ||
    name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
  );
}

export async function getAllTags() {
  const [rows] = await db.query<Tag[]>(
    "SELECT * FROM tags ORDER BY name ASC"
  );
  return rows;
}

export async function getTagById(id: number | string) {
  const [rows] = await db.query<Tag[]>(
    "SELECT * FROM tags WHERE id = ?",
    [id]
  );
  return rows[0] || null;
}

export async function createTag({ name, slug, type = "topic" }: TagPayload) {
  if (!name) throw new Error("Name is required");

  const finalSlug = buildSlug(name, slug);

  const [result] = await db.query<{ insertId: number }>(
    "INSERT INTO tags (name, slug, type) VALUES (?, ?, ?)",
    [name.trim(), finalSlug, type]
  );

  return {
    id: result.insertId,
    name: name.trim(),
    slug: finalSlug,
    type,
  };
}

export async function updateTag(
  id: number | string,
  { name, slug, type = "topic" }: TagPayload
) {
  if (!name) throw new Error("Name is required");

  const finalSlug = buildSlug(name, slug);

  await db.query(
    "UPDATE tags SET name = ?, slug = ?, type = ? WHERE id = ?",
    [name.trim(), finalSlug, type, id]
  );

  return getTagById(id);
}

export async function deleteTag(id: number | string) {
  await db.query("DELETE FROM tags WHERE id = ?", [id]);
  return true;
}

export async function assignTagsToPost(
  postId: number | string,
  tagIds: Array<number | string> = []
) {
  await db.query("DELETE FROM post_tags WHERE post_id = ?", [postId]);

  if (!Array.isArray(tagIds) || tagIds.length === 0) {
    return;
  }

  for (const tagId of tagIds) {
    await db.query(
      "INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)",
      [postId, tagId]
    );
  }
}

export async function getTagsByPost(postId: number | string) {
  const [rows] = await db.query<Tag[]>(
    `
    SELECT 
      t.id,
      t.name,
      t.slug,
      t.type
    FROM tags t
    INNER JOIN post_tags pt ON pt.tag_id = t.id
    WHERE pt.post_id = ?
    ORDER BY t.name ASC
    `,
    [postId]
  );

  return rows;
}
