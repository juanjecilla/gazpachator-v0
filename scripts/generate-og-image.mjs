// One-off generator for public/og-image.png — the OpenGraph / Twitter card
// image. Hand-rolled (zlib + a manual PNG encoder) instead of pulling in a
// dependency like sharp/canvas just for a single static asset: this produces
// deterministic bytes with zero new dependencies and nothing to keep in sync
// with the build. Not part of the build pipeline — run once, commit the PNG.
//
// Usage: node scripts/generate-og-image.mjs

import { deflateSync } from "node:zlib"
import { writeFileSync } from "node:fs"
import { join } from "node:path"

const WIDTH = 1200
const HEIGHT = 630

// Brand palette (matches app/globals.css amber/tomato theme).
const AMBER_LIGHT = [255, 251, 235] // #fffbeb
const AMBER = [217, 119, 6] // #d97706
const TOMATO = [193, 68, 14] // #c1440e
const TOMATO_DARK = [154, 52, 18] // #9a3412
const LEAF = [77, 124, 15] // #4d7c0f

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]
}

// Build raw RGB pixel rows (no alpha), one filter-type byte (0) per scanline.
const rowBytes = WIDTH * 3 + 1
const raw = Buffer.alloc(rowBytes * HEIGHT)

const tomatoCx = WIDTH * 0.76
const tomatoCy = HEIGHT * 0.52
const tomatoR = HEIGHT * 0.32

for (let y = 0; y < HEIGHT; y++) {
  const rowStart = y * rowBytes
  raw[rowStart] = 0 // filter type: none
  const bgT = y / (HEIGHT - 1)
  for (let x = 0; x < WIDTH; x++) {
    // Diagonal amber gradient background.
    const diagT = Math.min(1, Math.max(0, (bgT + x / WIDTH) / 2))
    let color = mix(AMBER_LIGHT, AMBER, diagT * 0.85)

    // Tomato circle (simple radial shading for a bit of depth).
    const dx = x - tomatoCx
    const dy = y - tomatoCy
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist <= tomatoR) {
      const shade = Math.min(1, dist / tomatoR)
      color = mix(TOMATO, TOMATO_DARK, shade * 0.6)
      // Little highlight, upper-left of the tomato.
      const hx = dx + tomatoR * 0.35
      const hy = dy + tomatoR * 0.35
      const hDist = Math.sqrt(hx * hx + hy * hy)
      if (hDist < tomatoR * 0.35) {
        color = mix(color, [255, 200, 170], 1 - hDist / (tomatoR * 0.35))
      }
    }

    // Leaf/stem: small ellipse above the tomato.
    const leafDx = (x - tomatoCx) / (tomatoR * 0.5)
    const leafDy = (y - (tomatoCy - tomatoR * 0.92)) / (tomatoR * 0.3)
    if (leafDx * leafDx + leafDy * leafDy <= 1) {
      color = LEAF
    }

    const px = rowStart + 1 + x * 3
    raw[px] = color[0]
    raw[px + 1] = color[1]
    raw[px + 2] = color[2]
  }
}

function crc32(buf) {
  let c
  const table = (crc32.table ||= (() => {
    const t = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      }
      t[n] = c >>> 0
    }
    return t
  })())
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii")
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(WIDTH, 0)
ihdr.writeUInt32BE(HEIGHT, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 2 // color type: truecolor (RGB)
ihdr[10] = 0 // compression
ihdr[11] = 0 // filter
ihdr[12] = 0 // interlace

const idatData = deflateSync(raw, { level: 9 })

const png = Buffer.concat([
  signature,
  chunk("IHDR", ihdr),
  chunk("IDAT", idatData),
  chunk("IEND", Buffer.alloc(0)),
])

const outPath = join(process.cwd(), "public", "og-image.png")
writeFileSync(outPath, png)
console.log(`Wrote ${outPath} (${png.length} bytes, ${WIDTH}x${HEIGHT})`)
