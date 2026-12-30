import { useState } from 'react'
import { guides } from '../data/beequips'
import { itemIcon } from '../utils/icons'
import type { Scan } from '../utils/ocr'
import { readBonuses, recommend, supported } from '../utils/recommend'

export default function WaxAdvice({ card, en }: { card: Scan; en: boolean }) {
  const [stats, setStats] = useState(() => readBonuses(card.stats))
  const tip = recommend(card, stats, en)
  if (!tip)
    return (
      <p className="text-sm">
        {en ? 'Wax advice is available for ' : 'Рекомендации пока доступны для '}
        {supported.join(', ')}.
      </p>
    )
  const whistle = card.name === 'Whistle'
  const used = Number(card.waxes)
  const table = guides.find((g) => g.name === card.name)?.debug
  const row = table?.rows[Math.max(0, Number(card.stars) - 3)]
  const threshold =
    card.waxes && used > 0 && used < 5 && !(whistle && stats.melody) ? row?.[used] : undefined
  const score = whistle ? stats.scp + 2 * stats.bms : stats.hah
  const wax = ['Hard Wax', 'Swirled Wax', 'Caustic Wax'].find((w) => tip.action.includes(w))
  function field(key: 'hah' | 'crah' | 'scp' | 'bms', title: string) {
    return (
      <label>
        {title}
        <input
          type="number"
          min="0"
          step="any"
          defaultValue={stats[key] || ''}
          placeholder="0"
          onChange={(e) => setStats({ ...stats, [key]: Math.max(0, e.target.valueAsNumber || 0) })}
        />
      </label>
    )
  }
  return (
    <section className="rounded-2xl bg-[#192f28] p-5 min-w-0">
      <div aria-live="polite">
        <div className="text-sm font-bold text-[#aec6bb]">
          {card.name} ·{' '}
          {card.waxes && used < 5
            ? en
              ? `Wax ${used + 1} of 5`
              : `Воск ${used + 1} из 5`
            : en
              ? 'Waxing'
              : 'Ваксинг'}
        </div>
        <div className="flex items-center gap-2 my-2 text-xl font-bold text-[#ffcb35]">
          {wax && <img width="34" alt="" src={itemIcon(wax, 'waxes')} />}
          {tip.action}
        </div>
        <div>{tip.reason}</div>
      </div>
      <div className="border-t border-white/10 mt-4 pt-3 text-sm">
        <div className="font-bold mb-1">
          {en ? 'Target' : 'Цель'} ·{' '}
          {whistle
            ? 'Melody / 4+ SCP / 2+ SCP + BMS'
            : card.name === 'Elf Cap'
              ? '2+ Honey at Hive'
              : en
                ? '5.6%+ CRAH (ideally 6.1%+)'
                : '5,6%+ CRAH (в идеале 6,1%+)'}
        </div>
        {en
          ? 'Verify bonuses below. Missing values count as zero.'
          : 'Проверь бонусы. Пропущенные значения считаются нулём.'}
        {whistle ? (
          <>
            {field('scp', 'Super Critical Power (%)')}
            {field('bms', 'Bee Movespeed · Hive Bonus (%)')}
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={stats.melody}
                onChange={(e) => setStats({ ...stats, melody: e.target.checked })}
              />{' '}
              Melody
            </label>
          </>
        ) : card.name === 'Elf Cap' ? (
          field('hah', 'Honey at Hive (%)')
        ) : (
          field('crah', 'Convert Rate at Hive · Hive Bonus (%)')
        )}
        {threshold && (
          <details>
            <summary>{en ? 'When to use Debug Wax' : 'Когда использовать Debug Wax'}</summary>
            <div className="mt-2">
              {whistle ? 'SCP + 2 × BMS' : 'Honey at Hive'} = {score}. {en ? 'Threshold' : 'Порог'}{' '}
              {threshold}.{' '}
              {score >= parseFloat(threshold)
                ? en
                  ? 'Consider Debug Wax before continuing.'
                  : 'Можно использовать Debug Wax вместо обычного воска.'
                : en
                  ? 'Below threshold.'
                  : 'Порог пока не достигнут.'}
            </div>
          </details>
        )}
      </div>
    </section>
  )
}
