import type { Scan } from './ocr'

// A destroyed Beequip cannot appear in the inventory after a failed Caustic Wax.
export function waxSlot(type: string, mark = '?') {
  if (type === 'Hard Wax') return type + ' ' + mark
  if (type === '?') return mark === '✗' ? 'Hard Wax ✗' : '? ' + mark
  return type + ' ✓'
}

export const supported = ['Elf Cap', 'Whistle', 'Beesmas Tree Hat']
export type Bonuses = { hah: number; crah: number; scp: number; bms: number; melody: boolean }

// Read the total, never the base or the increment in parentheses.
export function readBonuses(text: string): Bonuses {
  const lines = text.split(/\r?\n/).map((line) => line.replace(/\([^)]*\)/g, ''))
  function value(stat: RegExp) {
    const line = lines.find((line) => stat.test(line))
    const amount = line?.match(/\d+(?:[.,]\d+)?/)?.[0]
    return amount ? Number(amount.replace(',', '.')) : 0
  }
  return {
    hah: value(/\b(honey at hive|hah)\b/i),
    crah: value(/\b(convert rate at hive|crah)\b/i),
    scp: value(/\b(super crit(?:ical)? power|scp)\b/i),
    bms: value(/\b(bee move\s*speed|bms)\b/i),
    melody: /\bmelody\b/i.test(text),
  }
}

type Card = Pick<Scan, 'name' | 'stars' | 'waxes' | 'slots'>
const hard = 'Hard Wax',
  swirl = 'Swirled Wax'

export function recommend(card: Card, stats: Bonuses, en: boolean) {
  const { name, slots, waxes } = card
  const { hah, crah, scp, bms, melody } = stats
  const next = Number(waxes) + 1,
    stars = Number(card.stars)
  const stop = en ? 'Stop waxing' : 'Остановись'
  const discard = en ? 'Discard' : 'Выбросить'
  const check = en ? 'Check the card' : 'Проверь карточку'
  function tip(action: string, reason: string) {
    return { action, reason, needsData: action === check }
  }
  if (!supported.includes(name)) return null
  if (waxes === '')
    return tip(check, en ? 'Select how many waxes were used.' : 'Укажи, сколько восков использовано.')
  if (next > 5) {
    const reached =
      name === 'Whistle'
        ? melody || scp >= 4 || (scp >= 2 && bms > 0)
        : name === 'Elf Cap'
          ? hah >= 2
          : crah >= 5.6
    const ideal = name === 'Beesmas Tree Hat' && crah >= 6.1
    return tip(
      ideal
        ? en
          ? 'Ideal CRAH roll'
          : 'Отличный CRAH'
        : reached
          ? en
            ? 'Target reached'
            : 'Цель достигнута'
          : en
            ? 'Below target'
            : 'Ниже цели',
      en ? 'All five slots are used.' : 'Все пять слотов заняты.',
    )
  }
  if (name === 'Whistle') {
    if (melody || scp >= 4 || (scp >= 2 && bms > 0))
      return tip(
        stop,
        melody
          ? en
            ? 'You already have Melody.'
            : 'Уже есть Melody.'
          : scp >= 4
            ? en
              ? 'You reached 4+ SCP.'
              : 'Уже есть 4+ SCP.'
            : en
              ? 'You have 2+ SCP with Bee Movespeed.'
              : 'Есть 2+ SCP вместе с Bee Movespeed.',
      )
    if (next === 1)
      return tip(
        'Caustic Wax',
        en
          ? 'Aim for Melody, Super Critical Power or Bee Movespeed.'
          : 'Цель — Melody, Super Critical Power или Bee Movespeed.',
      )
    if (!bms && !scp)
      return tip(
        swirl,
        en ? 'No Melody, SCP or Bee Movespeed yet.' : 'Пока нет Melody, SCP и Bee Movespeed.',
      )
    if (!bms && (scp < 2 || (scp < 3 && next <= 3)))
      return tip(
        swirl,
        en ? 'SCP alone is too low for this slot.' : 'Для этого слота одного SCP пока мало.',
      )
    const threshold = bms || scp >= 3 ? (next === 5 ? 4 : 3) : next === 5 ? 3 : 2
    if (stars === threshold)
      return tip(
        en ? 'Stop or use Swirled Wax' : 'Остановись или используй Swirled Wax',
        en
          ? `At exactly ${threshold}★ the guide leaves the choice open. Stop to keep this roll.`
          : `Ровно ${threshold}★. Гайд оставляет выбор за тобой. Чтобы сохранить текущие статы, остановись.`,
      )
    return tip(
      stars < threshold ? stop : swirl,
      en
        ? `Your potential is ${stars}★, ${stars < threshold ? 'below' : 'above'} the ${threshold}★ threshold.`
        : `Потенциал ${stars}★ ${stars < threshold ? 'ниже' : 'выше'} порога ${threshold}★.`,
    )
  }
  const tree = name === 'Beesmas Tree Hat'
  if (next <= 3)
    return tip(
      hard,
      en
        ? 'Use Hard Wax for each of the first three slots.'
        : 'На первые три слота используй Hard Wax независимо от успехов.',
    )
  if (tree ? crah >= 5.6 : hah >= 2)
    return tip(
      hard,
      tree
        ? en
          ? 'CRAH is at least 5.6%. Keep this roll and aim for 6.1%+.'
          : 'CRAH уже от 5,6%. Сохрани ролл и стремись к 6,1%+.'
        : en
          ? 'You have 2+ Honey at Hive. Keep improving it.'
          : 'Уже есть 2+ Honey at Hive. Продолжай улучшать этот бонус.',
    )
  const causticCounts = !tree || next === 5
  const wins = slots.filter((s) => s === 'Hard Wax ✓').length
  if (causticCounts && slots.some((s) => s.startsWith('Caustic Wax ')))
    return tip(
      swirl,
      tree
        ? en
          ? 'CRAH is below 5.6% and Caustic Wax succeeded.'
          : 'CRAH ниже 5,6%, но Caustic Wax сработал.'
        : en
          ? 'Caustic Wax succeeded, but Honey at Hive is below 2. Reroll the seed with Swirled Wax.'
          : 'Caustic Wax сработал, но Honey at Hive ниже 2. Используй Swirled Wax, чтобы сменить сид.',
    )
  if (wins >= 2)
    return tip(
      swirl,
      en
        ? `Hard Wax succeeded ${wins} times, but the bonus is below target.`
        : `Hard Wax сработал ${wins} раза, но бонус всё ещё ниже цели.`,
    )
  const possible = (wax: string) =>
    slots.filter((s) => !s.endsWith('✗') && (s.startsWith(wax) || s.startsWith('?'))).length
  if (slots.length !== next - 1 || possible(hard) >= 2 || (causticCounts && possible('Caustic Wax')))
    return tip(
      check,
      en
        ? 'Fill in missing wax types and outcomes to choose the next wax.'
        : 'Уточни типы воска и отметки ✓/✗, от них зависит выбор.',
    )
  if (next === 4 && tree)
    return tip(
      en ? 'Discard or risk Caustic Wax' : 'Выбросить или рискнуть с Caustic Wax',
      en
        ? 'Below 5.6% with fewer than two Hard Wax successes. Only risk a replaceable hat for a high CRAH roll.'
        : 'CRAH ниже 5,6%, Hard Wax сработал меньше двух раз. Рискуй ради высокого CRAH, только если шапку легко заменить.',
    )
  if (next === 4)
    return tip(
      hard,
      en
        ? 'Fewer than two Hard Wax successes. Try once more for 2+ Honey at Hive.'
        : 'Hard Wax сработал меньше двух раз. Попробуй ещё раз получить 2+ Honey at Hive.',
    )
  return tip(
    discard,
    en
      ? 'Below target with too few successful waxes to reroll.'
      : 'Бонус ниже цели, а успешных восков слишком мало для нового ролла.',
  )
}
