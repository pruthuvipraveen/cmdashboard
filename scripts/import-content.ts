import { config } from 'dotenv'
config({ path: '.env.local' })

import * as fs from 'fs'
import * as path from 'path'
import * as XLSX from 'xlsx'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { contentSamples } from '../lib/db/schema'

const connectionString = process.env.DATABASE_URL!
const client = postgres(connectionString, { prepare: false, max: 1 })
const db = drizzle(client)

const EXCEL_PATH = path.join(process.cwd(), 'content/content.xlsx')
const IMAGES_DIR = path.join(process.cwd(), 'content/facebook-automation/images')
const PUBLIC_DIR = path.join(process.cwd(), 'public/content-library')

function extractTitle(content: string): string {
  // Use first sentence (up to first period followed by space or end) or first 120 chars
  const m = content.match(/^([^.!?]{10,120}[.!?])/)
  if (m) return m[1].trim()
  return content.slice(0, 120).trim() + (content.length > 120 ? '…' : '')
}

// Build a filename → full path map for all images in the local images directory
function buildImageIndex(dir: string): Map<string, string> {
  const index = new Map<string, string>()
  const entries = fs.readdirSync(dir)
  for (const name of entries) {
    if (name === '.DS_Store' || name === 'cache') continue
    index.set(name, path.join(dir, name))
  }
  return index
}

function resolveImage(
  postId: string,
  excelImagePath: string,
  index: Map<string, string>
): string | null {
  // Strategy 1: numeric file named after PostID (most rows)
  if (index.has(postId)) return index.get(postId)!

  // Strategy 2: filename from Excel path exists locally
  const excelFilename = excelImagePath ? path.basename(excelImagePath) : ''
  if (excelFilename && index.has(excelFilename)) return index.get(excelFilename)!

  // Strategy 3: extract post number from excel filename and find any local match
  if (excelFilename) {
    const m = excelFilename.match(/post[-_](\d+)/)
    if (m) {
      const postNum = m[1]
      for (const [name, fullPath] of index) {
        if (new RegExp(`post[-_]${postNum}([._-]|$)`).test(name)) return fullPath
      }
    }
  }

  return null
}

async function main() {
  console.log('Reading Excel…')
  const wb = XLSX.readFile(EXCEL_PATH)
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, { defval: '' })
  console.log(`Found ${rows.length} rows`)

  console.log('Building image index…')
  const imageIndex = buildImageIndex(IMAGES_DIR)
  console.log(`Found ${imageIndex.size} local image files`)

  let inserted = 0
  let imagesCopied = 0
  let imagesMissing = 0

  for (const row of rows) {
    const postId = String(row.PostID || '').trim()
    const content = String(row.PostContent || '').trim()
    const imagePrompt = String(row.ImagePrompt || '').trim()
    const excelImagePath = String(row.ImagePath || '').trim()

    if (!content) continue

    const title = extractTitle(content)
    let publicImagePath: string | null = null

    const localImage = resolveImage(postId, excelImagePath, imageIndex)
    if (localImage) {
      const ext = path.extname(localImage) || '.png'
      const destFilename = `post-${postId}${ext}`
      const destPath = path.join(PUBLIC_DIR, destFilename)
      if (!fs.existsSync(destPath)) {
        fs.copyFileSync(localImage, destPath)
        imagesCopied++
      }
      publicImagePath = `/content-library/${destFilename}`
    } else {
      imagesMissing++
    }

    await db.insert(contentSamples).values({
      title,
      content,
      type: 'story',
      genre: null,
      tags: null,
      source: row.FacebookPostID ? `facebook:${row.FacebookPostID}` : 'facebook',
      imagePath: publicImagePath,
      imagePrompt: imagePrompt || null,
    })

    inserted++
    if (inserted % 50 === 0) process.stdout.write(`  ${inserted}/${rows.length}\r`)
  }

  console.log(`\n✅ Imported ${inserted} posts`)
  console.log(`   Images copied: ${imagesCopied}`)
  console.log(`   Images missing: ${imagesMissing}`)
  await client.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
