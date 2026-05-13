/**
 * 1. Renames all extension-less image files in the source folder (adds .png / .jpg)
 * 2. Builds a comprehensive PostID → best image file map using all naming schemes
 * 3. Copies matched images to public/content-library/
 * 4. Updates the database for every post that is missing an image (or has a stale path)
 */

import { config } from 'dotenv'
config({ path: '.env.local' })

import * as fs from 'fs'
import * as path from 'path'
import { drizzle } from 'drizzle-orm/postgres-js'
import { sql, eq } from 'drizzle-orm'
import postgres from 'postgres'
import { contentSamples } from '../lib/db/schema'

const IMAGES_SRC = path.join(process.cwd(), 'content/facebook-automation/images')
const PUBLIC_DIR = path.join(process.cwd(), 'public/content-library')
const DB_ID_OFFSET = 3 // Seeds occupy IDs 1-3; PostID 1 → DB id 4

const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 })
const db = drizzle(client)

// ── helpers ──────────────────────────────────────────────────────────────────

function detectExt(filePath: string): '.png' | '.jpg' {
  const buf = Buffer.allocUnsafe(3)
  const fd = fs.openSync(filePath, 'r')
  fs.readSync(fd, buf, 0, 3, 0)
  fs.closeSync(fd)
  // PNG magic: 89 50 4E  |  JPEG magic: FF D8 FF
  return buf[0] === 0x89 && buf[1] === 0x50 ? '.png' : '.jpg'
}

// ── step 1: rename extension-less files ──────────────────────────────────────

function fixExtensions() {
  const files = fs.readdirSync(IMAGES_SRC).filter(
    (f) => !f.startsWith('.') && f !== 'cache' && !path.extname(f)
  )
  let renamed = 0
  for (const name of files) {
    const src = path.join(IMAGES_SRC, name)
    if (!fs.statSync(src).isFile()) continue
    const ext = detectExt(src)
    const dest = path.join(IMAGES_SRC, name + ext)
    if (!fs.existsSync(dest)) {
      fs.renameSync(src, dest)
      renamed++
    }
  }
  console.log(`  Renamed ${renamed} / ${files.length} extension-less files`)
}

// ── step 2: build PostID → best local file map ───────────────────────────────

function buildPostIdMap(): Map<number, string> {
  const map = new Map<number, string>()

  const files = fs.readdirSync(IMAGES_SRC).filter(
    (f) => !f.startsWith('.') && f !== 'cache'
  )

  // Priority ordering — lower number wins if multiple files match the same PostID.
  // We prefer numeric files (most canonical) then named variants.
  const assign = (postId: number, fullPath: string, priority: number) => {
    if (!map.has(postId)) {
      map.set(postId, fullPath)
    } else {
      // Replace only if new priority is better (lower number)
      const existing = priorities.get(postId) ?? 99
      if (priority < existing) {
        map.set(postId, fullPath)
        priorities.set(postId, priority)
      }
    }
  }
  const priorities = new Map<number, number>()

  for (const name of files) {
    const full = path.join(IMAGES_SRC, name)
    if (!fs.statSync(full).isFile()) continue
    const base = path.basename(name, path.extname(name)) // name without extension

    // Pattern 1: purely numeric → PostID  (priority 1 — most canonical)
    if (/^\d+$/.test(base)) {
      assign(parseInt(base, 10), full, 1)
      continue
    }

    // Pattern 2: nb2_NNN_date  →  PostID = NNN  (priority 2)
    const nb2 = base.match(/^nb2_(\d+)_/)
    if (nb2) { assign(parseInt(nb2[1], 10), full, 2); continue }

    // Pattern 3: post-NNN-rowMMM or post-NNN  →  PostID = NNN  (priority 3)
    const postDash = base.match(/post-(\d+)(?:-row\d+)?$/)
    if (postDash) { assign(parseInt(postDash[1], 10), full, 3); continue }

    // Pattern 4: date-post-NNN-rowMMM  →  PostID = NNN  (priority 4)
    // e.g. 20260208-190800-post-9-row31  or  2026-02-05-17-30-00-post-1
    const datePost = base.match(/post-(\d+)(?:-row\d+)?/)
    if (datePost) { assign(parseInt(datePost[1], 10), full, 4); continue }

    // Pattern 5: date-NNN  (no "post" keyword)  e.g. 20260321-090032-53
    const dateBare = base.match(/[-_](\d+)$/)
    if (dateBare) { assign(parseInt(dateBare[1], 10), full, 5); continue }

    // Pattern 6: post_NNN or post_NNN_retry  →  PostID = NNN  (priority 6)
    const postUnder = base.match(/^post_(\d+)/)
    if (postUnder) { assign(parseInt(postUnder[1], 10), full, 6); continue }

    // Pattern 7: row NNN  →  PostID uncertain, skip (can't reliably map)
  }

  return map
}

// ── step 3: copy images + update DB ──────────────────────────────────────────

async function attachImages(postIdMap: Map<number, string>) {
  // Fetch all posts that still need an image
  const missing = await db
    .select({ id: contentSamples.id, source: contentSamples.source })
    .from(contentSamples)
    .where(sql`image_path IS NULL AND source IS NOT NULL`)

  // Also update all existing records in case the source file was renamed/replaced
  const all = await db
    .select({ id: contentSamples.id, imagePath: contentSamples.imagePath })
    .from(contentSamples)
    .where(sql`source IS NOT NULL`)

  let copied = 0, updated = 0, skipped = 0

  for (const row of all) {
    // DB ID → PostID (offset by 3 seeds)
    const postId = row.id - DB_ID_OFFSET
    if (postId < 1) { skipped++; continue }

    const srcFile = postIdMap.get(postId)
    if (!srcFile) { skipped++; continue }

    const ext = path.extname(srcFile) || '.png'
    const destName = `post-${postId}${ext}`
    const destPath = path.join(PUBLIC_DIR, destName)
    const publicPath = `/content-library/${destName}`

    // Copy if not already there
    if (!fs.existsSync(destPath)) {
      fs.copyFileSync(srcFile, destPath)
      copied++
    }

    // Update DB only if path changed or was null
    if (row.imagePath !== publicPath) {
      await db
        .update(contentSamples)
        .set({ imagePath: publicPath })
        .where(eq(contentSamples.id, row.id))
      updated++
    }
  }

  console.log(`  Copied ${copied} new images to public/`)
  console.log(`  Updated ${updated} DB records`)
  console.log(`  Skipped ${skipped} (no source / no matching file)`)

  // Summary of still-missing
  const stillMissing = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(contentSamples)
    .where(sql`image_path IS NULL AND source IS NOT NULL`)
  console.log(`  Still missing: ${stillMissing[0].c} posts (no matching image file exists)`)
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Step 1 — Fix file extensions…')
  fixExtensions()

  console.log('Step 2 — Build PostID → image map…')
  const postIdMap = buildPostIdMap()
  console.log(`  Mapped ${postIdMap.size} distinct PostIDs`)

  console.log('Step 3 — Copy images & update database…')
  await attachImages(postIdMap)

  await client.end()
  console.log('Done.')
}

main().catch((err) => { console.error(err); process.exit(1) })
