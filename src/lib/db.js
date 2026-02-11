// import mysql from "mysql2/promise";


// const globalForMySQL = globalThis;

// if (!globalForMySQL.mysqlPool) {
//   globalForMySQL.mysqlPool = mysql.createPool({
//     host: "localhost",
//     user: "root",
//     password: "",
//     database: "blogapp",

//     waitForConnections: true,
//     connectionLimit: 10,   // 🔥 SANGAT PENTING
//     queueLimit: 0,
//   });
// }

// export const db = globalForMySQL.mysqlPool;

// // export const db = mysql.createPool({
// //   host: "localhost",
// //   user: "root",
// //   password: "", // kosong jika tanpa password
// //   database: "blogapp",
// // });



// // ======================================================================
// // TAG FUNCTIONS
// // ======================================================================

// // Ambil semua tag (urut by name A-Z)
// export async function getAllTags() {
//   const [rows] = await db.query(
//     "SELECT * FROM tags ORDER BY name ASC"
//   );
//   return rows;
// }

// // Ambil tag berdasarkan ID
// export async function getTagById(id) {
//   const [rows] = await db.query(
//     "SELECT * FROM tags WHERE id = ?",
//     [id]
//   );
//   return rows[0] || null;
// }

// // Tambah tag baru
// export async function createTag({ name, slug, type }) {
//   if (!name) throw new Error("Name is required");

//   // Generate slug otomatis jika tidak ada
//   const finalSlug =
//     slug?.trim() ||
//     name.toLowerCase().trim().replace(/\s+/g, "-");

//   const [result] = await db.query(
//     "INSERT INTO tags (name, slug, type) VALUES (?, ?, ?)",
//     [name.trim(), finalSlug, type || "topic"]
//   );

//   return {
//     id: result.insertId,
//     name,
//     slug: finalSlug,
//     type: type || "topic",
//   };
// }

// // Update tag berdasarkan ID
// export async function updateTag(id, { name, slug, type }) {
//   if (!name) throw new Error("Name is required");

//   const finalSlug =
//     slug?.trim() ||
//     name.toLowerCase().trim().replace(/\s+/g, "-");

//   await db.query(
//     "UPDATE tags SET name = ?, slug = ?, type = ? WHERE id = ?",
//     [name.trim(), finalSlug, type || "topic", id]
//   );

//   // Return data terbaru
//   return getTagById(id);
// }

// // Hapus tag berdasarkan ID
// export async function deleteTag(id) {
//   return db.query("DELETE FROM tags WHERE id = ?", [id]);
// }

// // ======================================================================
// // POST - TAG RELATION
// // ======================================================================

// // Assign banyak tag ke satu post
// // export async function assignTagsToPost(postId, tagIds = []) {
// //   // Hapus relasi lama
// //   await db.query(
// //     "DELETE FROM post_tags WHERE post_id = ?",
// //     [postId]
// //   );

// //   // Tambah relasi baru
// //   for (let tagId of tagIds) {
// //     await db.query(
// //       "INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)",
// //       [postId, tagId]
// //     );
// //   }
// // }

// // // Ambil semua tags dari suatu post
// // export async function getTagsByPost(postId) {
// //   const [rows] = await db.query(
// //     `
// //       SELECT t.*
// //       FROM tags t
// //       INNER JOIN post_tags pt ON t.id = pt.tag_id
// //       WHERE pt.post_id = ?
// //       ORDER BY t.name ASC
// //     `,
// //     [postId]
// //   );

// //   return rows;
// // }


// export async function assignTagsToPost(postId, tagIds = []) {
//   await db.query("DELETE FROM post_tags WHERE post_id = ?", [postId]);
//   for (let tagId of tagIds) {
//     await db.query("INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)", [postId, tagId]);
//   }
// }

// export async function getTagsByPost(postId) {
//   const [rows] = await db.query(
//     `SELECT t.* FROM tags t
//      JOIN post_tags pt ON t.id = pt.tag_id
//      WHERE pt.post_id = ?
//      ORDER BY t.name ASC`,
//     [postId]
//   );
//   return rows;
// }


import mysql from "mysql2/promise";

/* =====================================================
   MYSQL CONNECTION (GLOBAL POOL)
   🔁 DIUBAH: rapih & hanya satu sumber kebenaran
===================================================== */
const globalForMySQL = globalThis;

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

/* =====================================================
   TAG FUNCTIONS
===================================================== */

// Ambil semua tag (A–Z)
export async function getAllTags() {
  const [rows] = await db.query(
    "SELECT * FROM tags ORDER BY name ASC"
  );
  return rows;
}

// Ambil tag berdasarkan ID
export async function getTagById(id) {
  const [rows] = await db.query(
    "SELECT * FROM tags WHERE id = ?",
    [id]
  );
  return rows[0] || null;
}

// Tambah tag baru
export async function createTag({ name, slug, type = "topic" }) {
  if (!name) throw new Error("Name is required");

  // 🔁 DIUBAH: slug lebih aman & konsisten
  const finalSlug =
    slug?.trim() ||
    name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const [result] = await db.query(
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

// Update tag
export async function updateTag(id, { name, slug, type = "topic" }) {
  if (!name) throw new Error("Name is required");

  const finalSlug =
    slug?.trim() ||
    name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  await db.query(
    "UPDATE tags SET name = ?, slug = ?, type = ? WHERE id = ?",
    [name.trim(), finalSlug, type, id]
  );

  return getTagById(id);
}

// Hapus tag
export async function deleteTag(id) {
  await db.query("DELETE FROM tags WHERE id = ?", [id]);
  return true;
}

/* =====================================================
   POST - TAG RELATION
===================================================== */

// 🔁 DIUBAH: lebih aman & bersih
export async function assignTagsToPost(postId, tagIds = []) {
  await db.query(
    "DELETE FROM post_tags WHERE post_id = ?",
    [postId]
  );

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

// Ambil semua tag dari suatu post
export async function getTagsByPost(postId) {
  const [rows] = await db.query(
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
