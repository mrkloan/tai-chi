// Generates the PWA icons (☯️ emoji on the accent background) with zero
// dependencies. The master bitmap below is the ☯️ symbol — artwork from
// Twemoji (CC-BY 4.0, https://github.com/jdecked/twemoji), recolored to the
// app accent — rasterized once at 512x512, zlib-deflated and base64-embedded.
// This script inflates it, resamples it to each target size and re-encodes
// PNGs with the minimal encoder below. Run with: npm run generate-icons
import { deflateSync, inflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'icons')
mkdirSync(outDir, { recursive: true })

const ACCENT = [0xb0, 0x3a, 0x2e, 0xff]
const MASTER_SIZE = 512
const MASTER_B64 = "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" +
  "AAAAAAAAAAAAAAAAAABguv8HnKgKQg==" +
  "";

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

// Bilinear resample of an RGBA bitmap from srcSize to dstSize.
function resample(src, srcSize, dstSize) {
  const dst = Buffer.alloc(dstSize * dstSize * 4)
  const scale = srcSize / dstSize
  for (let y = 0; y < dstSize; y++) {
    for (let x = 0; x < dstSize; x++) {
      const fx = Math.min(Math.max((x + 0.5) * scale - 0.5, 0), srcSize - 1)
      const fy = Math.min(Math.max((y + 0.5) * scale - 0.5, 0), srcSize - 1)
      const x0 = Math.floor(fx)
      const y0 = Math.floor(fy)
      const x1 = Math.min(x0 + 1, srcSize - 1)
      const y1 = Math.min(y0 + 1, srcSize - 1)
      const dx = fx - x0
      const dy = fy - y0
      for (let c = 0; c < 4; c++) {
        const v =
          (1 - dx) * (1 - dy) * src[(y0 * srcSize + x0) * 4 + c] +
          dx * (1 - dy) * src[(y0 * srcSize + x1) * 4 + c] +
          (1 - dx) * dy * src[(y1 * srcSize + x0) * 4 + c] +
          dx * dy * src[(y1 * srcSize + x1) * 4 + c]
        dst[(y * dstSize + x) * 4 + c] = Math.round(v)
      }
    }
  }
  return dst
}

// Maskable icon: symbol scaled into the 80% safe zone, on the accent background.
function maskable(master, size, ratio) {
  const inner = Math.round(size * ratio)
  const scaled = resample(master, MASTER_SIZE, inner)
  const dst = Buffer.alloc(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    for (let c = 0; c < 4; c++) dst[i * 4 + c] = ACCENT[c]
  }
  const off = Math.floor((size - inner) / 2)
  for (let y = 0; y < inner; y++) {
    for (let x = 0; x < inner; x++) {
      for (let c = 0; c < 4; c++) {
        dst[((y + off) * size + (x + off)) * 4 + c] = scaled[(y * inner + x) * 4 + c]
      }
    }
  }
  return dst
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type: RGBA
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0 // filter: none
    rgba.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const master = inflateSync(Buffer.from(MASTER_B64, 'base64'))
if (master.length !== MASTER_SIZE * MASTER_SIZE * 4) {
  throw new Error('Embedded master bitmap has an unexpected size')
}

const MASKABLE_RATIO = 0.78 // stay inside the 80% safe zone circle

for (const [name, size, ratio] of [
  ['icon-192.png', 192, null],
  ['icon-512.png', 512, null],
  ['icon-maskable-512.png', 512, MASKABLE_RATIO],
  ['apple-touch-icon.png', 180, null],
]) {
  const rgba = ratio ? maskable(master, size, ratio) : resample(master, MASTER_SIZE, size)
  writeFileSync(join(outDir, name), encodePng(size, rgba))
  console.log(`wrote public/icons/${name} (${size}x${size}${ratio ? `, maskable r=${ratio}` : ''})`)
}
