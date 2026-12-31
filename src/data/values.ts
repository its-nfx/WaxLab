export const endpoint = 'https://bss-index.vercel.app/api/v1/items/paper-angel.json'
export type Form = { waxes: string; stars: string; bap: string; atl: string }
export function fromStats(stats: string) {
  const lines = stats.split(/\r?\n/).filter((s) => /hive bonus/i.test(s))
  const read = (re: RegExp) =>
    lines
      .find((s) => re.test(s))
      ?.match(/\+?([\d.,]+)\s*%/)?.[1]
      .replace(',', '.') ?? '0'
  return { bap: read(/bee ability pollen/i), atl: read(/ability token lifespan/i) }
}
type Row = Record<string, unknown>
const object = (x: unknown): x is Row => !!x && typeof x === 'object' && !Array.isArray(x)
const price = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null)
// Only accept prices from a matching roll, never the item-wide reference value.
export function quote(data: unknown, f: Form) {
  if (!object(data) || data.name !== 'Paper Angel' || !data.rolls) return 'schema'
  const matches: Row[] = []
  let parsed = 0
  function visit(value: unknown, key = '') {
    if (Array.isArray(value)) {
      value.forEach((v) => visit(v))
      return
    }
    if (!object(value)) return
    const label = String(value.roll ?? value.label ?? value.name ?? key).trim()
    const pot = label.match(/^(≤|<=)?\s*([0-5])\s*(?:★|stars?)?\s*(?:pot(?:ential)?)?$/i)
    const stats = label
      .replace(/^HB\s*/i, '')
      .replace(/Bee Ability Pollen/gi, 'BAP')
      .replace(/Ability Token Lifespan/gi, 'ATL')
    if (pot) {
      parsed++
      if (f.waxes === '0' && f.stars !== '' && (pot[1] ? +f.stars <= +pot[2] : +f.stars === +pot[2]))
        matches.push(value)
    } else if (/^\d+%?\s*(BAP|ATL)(?:\s*\+\s*(?:HB\s*)?\d+%?\s*(BAP|ATL))?$/i.test(stats)) {
      parsed++
      const b = Number(stats.match(/(\d+)%?\s*BAP/i)?.[1] ?? 0)
      const a = Number(stats.match(/(\d+)%?\s*ATL/i)?.[1] ?? 0)
      if (f.waxes === '5' && b === +f.bap && a === +f.atl) matches.push(value)
    } else for (const [k, v] of Object.entries(value)) visit(v, k)
  }
  visit(data.rolls)
  if (!parsed) return 'schema'
  if (matches.length !== 1) return matches.length ? 'ambiguous' : 'missing'
  const r = matches[0]
  const range = object(r.range) ? r.range : object(r.value) ? r.value : r
  const min = price(range.min ?? r.valueMin ?? r.minValue ?? r.low ?? price(r.floor) ?? r.value)
  const max = price(range.max ?? r.valueMax ?? r.maxValue ?? r.high)
  const floor = r.floor === true || r.floored === true || r.isFloor === true || price(r.floor) !== null
  if (min === null || (max !== null && max < min) || (!floor && max === null && price(r.value) === null))
    return 'schema'
  return { min, max, floor }
}
