import type { Weight } from '../data/upgradeWeights'

export function pointOdds(rows: Weight[], stars: number, caustic: boolean, excluded: number[]) {
  const values = rows.map(([, low, high, power, requires], i) =>
    (requires && !caustic) || excluded.includes(i) ? 0 : low + (high - low) * (stars / 5) ** power,
  )
  const sum = values.reduce((a, b) => a + b, 0)
  return values.map((v) => (sum ? v / sum : 0))
}
