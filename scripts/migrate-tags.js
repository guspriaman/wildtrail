import mysql from 'mysql2/promise'

// ===============================
// CONFIG
// ===============================
const WP_TAGS_API =
  'https://backend.destinasian.co.id/wp-json/wp/v2/tags?per_page=100&page=1'

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'blogapp',
})

// ===============================
// FETCH TAGS (LIMIT 100)
// ===============================
async function fetchTags() {
  const res = await fetch(WP_TAGS_API)

  if (!res.ok) {
    throw new Error(`Gagal fetch tags: ${res.status}`)
  }

  return await res.json()
}

// ===============================
// MIGRATION
// ===============================
const tags = await fetchTags()

let success = 0
let skipped = 0

for (const tag of tags) {
  if (!tag.name || !tag.slug) {
    skipped++
    continue
  }

  try {
    await db.query(
      `
      INSERT INTO tags (name, slug, type)
      VALUES (?, ?, 'topic')
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        slug = VALUES(slug)
      `,
      [tag.name, tag.slug]
    )

    success++
    console.log(`✅ ${tag.name}`)
  } catch (err) {
    skipped++
    console.error(`❌ ${tag.name}`, err.message)
  }
}

await db.end()

console.log('==========================')
console.log('Migrasi tags selesai')
console.log(`✅ Berhasil: ${success}`)
console.log(`⏭️  Skip/Error: ${skipped}`)
