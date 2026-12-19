// Generates the PWA icons (taijitu on the accent background) with zero
// dependencies: a minimal PNG encoder + a supersampled taijitu rasterizer.
// Run with: npm run generate-icons
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'icons')
mkdirSync(outDir, { recursive: true })

const ACCENT = [0xb0, 0x3a, 0x2e, 0xff]
const LIGHT = [0xff, 0xff, 0xff, 0xff]
const DARK = [0x26, 0x22, 0x1f, 0xff]

const CRC_TABLE = (() => {
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 'ascii')
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}

// Sample the taijitu at (nx, ny) in [-1, 1] (y down). Returns an RGBA array.
// Regular icons use R=0.95 (near full-bleed). Maskable icons use R=0.78 to
// stay inside the 80% safe zone circle required by the maskable spec.
function sample(nx, ny, R) {
  if (Math.hypot(nx, ny) > R) return ACCENT
  const sx = nx / R
  const sy = ny / R
  const inTop = Math.hypot(sx, sy + 0.5) < 0.5 // upper small circle (screen coords)
  const inBottom = Math.hypot(sx, sy - 0.5) < 0.5 // lower small circle
  if (Math.hypot(sx, sy + 0.5) < 0.15) return DARK // dot in the light half
  if (Math.hypot(sx, sy - 0.5) < 0.15) return LIGHT // dot in the dark half
  const light = sy < 0 ? inTop || sx < 0 : !inBottom && sx < 0
  return light ? LIGHT : DARK
}

function encodePng(size, radius) {
  const SS = 4 // supersampling factor for smooth edges
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type: RGBA
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0 // filter: none
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0, 0]
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const nx = ((x + (sx + 0.5) / SS) / size) * 2 - 1
          const ny = ((y + (sy + 0.5) / SS) / size) * 2 - 1
          const px = sample(nx, ny, radius)
          for (let c = 0; c < 4; c++) acc[c] += px[c]
        }
      }
      const o = y * stride + 1 + x * 4
      for (let c = 0; c < 4; c++) raw[o + c] = Math.round(acc[c] / (SS * SS))
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const REGULAR_RADIUS = 0.95
const MASKABLE_RADIUS = 0.78

for (const [name, size, radius] of [
  ['icon-192.png', 192, REGULAR_RADIUS],
  ['icon-512.png', 512, REGULAR_RADIUS],
  ['icon-maskable-512.png', 512, MASKABLE_RADIUS],
  ['apple-touch-icon.png', 180, REGULAR_RADIUS],
]) {
  writeFileSync(join(outDir, name), encodePng(size, radius))
  console.log(`wrote public/icons/${name} (${size}x${size}, r=${radius})`)
}
