import mysql from 'mysql2/promise'

// ===============================
// CONFIG
// ===============================
const WP_API =
  'https://backend.destinasian.co.id/wp-json/wp/v2/categories'

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // kosong jika tanpa password
  database: 'blogapp',
})

// ===============================
// FETCH ALL CATEGORIES (PAGINATION)
// ===============================
async function fetchAllCategories() {
  let page = 1
  const perPage = 100
  let all = []

  while (true) {
    const res = await fetch(
      `${WP_API}?per_page=${perPage}&page=${page}`
    )

    if (!res.ok) break

    const data = await res.json()
    if (!data.length) break

    all.push(...data)
    page++
  }

  return all
}

// ===============================
// MIGRATION
// ===============================
const categories = await fetchAllCategories()

let success = 0
let skipped = 0

for (const cat of categories) {
  if (!cat.name || !cat.slug) {
    skipped++
    continue
  }

  try {
    await db.query(
      `
      INSERT INTO categories (name, slug)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        slug = VALUES(slug)
      `,
      [cat.name, cat.slug]
    )

    success++
    console.log(`✅ ${cat.name}`)
  } catch (err) {
    skipped++
    console.error(`❌ ${cat.name}`, err.message)
  }
}

await db.end()

console.log('==========================')
console.log('Migrasi kategori selesai')
console.log(`✅ Berhasil: ${success}`)
console.log(`⏭️  Skip/Error: ${skipped}`)
