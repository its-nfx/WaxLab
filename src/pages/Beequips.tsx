import { useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { guides, type Guide } from '../data/beequips'

import { waxText } from '../components/WaxText'
import { itemIcon, slug } from '../utils/icons'
import { localize } from '../locales/en'
const englishGuides = localize(guides)
export function Entry({ item, en, inline }: { item: Guide; en: boolean; inline?: boolean }) {
  const { name, star, steps, debug, note, advanced } = item
  return (
    <details name="beequip">
      <summary>
        <img width="58" height="58" alt="" src={itemIcon(name)} />
        <span>
          {inline ? (en ? 'Open guide' : 'Открыть гайд') : name}{' '}
          {star && <span className="text-green-400">☆</span>}
        </span>
      </summary>
      <div className="fold">
        {note && <p className="tip">{waxText(note)}</p>}
        {steps.map(([slot, ...choices]) => (
          <section key={slot} className="wax-step">
            <h3>{waxText(slot)}</h3>
            <dl>
              {choices.map(([condition, action]) => (
                <div key={condition}>
                  <dt className={condition ? '' : 'sr-only'}>{waxText(condition || slot)}</dt>
                  <dd data-wax={action}>{waxText(action)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        {star && (
          <p>
            <span className="text-green-400">☆</span>{' '}
            <a href="#Basics">
              {waxText(
                en ? 'When is Caustic Wax worth the risk?' : 'Когда можно рискнуть с Caustic Wax?',
              )}
            </a>
          </p>
        )}
        {(debug || advanced) && (
          <details className="advanced">
            <summary>
              {waxText(en ? 'When should I use Debug Wax?' : 'Когда использовать Debug Wax?')}
            </summary>
            <div className="fold">
              {advanced && <p>{waxText(advanced)}</p>}
              {debug && (
                <>
                  <h3>{debug.stat}</h3>
                  <div className="overflow-x-auto">
                    <table>
                      <thead>
                        <tr>
                          <th>
                            {debug.rows[0][0].includes('★')
                              ? en
                                ? 'Potential'
                                : 'Потенциал'
                              : en
                                ? 'Stat'
                                : 'Стат'}
                          </th>
                          {debug.rows[0].slice(1).map((_, i) => (
                            <th key={i}>{en ? ['2nd', '3rd', '4th', '5th'][i] : i + 2 + '-й'}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {debug.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((v, i) => (
                              <td key={i}>{v}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p>
                    {waxText(
                      en
                        ? 'Check the column for your next wax. If you meet the threshold, prioritize Debug Wax.'
                        : 'Смотри столбец следующего воска. Если порог достигнут, Debug Wax в приоритете.',
                    )}
                  </p>
                </>
              )}
            </div>
          </details>
        )}
        <a
          className="source"
          href={'https://www.bsswiki.com/wiki/beequips/' + slug(name)}
          target="_blank"
          rel="noreferrer"
        >
          {en ? 'Icon' : 'Иконка'} · BSS Wiki ↗
        </a>
      </div>
    </details>
  )
}

export default function Beequips({ en }: { en: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [query, search] = useState('')
  function clearSearch() {
    search('')
    input.current?.focus()
  }
  const [mode, setMode] = useState('all')
  const list = (en ? englishGuides : guides).filter(
    (g) =>
      (mode === 'all' || (mode === '☆' ? g.star : g.debug)) &&
      [g.name, g.note, g.advanced, g.debug?.stat, ...g.steps.flat(2)]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <article className="guide catalogue">
      <div className="flex flex-wrap gap-2 items-center mb-5">
        <div className="catalog-search">
          <Search size={20} aria-hidden="true" />
          <input
            ref={input}
            type="search"
            aria-label={en ? 'Search Beequips' : 'Поиск биквипа'}
            placeholder={en ? 'Search by name or stat' : 'Поиск по названию или стату'}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') clearSearch()
            }}
          />
          {query && (
            <button
              type="button"
              aria-label={en ? 'Clear search' : 'Очистить поиск'}
              onClick={clearSearch}
            >
              <X size={17} />
            </button>
          )}
        </div>
        {['all', 'Debug Wax', '☆'].map((key) => (
          <button
            key={key}
            className={'btn ' + (mode === key ? 'primary' : '')}
            aria-pressed={mode === key}
            aria-label={key === '☆' ? (en ? 'Green star' : 'Зелёная звезда') : undefined}
            onClick={() => setMode(key)}
          >
            {key === 'all' ? (en ? 'All' : 'Все') : key}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mb-4 text-sm text-green-100/70">
        {en ? 'Showing' : 'Найдено'} {list.length} {en ? 'of' : 'из'} {guides.length}
      </div>
      <p className="how">
        {en
          ? 'Find your next wax slot. Match your stats to a condition and follow the instruction below it. If a plan starts with three Hard Waxes and uses a two-success threshold, check the fourth-slot conditions as soon as you reach 4 points. Soft gives 1, successful Hard gives 2, Caustic or Debug gives 4. Swirled rerolls the seed.'
          : 'Выбери номер следующего воска. Найди своё условие и следуй подсказке под ним. Если схема начинается с трёх Hard Wax и требует двух успехов, проверяй условия четвёртого слота сразу при 4 очках. Soft даёт 1, успешный Hard — 2, Caustic или Debug — 4. Swirled меняет сид.'}
      </p>
      {list.map((item) => (
        <Entry key={item.name} item={item} en={en} />
      ))}
      {!list.length && (
        <button
          className="btn"
          onClick={() => {
            search('')
            setMode('all')
          }}
        >
          {en ? 'Reset search' : 'Сбросить поиск'}
        </button>
      )}
    </article>
  )
}
