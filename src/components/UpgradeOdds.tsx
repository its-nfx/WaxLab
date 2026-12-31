import { useState } from 'react'
import { weights } from '../data/upgradeWeights'
import type { Scan } from '../utils/ocr'
import { pointOdds } from '../utils/pointOdds'

export default function UpgradeOdds({ card, en }: { card: Scan; en: boolean }) {
  const rows = weights[card.name]
  const [stars, setStars] = useState(Number(card.stars))
  const [caustic, setCaustic] = useState(card.slots.includes('Caustic Wax ✓'))
  const [excluded, setExcluded] = useState<number[]>([])
  if (!Array.isArray(rows)) return null
  const odds = pointOdds(rows, stars, caustic, excluded)
  const fmt = new Intl.NumberFormat(en ? 'en' : 'ru', { style: 'percent', maximumSignificantDigits: 3 })
  return (
    <details className="mt-2">
      <summary>{en ? 'Upgrade odds per point' : 'Шансы за одно очко'}</summary>
      <div className="grid gap-3 mt-3">
        <div>
          {en
            ? 'Estimate for one upgrade point, assuming the checked stats can still improve. Uncheck capped stats and abilities you already have.'
            : 'Оценка на одно очко улучшения. Сними галочки со статов, достигших лимита, и уже полученных способностей.'}
        </div>
        <label>
          {en ? 'Potential (approx.)' : 'Потенциал (примерно)'} · {stars} ★
          <input
            className="w-full accent-[#ffcb35]"
            type="range"
            min="0"
            max="5"
            step="0.5"
            value={stars}
            onChange={(e) => setStars(+e.target.value)}
          />
        </label>
        {rows.some((r) => r[4]) && (
          <label>
            <input type="checkbox" checked={caustic} onChange={(e) => setCaustic(e.target.checked)} />{' '}
            {en ? 'Include Caustic-only stats' : 'Включить эксклюзивные статы Caustic'}
          </label>
        )}
        {rows.map(([name, , , , requires, limit], i) => {
          const locked = requires && !caustic
          return (
            <label
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto',
                alignItems: 'center',
                gap: 10,
                color: locked ? '#90a69d' : '#fff4d9',
              }}
            >
              <input
                type="checkbox"
                disabled={locked}
                checked={!locked && !excluded.includes(i)}
                onChange={(e) =>
                  setExcluded(e.target.checked ? excluded.filter((x) => x !== i) : [...excluded, i])
                }
              />
              <span>
                {name}
                <small className="block text-[#aec6bb]">
                  {en ? 'Limit' : 'Лимит'} {limit}
                  {requires ? ' · Caustic' : ''}
                </small>
              </span>
              <strong className="text-[#ffcb35]">{odds[i] ? fmt.format(odds[i]) : '—'}</strong>
            </label>
          )
        })}
        <div className="text-[#aec6bb]">
          {en
            ? 'Wax failure is excluded. Swirled Wax rerolls the seed and adds no points.'
            : 'Риск неудачи воска не учитывается. Swirled Wax меняет сид и не добавляет очков.'}
        </div>
      </div>
    </details>
  )
}
