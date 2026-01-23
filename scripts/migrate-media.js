import mysql from 'mysql2/promise'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

const LIMIT = 50
const PAGE = 1

const WP_MEDIA_API =
  `https://backend.destinasian.co.id/wp-json/wp/v2/media?per_page=${LIMIT}&page=${PAGE}`

// ✅ PASTI KE ROOT PROJECT NEXT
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

function getFilename(url) {
  return url.split('/').pop()
}

function hashUrl(url) {
  return crypto.createHash('md5').update(url).digest('hex')
}

async function downloadFile(url, filepath) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download gagal: ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  fs.writeFileSync(filepath, buffer)
}

async function fetchMedia() {
  const res = await fetch(WP_MEDIA_API)
  if (!res.ok) throw new Error(`Fetch gagal: ${res.status}`)
  return res.json()
}

const mediaItems = await fetchMedia()

let success = 0
let skipped = 0

for (const media of mediaItems) {
  const sourceUrl = media.source_url
  if (!sourceUrl) continue

  const filename = getFilename(sourceUrl)
  const filePath = path.join(PUBLIC_MEDIA_DIR, filename)
  const hash = hashUrl(sourceUrl)

  try {
    if (!fs.existsSync(filePath)) {
      await downloadFile(sourceUrl, filePath)
      console.log(`⬇️  ${filename}`)
    }

    await db.query(
      `
      INSERT INTO media_library
        (filename, url, hash, mime, title, alt)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        mime = VALUES(mime),
        title = VALUES(title),
        alt = VALUES(alt)
      `,
      [
        filename,
        `/media/${filename}`, // ✅ RELATIVE URL
        hash,
        media.mime_type || null,
        media.title?.rendered || null,
        media.alt_text || null,
      ]
    )

    success++
  } catch (err) {
    skipped++
    console.error(`❌ ${filename}`, err.message)
  }
}

await db.end()

console.log('======================')
console.log(`✅ Success: ${success}`)
console.log(`⏭️  Skipped: ${skipped}`)
