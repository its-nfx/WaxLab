import { useState } from 'react'
import { itemIcon } from '../utils/icons'
import { supported, waxSlot } from '../utils/recommend'
import type { Scan } from '../utils/ocr'
import { ChevronDown, Star } from 'lucide-react'

const fields: Record<string, string[]> = {
  'Autumn Sunhat': ['White Pollen', 'White Field Capacity'],
  Bandage: ['?Hive Bonus · Bee Attack'],
  'Bang Snap': ['Bomb', 'Bomb+'],
  'Bead Lizard': ['?Token Link'],
  'Beesmas Top': ['Critical Power'],
  'Beesmas Tree Hat': ['Convert Rate at Hive'],
  Beret: ['Blue Field Capacity', '?Blue Boost', '?% Capacity'],
  'Bubble Light': ['Bee Movespeed'],
  'Camphor Lip Balm': ['Gold Bubble Pollen', 'Bubble Pollen'],
  'Candy Ring': ['Honey at Hive', '!Honey at Hive', 'Honey Per Goo', '?Honey From Tokens'],
  'Charm Bracelet': ['?Melody'],
  'Demon Talisman': ['?Inferno', 'Super Critical Power'],
  'Elf Cap': ['Honey at Hive'],
  'Festive Wreath': ['!Mark Duration', '!Ability Rate', 'Honey at Hive'],
  Icicles: ['Monster Respawn Time'],
  Kazoo: ['Critical Power', 'Super Critical Power'],
  Lei: ['?Red Boost', '?Blue Boost'],
  'Paper Angel': ['Bee Ability Pollen', 'Ability Token Lifespan'],
  Paperclip: ['?Token Link', 'Bee Ability Pollen', 'Ability Token Lifespan'],
  'Peppermint Antennas': ['Hive Bonus · Bee Ability Rate', 'Ability Rate'],
  Pinecone: ['Pine Tree Capacity', '!Pine Tree Capacity'],
  'Pink Shades': ['?Focus', 'Super Critical Power', 'Super Critical Chance'],
  Poinsettia: ['Red Pollen', 'Bee Gather Pollen'],
  'Reindeer Antlers': ['Hive Bonus · Capacity', '?Baby Love', '?Bond From Treats'],
  'Rose Headband': ['Convert Amount', '?Hive Bonus · Bee Attack'],
  'Single Mitten': ['Red Pollen'],
  'Smiley Sticker': ['?Honey Mark'],
  Snowglobe: ['Ability Rate'],
  'Snow Tiara': ['Blue Field Capacity'],
  Sweatband: ['Red Gather Amount', 'Red Pollen', 'White Gather Amount', 'White Pollen'],
  Thumbtack: ['Red Bee Attack', '!Red Bee Attack', '?Hive Bonus · Bee Attack'],
  'Toy Drum': ['Bee Ability Pollen'],
  'Toy Horn': ['Bee Ability Pollen'],
  Whistle: ['Super Critical Power', 'Bee Movespeed', '?Melody'],
}

export function Picker({ en, choose }: { en: boolean; choose: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const list = supported.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="max-w-sm">
      <button className="btn w-full justify-between" aria-expanded={open} onClick={() => setOpen(!open)}>
        {en ? 'Choose a Beequip' : 'Выбери биквип'}
        <ChevronDown size={18} />
      </button>
      {open && (
        <div
          className="rounded-xl bg-[#192f28] p-2 mt-2"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
          }}
        >
          <input
            type="search"
            placeholder={en ? 'Search' : 'Поиск'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="max-h-[42dvh] overflow-y-auto mt-2">
            {list.map((name) => (
              <button
                key={name}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/10 focus:bg-white/10 cursor-pointer"
                onClick={() => choose(name)}
              >
                <img className="size-9 object-contain" src={itemIcon(name)} alt="" />
                {name}
              </button>
            ))}
            {!list.length && (en ? 'No matches' : 'Ничего не найдено')}
          </div>
        </div>
      )}
    </div>
  )
}

type Values = Record<string, string>
export function formatStats(values: Values) {
  return Object.entries(values)
    .flatMap(([key, value]) => {
      if (!value || (key.startsWith('!') && values[key.slice(1)])) return []
      if (key.startsWith('?')) return [key.slice(1)]
      if (key.startsWith('Bomb')) return [value + ' ' + key]
      const stat = key.replace(/^!/, '')
      const base = values['!' + stat]
      const amount = Number(value.replace(',', '.'))
      const prefix = stat.startsWith('Hive Bonus') ? '[Hive Bonus] ' : ''
      return [
        prefix +
          '+' +
          amount +
          '% ' +
          stat.replace('Hive Bonus · ', '') +
          (base
            ? ' (' + base + '+' + Math.max(0, amount - Number(base.replace(',', '.'))).toFixed(2) + ')'
            : ''),
      ]
    })
    .join('\n')
}

export function Manual({
  card,
  en,
  update,
  values,
  change,
}: {
  card: Scan
  en: boolean
  update: (card: Scan) => void
  values: Values
  change: (v: Values) => void
}) {
  const [active, select] = useState<number>()
  const set = (key: string, value: string) => {
    const v = { ...values, [key]: value }
    change(v)
    update({ ...card, stats: formatStats(v) })
  }
  const history = (slots: string[]) => {
    update({ ...card, waxes: String(slots.length), slots })
    select(undefined)
  }
  const keys = fields[card.name]
  if (!keys) return null
  const countOnly = [
    'Charm Bracelet',
    'Lei',
    'Bandage',
    'Bead Lizard',
    'Smiley Sticker',
    'Demon Talisman',
    'Bang Snap',
    'Paperclip',
    'Whistle',
    'Kazoo',
    'Pink Shades',
    'Rose Headband',
    'Snow Tiara',
    'Camphor Lip Balm',
  ].includes(card.name)
  return (
    <>
      {!['Charm Bracelet', 'Lei', 'Bandage', 'Smiley Sticker', 'Demon Talisman', 'Bang Snap'].includes(
        card.name,
      ) && (
        <div>
          <div>
            {en ? 'Potential' : 'Потенциал'} · {card.stars}★
          </div>
          <div className="grid grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <button
                className="min-h-11 grid place-items-center cursor-pointer"
                key={n}
                aria-label={n + '★'}
                aria-pressed={n === +card.stars}
                onClick={() => update({ ...card, stars: String(n) })}
              >
                {n ? <Star color="#ffcb35" fill={n <= +card.stars ? '#ffcb35' : 'none'} /> : 0}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-2">
        {keys.map((key) => {
          const title = key.startsWith('!') ? (en ? 'Base · ' : 'База · ') + key.slice(1) : key
          if (key.startsWith('?'))
            return (
              <label key={key} className="rounded-xl bg-[#10261f] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="size-5 align-middle accent-[#ffcb35] mr-2"
                  checked={!!values[key]}
                  onChange={(e) => set(key, e.target.checked ? 'yes' : '')}
                />
                {key.slice(1)}
              </label>
            )
          if (key.startsWith('Bomb'))
            return (
              <label key={key}>
                {key}
                <select value={values[key] || ''} onChange={(e) => set(key, e.target.value)}>
                  <option value="">—</option>
                  {['Buzz', 'Red', 'Blue'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            )
          return (
            <label
              key={key}
              style={{ display: 'grid', gridTemplateColumns: '1fr 90px', alignItems: 'center', gap: 10 }}
            >
              {title}
              <input
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={values[key] || ''}
                onChange={(e) => {
                  if (/^\d*(?:[.,]\d*)?$/.test(e.target.value)) set(key, e.target.value)
                }}
              />
            </label>
          )
        })}
      </div>
      <div>
        <div className="mb-2">
          {en ? 'Waxes used' : 'Использовано восков'} · {card.waxes}/5
        </div>
        {countOnly ? (
          <div className="grid grid-cols-6 gap-1">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <button
                className="wax-choice"
                aria-pressed={n === +card.waxes}
                key={n}
                onClick={() => history(Array(n).fill('? ?'))}
              >
                {n}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((i) => {
                const slot = card.slots[i]
                return (
                  <button
                    key={i}
                    className="wax-choice relative"
                    aria-label={(en ? 'Slot ' : 'Слот ') + (i + 1) + (slot ? ' ' + slot : '')}
                    aria-pressed={active === i}
                    disabled={i > card.slots.length}
                    onClick={() => select(active === i ? undefined : i)}
                  >
                    {slot ? (
                      <>
                        <img width="34" src={itemIcon(slot.slice(0, -2), 'waxes')} alt="" />
                        <span
                          className={
                            slot.endsWith('✓')
                              ? 'text-green-300 absolute right-0 bottom-0'
                              : 'text-red-400 absolute right-0 bottom-0'
                          }
                        >
                          {slot.slice(-1)}
                        </span>
                      </>
                    ) : i === card.slots.length ? (
                      '+'
                    ) : (
                      i + 1
                    )}
                  </button>
                )
              })}
            </div>
            {active !== undefined ? (
              <div className="grid grid-cols-2 gap-2 mt-3">
                {[
                  'Hard Wax ✓',
                  'Hard Wax ✗',
                  ...['Caustic Wax', 'Soft Wax', 'Swirled Wax', 'Debug Wax'].map((t) => waxSlot(t)),
                ].map((w) => (
                  <button
                    key={w}
                    className="wax-choice text-sm"
                    onClick={() => {
                      const slots = [...card.slots]
                      slots[active] = w
                      history(slots)
                    }}
                  >
                    <img width="24" src={itemIcon(w.slice(0, -2), 'waxes')} alt="" />
                    {w.replace(' Wax', '')}
                  </button>
                ))}
                {card.slots[active] && (
                  <button
                    className="wax-choice col-span-2"
                    onClick={() => history(card.slots.filter((_, i) => i !== active))}
                  >
                    {en ? 'Remove wax' : 'Убрать воск'}
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-2 text-sm text-[#aec6bb]">
                {en
                  ? 'Tap a slot to set the wax. Leave unused slots empty.'
                  : 'Нажми на слот, чтобы выбрать воск. Неиспользованные оставь пустыми.'}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
