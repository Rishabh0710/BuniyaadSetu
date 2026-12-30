// Generates PWA icons (PNG) without external deps.
// Design: blue gradient rounded-square with a white house glyph.
import zlib from 'node:zlib'
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.resolve('public/icons')
fs.mkdirSync(OUT, { recursive: true })

// --- CRC32 ---
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function render(size, { maskable = false } = {}) {
  // maskable icons need the glyph inside the central 80% safe zone
  const scale = maskable ? 0.8 : 1.0
  const cx = size / 2, cy = size / 2
  const glyph = size * 0.52 * scale          // glyph bounding box
  const x0 = cx - glyph / 2, y0 = cy - glyph / 2

  const px = Buffer.alloc(size * size * 4)
  const lerp = (a, b, t) => Math.round(a + (b - a) * t)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      // rounded-rect background with diagonal gradient #1e3a8a -> #2563eb
      const r = size * (maskable ? 0 : 0.22)
      const inX = Math.min(x, size - 1 - x), inY = Math.min(y, size - 1 - y)
      const inside = inX >= r || inY >= r ||
        (x - (size - 1 - x)) ** 2 + (y - (size - 1 - y)) ** 2 <= 2 * r * r
      if (!inside && !maskable) { px[i + 3] = 0; continue }

      const t = (x + y) / (2 * size)
      let R = lerp(30, 37, t), G = lerp(64, 99, t), B = lerp(175, 235, t)

      // white house glyph: body rect + roof triangle + door
      const hx = (x - x0) / glyph, hy = (y - y0) / glyph // 0..1 in glyph space
      let onGlyph = false
      // roof triangle: apex at (0.5, 0.18), base at y=0.52
      if (hy >= 0.18 && hy <= 0.52) {
        const halfW = 0.5 - ((hy - 0.18) / 0.34) * 0.38
        if (Math.abs(hx - 0.5) <= halfW) onGlyph = true
      }
      // body rect: x 0.28..0.72, y 0.52..0.88
      if (hx >= 0.28 && hx <= 0.72 && hy >= 0.52 && hy <= 0.88) onGlyph = true
      // door: x 0.44..0.56, y 0.66..0.88
      if (hx >= 0.44 && hx <= 0.56 && hy >= 0.66 && hy <= 0.88) onGlyph = false // knock out door -> shows bg
      if (onGlyph) { R = 255; G = 255; B = 255 }

      px[i] = R; px[i + 1] = G; px[i + 2] = B; px[i + 3] = 255
    }
  }

  // PNG encode: IHDR + IDAT (filter 0 per row) + IEND
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6 // 8-bit RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

for (const [name, size, opts] of [
  ['icon-192.png', 192, {}],
  ['icon-512.png', 512, {}],
  ['icon-maskable-512.png', 512, { maskable: true }],
]) {
  fs.writeFileSync(path.join(OUT, name), render(size, opts))
  console.log('wrote', name)
}
