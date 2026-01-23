import mysql from 'mysql2/promise'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

// ===============================
// CONFIG
// ===============================


const WP_POSTS_API =
  'https://backend.destinasian.co.id/wp-json/wp/v2/posts?per_page=20&page=1&_embed'

const PUBLIC_MEDIA_DIR = path.join(process.cwd(), 'public', 'media')

if (!fs.existsSync(PUBLIC_MEDIA_DIR)) {
  fs.mkdirSync(PUBLIC_MEDIA_DIR, { recursive: true })
}

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'blogapp',
})

// ===============================
// HELPERS
// ===============================
function getFilename(url) {
  return url.split('/').pop().split('?')[0]
}

function hashUrl(url) {
  return crypto.createHash('md5').update(url).digest('hex')
}

async function downloadFile(url, filepath) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download gagal ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  fs.writeFileSync(filepath, buffer)
}

async function saveMedia(url, mime = null) {
  const filename = getFilename(url)
  const filePath = path.join(PUBLIC_MEDIA_DIR, filename)
  const hash = hashUrl(url)
  const localUrl = `/media/${filename}`

  if (!fs.existsSync(filePath)) {
    await downloadFile(url, filePath)
    console.log(`⬇️  ${filename}`)
  }

  await db.query(
    `
    INSERT INTO media_library
      (filename, url, hash, mime)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      mime = VALUES(mime)
    `,
    [filename, localUrl, hash, mime]
  )

  return localUrl
}

// ===============================
// FETCH POSTS
// ===============================
async function fetchPosts() {
  const res = await fetch(WP_POSTS_API)
  if (!res.ok) throw new Error(`Fetch gagal: ${res.status}`)
  return res.json()
}

// ===============================
// MIGRATION
// ===============================
const posts = await fetchPosts()

let success = 0
let skipped = 0

for (const post of posts) {
  try {
    if (!post.title?.rendered || !post.slug || !post.content?.rendered) {
      skipped++
      continue
    }

    let content = post.content.rendered

    // ===============================
    // FEATURED IMAGE
    // ===============================
    let featuredImage = null
    const featuredUrl =
      post._embedded?.['wp:featuredmedia']?.[0]?.source_url

    if (featuredUrl) {
      featuredImage = await saveMedia(
        featuredUrl,
        post._embedded['wp:featuredmedia'][0]?.mime_type
      )
    }

    // ===============================
    // CONTENT IMAGES
    // ===============================
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/g
    const urls = [...content.matchAll(imgRegex)].map(m => m[1])

    for (const url of urls) {
      if (!url.startsWith('http')) continue

      const localUrl = await saveMedia(url)
      content = content.replaceAll(url, localUrl)
    }

    // ===============================
    // SAVE POST
    // ===============================
    const categoryId =
      Array.isArray(post.categories) && post.categories.length
        ? post.categories[0]
        : null

    await db.query(
      `
      INSERT INTO posts
        (title, slug, content, featured_image, category_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        content = VALUES(content),
        featured_image = VALUES(featured_image),
        category_id = VALUES(category_id),
        updated_at = VALUES(updated_at)
      `,
      [
        post.title.rendered,
        post.slug,
        content,
        featuredImage,
        categoryId,
        post.date_gmt,
        post.modified_gmt,
      ]
    )

    success++
    console.log(`✅ ${post.title.rendered}`)
  } catch (err) {
    skipped++
    console.error(`❌ ${post.title?.rendered}`, err.message)
  }
}

await db.end()

console.log('==========================')
console.log('Migrasi posts + media selesai')
console.log(`✅ Berhasil: ${success}`)
console.log(`⏭️  Skip/Error: ${skipped}`)
