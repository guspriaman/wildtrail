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
