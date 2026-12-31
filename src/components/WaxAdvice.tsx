import { Entry } from '../pages/Beequips'
import UpgradeOdds from './UpgradeOdds'
import { localize } from '../locales/en'
import { useState, type ReactNode } from 'react'
import { guides } from '../data/beequips'
import { itemIcon } from '../utils/icons'
import { names, type Scan } from '../utils/ocr'
import { readBonuses, recommend, waxPoints } from '../utils/recommend'
import { ArrowRight, Pencil, ImagePlus } from 'lucide-react'

function Slots({ card, highlight }: { card: Scan; highlight: boolean }) {
  return (
    <ol className="wax-track">
      {Array.from({ length: 5 }, (_, i) => {
        const slot = card.slots[i]
        const type = slot?.slice(0, -2)
        const mark = slot?.slice(-1)
        return (
          <li
            key={i}
            title={slot}
            aria-current={
              highlight && card.waxes !== '' && i === Number(card.waxes) ? 'step' : undefined
            }
          >
            {type && type !== '?' ? (
              <img src={itemIcon(type, 'waxes')} width="36" alt={type} />
            ) : slot || !card.waxes ? (
              '?'
            ) : (
              i + 1
            )}
            {slot && slot !== '? ?' && (
              <b style={{ color: mark === '✗' ? '#ff9576' : mark === '✓' ? '#92e2b7' : 'inherit' }}>
                {mark}
              </b>
            )}
          </li>
        )
      })}
    </ol>
  )
}

type Props = {
  card: Scan
  en: boolean
  preview: string
  choose: () => void
  reset: () => void
  children: ReactNode
}
export default function WaxAdvice({ card, en, preview, choose, reset, children }: Props) {
  const manual = !preview
  const [mode, setMode] = useState<'check' | 'edit' | 'advice'>(manual ? 'edit' : 'check')
  const [input, setInput] = useState(() => readBonuses(''))
  const simple = ['Whistle', 'Elf Cap', 'Beesmas Tree Hat'].includes(card.name)
  const stats = manual && simple ? input : readBonuses(card.stats)
  const { name, stars, waxes } = card
  const used = Number(waxes)
  const final = used === 5
  const editing = mode === 'edit'
  const advice = mode === 'advice'
  const tip = recommend(card, stats, en)
  const needsData = waxes === '' || tip?.needsData
  const whistle = name === 'Whistle'
  const tree = name === 'Beesmas Tree Hat'
  const bonus = whistle
    ? [stats.melody ? 'Melody' : '', stats.scp + '% SCP', stats.bms + '% BMS']
        .filter(Boolean)
        .join(' · ')
    : tree
      ? stats.crah + '% Convert Rate at Hive'
      : stats.hah + '% Honey at Hive'
  const guide = guides.find((g) => g.name === name)
  const table = simple ? guide?.debug : undefined
  const { min, max } = waxPoints(card.slots)
  const threshold =
    used > 0 && !final && !(whistle && stats.melody)
      ? table?.rows[Math.max(0, Number(stars) - 3)]?.[used]
      : undefined
  const score = whistle ? stats.scp + 2 * stats.bms : stats.hah
  const wax = tip?.action.match(/(?:Hard|Swirled|Caustic|Soft|Debug) Wax/)?.[0]
  function field(key: 'hah' | 'crah' | 'scp' | 'bms', title: string) {
    return (
      <label>
        {title}
        <input
          type="number"
          min="0"
          step="any"
          defaultValue={input[key] || ''}
          placeholder="0"
          onChange={(e) => setInput({ ...input, [key]: Math.max(0, e.target.valueAsNumber || 0) })}
        />
      </label>
    )
  }
  const details = (
    <div className="whitespace-pre-wrap break-words text-base text-[#c2d2c8]">{card.stats}</div>
  )
  return (
    <div
      className={
        preview && !advice ? 'grid gap-5 md:grid-cols-[minmax(190px,280px)_1fr] items-start' : ''
      }
    >
      {preview && !advice && (
        <img
          className="max-h-[560px] rounded-xl hidden md:block"
          src={preview}
          alt={en ? 'Original screenshot' : 'Исходный скриншот'}
        />
      )}
      <section className="wax-panel">
        <div className="flex items-center gap-3">
          {names.includes(name) && name !== 'Lump Of Coal' && (
            <img src={itemIcon(name)} width="52" alt="" />
          )}
          <div className="min-w-0 flex-1">
            <strong className="text-xl break-words">{name || 'Beequip'}</strong>
            <div className="text-[#ffcb35] tracking-wider" aria-label={stars + ' / 5'}>
              {'★'.repeat(+stars)}
              <span className="text-[#79988c]">{'☆'.repeat(5 - Number(stars))}</span>
            </div>
          </div>
          {!editing && (
            <button className="edit-card" onClick={() => setMode('edit')}>
              <Pencil size={15} />
              {en ? 'Edit' : 'Исправить'}
            </button>
          )}
        </div>
        {!editing && (
          <>
            <Slots card={card} highlight={!advice || !!wax} />
            {waxes !== '' && (
              <div className="text-sm text-[#ffdc81]">
                {en ? 'Wax points' : 'Очки воска'} · {min}
                {min !== max && '–' + max}
              </div>
            )}
            {simple && tip && <div className="text-[#b8d5c8] text-base">{bonus}</div>}
          </>
        )}
        {editing ? (
          <>
            {children}
            {manual && simple && (
              <div key={name}>
                {whistle ? (
                  <>
                    {field('scp', 'Super Critical Power (%)')}
                    {field('bms', 'Bee Movespeed (%)')}
                    <label>
                      <input
                        type="checkbox"
                        checked={input.melody}
                        onChange={(e) => setInput({ ...input, melody: e.target.checked })}
                      />{' '}
                      Melody
                    </label>
                  </>
                ) : tree ? (
                  field('crah', 'Convert Rate at Hive (%)')
                ) : (
                  field('hah', 'Honey at Hive (%)')
                )}
              </div>
            )}
          </>
        ) : advice && tip ? (
          <div aria-live="polite">
            <div className="wax-decision">
              <div className="text-sm text-[#b8d5c8]">
                {final
                  ? en
                    ? 'Final result · 5/5'
                    : 'Итог · 5/5'
                  : wax
                    ? (en ? 'Next wax' : 'Следующий воск') + ' · ' + (used + 1) + '/5'
                    : en
                      ? 'Recommendation'
                      : 'Рекомендация'}
              </div>
              <div className="flex items-center gap-3 my-2">
                {wax && <img width="48" src={itemIcon(wax, 'waxes')} alt="" />}
                <h2>{tip.action}</h2>
              </div>
              <div>{tip.reason}</div>
              {guide?.star &&
                name !== 'Beret' &&
                tip.action === 'Hard Wax' &&
                (used === 0 || used === 4) && (
                  <div className="flex items-center gap-2 mt-3 text-sm text-[#bfd5cb]">
                    <img width="30" src={itemIcon('Caustic Wax', 'waxes')} alt="" />
                    <div>
                      <span className="text-green-400">☆</span> Caustic Wax ·{' '}
                      {en
                        ? '4 points on success. Only risk a replaceable item. Failure destroys it.'
                        : '4 очка при успехе. Рискуй, только если есть замена. При неудаче биквип сломается.'}
                    </div>
                  </div>
                )}
            </div>
            {!final && <UpgradeOdds card={card} en={en} />}
            {threshold && (
              <details>
                <summary>{en ? 'When to use Debug Wax' : 'Когда использовать Debug Wax'}</summary>
                {whistle ? 'SCP + 2 × BMS' : 'Honey at Hive'} = {score} · {en ? 'Threshold' : 'Порог'}{' '}
                {threshold}.{' '}
                {score >= parseFloat(threshold)
                  ? en
                    ? 'Consider Debug Wax.'
                    : 'Можно рассмотреть Debug Wax.'
                  : en
                    ? 'Below threshold.'
                    : 'Порог пока не достигнут.'}
              </details>
            )}
            {card.stats &&
              (final ? (
                details
              ) : (
                <details>
                  <summary>{en ? 'All stats' : 'Все статы'}</summary>
                  {details}
                </details>
              ))}
          </div>
        ) : (
          <>
            {tip ? (
              <div className="text-sm text-[#aec6bb]">
                {en
                  ? 'Check the stats and waxes. Missing bonuses count as zero.'
                  : 'Проверь статы и воски. Пропущенные бонусы считаются нулём.'}
              </div>
            ) : (
              <div>{en ? 'No guide for this item yet.' : 'Для этого предмета пока нет гайда.'}</div>
            )}
            {details}
          </>
        )}
        {preview && !advice && (
          <details className="md:hidden">
            <summary>{en ? 'Screenshot' : 'Скриншот'}</summary>
            <img src={preview} alt="" />
          </details>
        )}
        {advice && (
          <a
            className="text-sm text-[#aec6bb] underline"
            target="_blank"
            rel="noreferrer"
            href={
              'https://github.com/its-nfx/WaxLab/issues/new?' +
              new URLSearchParams({
                title: 'Analyzer · ' + (names.includes(name) ? name : 'Beequip'),
                body: [tip?.action, en ? 'Expected result' : 'Ожидаемый результат', ''].join('\n\n'),
              })
            }
          >
            {en ? 'Report a bug on GitHub (public)' : 'Сообщить об ошибке на GitHub (публично)'}
          </a>
        )}
        {guide && advice && (
          <div className="guide catalogue">
            <Entry inline item={en ? localize(guide) : guide} en={en} />
          </div>
        )}
        {!advice && needsData && tip && <div className="text-[#ffdc81]">{tip.reason}</div>}
        <div className="flex gap-3 flex-wrap items-center">
          {advice || (!tip && !editing) ? (
            <button className="btn primary" onClick={choose}>
              <ImagePlus size={19} />
              {final || !tip
                ? en
                  ? 'New screenshot'
                  : 'Новый скриншот'
                : en
                  ? 'Next screenshot'
                  : 'Следующий скриншот'}
            </button>
          ) : (
            <button
              className="btn primary"
              disabled={editing && !!tip && needsData}
              onClick={() => setMode(!tip ? 'check' : needsData ? 'edit' : 'advice')}
            >
              {editing
                ? en
                  ? 'Done'
                  : 'Готово'
                : needsData
                  ? en
                    ? 'Fill in details'
                    : 'Уточнить данные'
                  : en
                    ? 'Looks good'
                    : 'Всё верно'}
              <ArrowRight size={18} />
            </button>
          )}
          <button className="edit-card" onClick={reset}>
            {en ? 'Start over' : 'Начать заново'}
          </button>
        </div>
        {advice && (
          <div className="text-sm text-[#aec6bb]">
            {en ? 'Or paste with Ctrl+V' : 'Или вставь скрин через Ctrl+V'}
          </div>
        )}
      </section>
    </div>
  )
}
