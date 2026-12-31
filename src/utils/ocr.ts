import { createWorker, OEM, PSM } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import core from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
import model from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url'
import { guides } from '../data/beequips'
import { waxSlot } from './recommend'
export const names = [
  ...guides.map((g) => g.name),
  'Bottle Cap',
  'Camo Bandana',
  'Electric Candle',
  'Pink Eraser',
  'Thimble',
  'Warm Scarf',
  'Lump Of Coal',
].sort()
export type Scan = {
  name: string
  stars: string
  stats: string
  waxes: string
  slots: string[]
  raw: string
}
function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })!
}
// Tesseract expects an unversioned language URL. Redirect only its model
// request inside the worker to Vite's hashed asset or the embedded offline data.
async function start() {
  const lang = new URL(model, location.href).href
  const workerURL = new URL(workerPath, location.href).href
  const bootstrap = URL.createObjectURL(
    new Blob(
      [
        `
 const originalFetch=self.fetch.bind(self);
 self.fetch=(url,options)=>originalFetch(String(url).includes('eng.traineddata')?${JSON.stringify(lang)}:url,options);
 importScripts(${JSON.stringify(workerURL)});
 `,
      ],
      { type: 'text/javascript' },
    ),
  )
  try {
    return await createWorker('eng', OEM.LSTM_ONLY, {
      workerPath: bootstrap,
      workerBlobURL: false,
      langPath: './ocr',
      corePath: core + '#core.js',
      cacheMethod: 'none',
      errorHandler: (e) => console.warn(String(e).slice(0, 120)),
    })
  } finally {
    URL.revokeObjectURL(bootstrap)
  }
}
function panel(image: ImageBitmap) {
  const ctx = canvas(image.width, image.height)
  ctx.drawImage(image, 0, 0)
  const w = image.width
  const pixels = ctx.getImageData(0, 0, w, image.height).data
  const at = (x: number, y: number) => (y * w + x) * 4
  // Locate the top-right close button on a tight inventory screenshot.
  let right = 0,
    buttonWidth = 0,
    top = -1,
    bottom = 0
  for (let y = 0; y < Math.min(image.height, w * 0.75); y++) {
    let n = 0,
      left = w,
      last = 0
    for (let x = Math.floor(w * 0.55); x < w; x++) {
      const i = at(x, y)
      if (pixels[i] > 225 && pixels[i + 1] < 110 && pixels[i + 2] < 100) {
        n++
        left = Math.min(left, x)
        last = x
      }
    }
    if (n > w * 0.035) {
      right = Math.max(last, right)
      if (last - left + 1 <= w * 0.14) buttonWidth = Math.max(buttonWidth, last - left + 1)
      if (top < 0) top = y
      bottom = y
    } else if (top >= 0) {
      if (bottom - top >= w * 0.04) break
      // Ignore small red inventory icons above the card.
      top = -1
      right = bottom = buttonWidth = 0
    }
  }
  if (!right || bottom - top < w * 0.04) throw Error('Crop')
  const heightScale = (bottom - top + 1) / 31
  const widthScale = buttonWidth / 35
  const scale = Math.abs(widthScale - heightScale) < 0.06 ? (widthScale + heightScale) / 2 : heightScale
  const x0 = right - 298 * scale,
    y0 = top - 3 * scale
  const h = Math.min(1800, Math.round((image.height - y0) / scale))
  const out = canvas(303, h)
  out.drawImage(image, -x0 / scale, -y0 / scale, w / scale, image.height / scale)
  return out
}
export async function scan(file: File): Promise<Scan> {
  const image = await createImageBitmap(file)
  let ctx: CanvasRenderingContext2D
  try {
    ctx = panel(image)
  } finally {
    image.close()
  }
  const h = ctx.canvas.height
  const p = ctx.getImageData(0, 0, 303, h).data
  const at = (x: number, y: number) => (303 * y + x) * 4
  // The stat boxes have a different background from restrictions and wax slots.
  let consecutive = 0,
    begin = -1,
    end = 0
  for (let y = 205; y < h; y++) {
    let gray = 0
    for (let x = 22; x < 280; x++) {
      const i = at(x, y)
      if (Math.abs(p[i] - 150) < 4 && Math.abs(p[i + 1] - 165) < 4 && Math.abs(p[i + 2] - 173) < 5)
        gray++
    }
    // Resized borders can match the stat background for a single row.
    consecutive = gray > 55 ? consecutive + 1 : 0
    if (consecutive >= 3 || (begin >= 0 && gray > 55)) {
      if (begin < 0) begin = y - 2
      end = y
    }
    if (begin >= 0 && y > end + 12) break
  }
  if (begin < 0 || end - begin < 12) throw Error('Missing stats')
  function mask(x0: number, y0: number, width: number, height: number, title = false) {
    const block = ctx.getImageData(x0, y0, width, height)
    const a = block.data
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i],
        g = a[i + 1],
        b = a[i + 2]
      const ink = title ? r < 125 : (g > 177 && g - r > 18 && g - b > 15) || (r > 200 && r - b > 40)
      a[i] = a[i + 1] = a[i + 2] = ink ? 0 : 255
      a[i + 3] = 255
    }
    const small = canvas(width, height)
    small.putImageData(block, 0, 0)
    const large = canvas(width * 4 + 32, height * 4 + 32)
    large.fillStyle = 'white'
    large.fillRect(0, 0, large.canvas.width, large.canvas.height)
    large.drawImage(small.canvas, 16, 16, width * 4, height * 4)
    return large.canvas
  }
  const counts = Array.from({ length: 5 }, (_, k) => {
    let dark = 0
    for (let y = 159; y < 176; y++)
      for (let x = 237 + 8 * k; x < 245 + 8 * k; x++) if (p[at(x, y)] < 95) dark++
    return dark
  })
  const stars = counts.filter((n) => n > 7).length
  const worker = await start()
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE })
    const title = (await worker.recognize(mask(5, 1, 254, 40, true))).data.text.trim()
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    const stats = (await worker.recognize(mask(21, begin, 260, end - begin + 1))).data.text.trim()
    const waxes =
      h - end < 55
        ? ''
        : (
            await worker.recognize(mask(14, end + 23, 151, Math.min(38, h - end - 23), true))
          ).data.text.trim()
    const raw = [title, stats, waxes].join('\n')
    const count = waxes.match(/Used\s*:?\s*([0-5])\b/i)?.[1] ?? countVisibleSlots(p, end)
    const slots = Array.from({ length: Number(count) }, (_, i) => {
      const slot = readWax(p, end, i)
      return waxSlot(slot.slice(0, -2), slot.slice(-1))
    })
    const clean = title.replace(/^[^a-z]+|[^a-z]+$/gi, '').trim()
    const name = names.find((n) => n.toLowerCase() === clean.toLowerCase()) || clean
    return { name, stars: String(stars), stats: cleanStats(stats), waxes: count, slots, raw }
  } finally {
    await worker.terminate()
  }
}

function countVisibleSlots(p: Uint8ClampedArray, end: number) {
  // A cropped row can still show all five wax types above the marks.
  const height = p.length / (303 * 4) - end
  if (height < 112) {
    if (height < 80) return ''
    for (let slot = 0; slot < 5; slot++) {
      if (readWax(p, end, slot).startsWith('?')) return ''
    }
    return '5'
  }
  let used = 0
  for (let slot = 0; slot < 5; slot++) {
    const center = 44 + 53 * slot
    let gray = 0
    for (let y = end + 74; y < end + 104; y++) {
      for (let x = center - 10; x < center + 10; x++) {
        const i = (303 * y + x) * 4
        const r = p[i],
          g = p[i + 1],
          b = p[i + 2]
        if (r >= 108 && r <= 147 && g - r >= 6 && g - r <= 21 && b - g >= 2 && b - g <= 20) gray++
      }
    }
    if (gray >= 570) continue
    if (slot !== used || !/[✓✗]$/.test(readWax(p, end, slot))) return ''
    used++
  }
  return String(used)
}

function cleanStats(stats: string) {
  return stats
    .replace(/[{}]/g, (m) => (m === '{' ? '(' : ')'))
    .replace(/\n+/g, '\n')
    .replace(/\n(?=[(a-zA-Z])/g, ' ')
    .replace(/\[[HM]ive Bonus[\]|)] */gi, '[Hive Bonus] ')
    .replace(/(\d%)[¢s\d](?= [A-Z])/g, '$1')
}

// Read the overlay separately so a red failure mark never counts as wax color.
function readWax(p: Uint8ClampedArray, end: number, index: number) {
  let orange = 0,
    yellow = 0,
    cream = 0,
    green = 0,
    red = 0,
    check = 0
  const x0 = 22 + index * 53
  for (let y = end + 65; y < end + 112; y++)
    for (let x = x0; x < x0 + 47; x++) {
      const i = (303 * y + x) * 4
      const r = p[i],
        g = p[i + 1],
        b = p[i + 2]
      if (x >= x0 + 20 && y >= end + 84) {
        if (g > 135 && r < 60 && b < 50) check++
        if (r > 140 && g < 35 && b < 35) red++
      } else {
        if (r > 150 && r > g + 55 && b < 115) orange++
        if (r > 145 && g > 145 && b < 125 && Math.abs(r - g) < 45) yellow++
        if (r > 215 && g > 210 && b > 130 && b < 207) cream++
        if (g > 120 && g - r > 45 && g - b > 15) green++
      }
    }
  const scores = [orange, yellow, cream, green]
  const best = Math.max(...scores)
  const type =
    best > 40 ? ['Hard Wax', 'Swirled Wax', 'Soft Wax', 'Caustic Wax'][scores.indexOf(best)] : '?'
  return type + ' ' + (check > 45 ? '✓' : red > 45 ? '✗' : '?')
}
