import type { Scan } from './ocr'

// A destroyed Beequip cannot appear in the inventory after a failed Caustic Wax.
export function waxSlot(type: string, mark = '?') {
  if (type === 'Hard Wax') return type + ' ' + mark
  if (type === '?') return mark === '✗' ? 'Hard Wax ✗' : '? ' + mark
  return type + ' ✓'
}

const points: Record<string, number> = {
  'Soft Wax': 1,
  'Hard Wax': 2,
  'Caustic Wax': 4,
  'Debug Wax': 4,
  'Swirled Wax': 0,
}
export function waxPoints(slots: string[]) {
  let min = 0,
    max = 0
  for (const slot of slots) {
    const type = slot.slice(0, -2)
    const value = points[type]
    if (slot.endsWith('✗')) continue
    max += value ?? 4
    if (type !== 'Hard Wax' || slot.endsWith('✓')) min += value ?? 0
  }
  return { min, max }
}

const skip = ['Bottle Cap', 'Camo Bandana', 'Electric Candle', 'Pink Eraser', 'Thimble', 'Warm Scarf']
export const supported = [
  ...skip,
  'Lump Of Coal',
  'Autumn Sunhat',
  'Bandage',
  'Bang Snap',
  'Bead Lizard',
  'Beesmas Top',
  'Beesmas Tree Hat',
  'Beret',
  'Bubble Light',
  'Camphor Lip Balm',
  'Candy Ring',
  'Charm Bracelet',
  'Demon Talisman',
  'Elf Cap',
  'Festive Wreath',
  'Icicles',
  'Kazoo',
  'Lei',
  'Paper Angel',
  'Paperclip',
  'Peppermint Antennas',
  'Pinecone',
  'Pink Shades',
  'Poinsettia',
  'Reindeer Antlers',
  'Rose Headband',
  'Single Mitten',
  'Smiley Sticker',
  'Snowglobe',
  'Snow Tiara',
  'Sweatband',
  'Thumbtack',
  'Toy Drum',
  'Toy Horn',
  'Whistle',
].sort()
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

type Card = Pick<Scan, 'name' | 'stars' | 'waxes' | 'slots'> & { stats?: string }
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
  if (skip.includes(name))
    return tip(
      stop,
      en
        ? 'The Basics guide recommends saving your wax for another item.'
        : 'По гайду лучше сохранить воск для другого биквипа.',
    )
  if (name === 'Lump Of Coal')
    return tip(
      en ? 'No recommendation' : 'Нет рекомендации',
      en ? 'This item has no waxing guide yet.' : 'Для этого предмета пока нет схемы ваксинга.',
    )
  if (waxes === '')
    return tip(check, en ? 'Select how many waxes were used.' : 'Укажи, сколько восков использовано.')
  if (!['Whistle', 'Elf Cap', 'Beesmas Tree Hat'].includes(name)) return otherAdvice(card, stats, en)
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
  const { min, max } = waxPoints(slots)
  if (min >= 4)
    return tip(
      swirl,
      en
        ? 'You have 4+ points but the bonus is below target. Reroll the seed.'
        : 'Есть 4+ очка, но бонус ниже цели. Смени сид.',
    )
  if (slots.length !== next - 1 || max >= 4)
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
        ? 'Below 5.6% with fewer than 4 points. Only risk a replaceable hat for a high CRAH roll.'
        : 'CRAH ниже 5,6%, меньше 4 очков. Рискуй ради высокого CRAH, только если шапку легко заменить.',
    )
  if (next === 4)
    return tip(
      hard,
      en
        ? 'Under 4 points. Try once more for 2+ Honey at Hive.'
        : 'Меньше 4 очков. Попробуй ещё раз получить 2+ Honey at Hive.',
    )
  return tip(
    discard,
    en
      ? 'Below target with too few points to reroll.'
      : 'Бонус ниже цели, а очков слишком мало для нового ролла.',
  )
}

function otherAdvice(card: Card, stats: Bonuses, en: boolean) {
  const { name, slots } = card,
    n = slots.length + 1,
    stars = Number(card.stars)
  const text = card.stats ?? ''
  const lines = text.split(/\r?\n/).map((x) => x.trim())
  function stat(pattern: RegExp, part: 'base' | 'total' = 'total') {
    const line = lines.find((x) => pattern.test(x)) || ''
    const base = line.match(/\(([\d.,]+)\s*[+-]/)?.[1]
    const total = line.split('(')[0].match(/\d+(?:[.,]\d+)?/)?.[0]
    return Number(((part === 'base' && base) || total || '0').replace(',', '.'))
  }
  const tr = (a: string, b: string) => (en ? a : b)
  const H = hard,
    S = swirl,
    C = 'Caustic Wax',
    stop = tr('Stop waxing', 'Остановись'),
    discard = tr('Discard', 'Выбросить'),
    save = tr('Save for Turpentine', 'Оставь под Turpentine')
  const tip = (action: string, reason: string) => ({ action, reason, needsData: false })
  const unclear = () =>
    tip(
      tr('Check the guide', 'Сверься с гайдом'),
      tr('No single recommendation for these stats.', 'Для этих статов нет однозначной рекомендации.'),
    )
  const missing = () => ({
    action: tr('Check the card', 'Проверь карточку'),
    reason: tr('Confirm the wax types and results.', 'Уточни типы восков и результаты.'),
    needsData: true,
  })
  const { min, max } = waxPoints(slots)
  const caustic = slots.includes('Caustic Wax ✓')
  const points = (low: string, label: string, high = S) =>
    min < 4 && max >= 4
      ? missing()
      : tip(
          min >= 4 ? high : low,
          label +
            ' · ' +
            tr(min >= 4 ? '4+ points' : 'Under 4 points', min >= 4 ? '4+ очка' : 'Меньше 4 очков'),
        )
  const goal = (action: string, label: string) => tip(action, tr('Target · ', 'Цель · ') + label)
  const three = (label: string) => goal(H, label)
  const standard = (hit: boolean, label: string, last = discard) =>
    n <= 3 ? three(label) : hit ? goal(H, label) : points(n === 5 ? last : H, label)
  const hunt = (hit: boolean, label: string, success = stop) =>
    goal(hit ? success : n === 1 ? C : S, label)
  const { hah, scp, bms, melody } = stats
  const bap = stat(/\bBee Ability Pollen\b/i),
    life = stat(/Ability Token Lifespan/i)
  const ar = stat(/^(?!.*Hive Bonus).*Ability Rate/i)
  const red = stat(/\bRed Pollen\b/i),
    bfc = stat(/Blue Field Capacity/i)
  const cp = stat(/^(?!.*Super).*Crit(?:ical)? Power/i)
  const attack = lines.some(
    (l) => /Hive Bonus/i.test(l) && /\bBee Attack\b/i.test(l) && !/(Red|White|Blue) Bee Attack/i.test(l),
  )
  const link = /Token Link/i.test(text)
  if (n > 5)
    return tip(
      tr('Waxing complete', 'Ваксинг завершён'),
      tr('All five slots are used.', 'Все пять слотов заняты.'),
    )
  switch (name) {
    case 'Bandage':
      return hunt(attack, 'Bee Attack · Hive Bonus')
    case 'Bead Lizard':
      return hunt(link, 'Token Link', H)
    case 'Charm Bracelet':
      return hunt(melody, 'Melody')
    case 'Lei':
      return hunt(/(Red|Blue) Boost/i.test(text), 'Red Boost / Blue Boost')
    case 'Smiley Sticker':
      return hunt(/Honey Mark/i.test(text), 'Honey Mark', H)
    case 'Demon Talisman':
      return hunt(/Inferno/i.test(text) || scp >= 4, 'Inferno / 4+ SCP')
    case 'Autumn Sunhat': {
      if (n === 1)
        return tip(
          tr('Caustic Wax or Hard Wax', 'Caustic Wax или Hard Wax'),
          'WP → Caustic Wax · WFC / AR → Hard Wax',
        )
      if (!caustic && slots.some((x) => x.startsWith('?'))) return missing()
      return goal(
        !caustic || stat(/\bWhite Pollen/i) >= 4 || stat(/White Field Capacity/i) >= 10 ? H : S,
        caustic ? '4+ WP / 10+ WFC' : 'WFC / AR',
      )
    }
    case 'Bang Snap': {
      const plus = text.match(/\b(Buzz|Red|Blue) Bomb\s*\+/i)?.[1]
      const match = plus && new RegExp(plus + ' Bomb(?!\\s*\\+)', 'i').test(text)
      return goal(
        n === 1 ? C : !plus ? S : match ? H : 'Soft Wax',
        plus ? plus + ' Bomb + ' + plus + ' Bomb+' : 'Buzz / Red / Blue Bomb+',
      )
    }
    case 'Beesmas Top':
      return n === 1 && cp < 4
        ? tip(stop, tr('Start at 4+ Critical Power.', 'Начинай с 4+ Critical Power.'))
        : standard(cp >= 6, '6+ Critical Power')
    case 'Beret':
      if (caustic)
        return goal(
          bfc || /Blue Boost|%\s*Capacity/i.test(text) ? H : S,
          'Blue Field Capacity / Capacity / Blue Boost',
        )
      return standard(bfc >= 1, '1+ Blue Field Capacity')
    case 'Bubble Light':
      return standard(bms >= 1, '1+ Bee Movespeed')
    case 'Camphor Lip Balm': {
      const gold = stat(/Gold Bubble Pollen/i),
        bp = stat(/^(?!.*Gold).*Bubble Pollen/i)
      return n === 1
        ? goal(C, 'Gold Bubble Pollen')
        : gold < 5 || (gold === 5 && stars <= 4 && bp <= 15)
          ? goal(H, 'Bubble Pollen')
          : unclear()
    }
    case 'Candy Ring': {
      const goo = stat(/Honey Per Goo/i)
      const label = 'Honey at Hive / Honey Per Goo'
      if (n === 1) return hah < 3 ? goal(C, label) : hah > 4 ? goal(H, label) : unclear()
      if (goo > 3 || hah > 5) return goal(H, label)
      if (caustic && !/Honey From Tokens?/i.test(text) && goo < 3)
        return goal(S, 'Honey From Tokens / 6+ HaH / 3 Honey Per Goo')
      if (n === 2) {
        if (stars > 3 && slots[0].includes('?')) return missing()
        return goal(stars <= 3 || slots[0] === 'Hard Wax ✗' ? C : S, label)
      }
      return goal(
        n < 5 ? S : stars === 5 && stat(/Honey at Hive/i, 'base') === 5 ? save : discard,
        label,
      )
    }
    case 'Festive Wreath':
      if (stars >= 4 && stat(/Mark Duration/i, 'base') === 8 && stat(/Ability Rate/i, 'base') === 1)
        return tip(H, tr('Preserve the 8 MD / 1 AR base.', 'Сохрани базу 8 MD / 1 AR.'))
      if (n > 1 && !caustic) return unclear()
      if (n > 1 && (hah >= 3 || (hah >= 1 && stars === 5)))
        return tip(tr('Check Debug Wax', 'Проверь Debug Wax'), 'Honey at Hive · ' + hah)
      return goal(n === 1 || hah ? C : S, 'Honey at Hive')
    case 'Icicles':
      return standard(stat(/Monster Respawn Time/i) >= 1, '1+ Monster Respawn Time', H)
    case 'Kazoo': {
      const score = Math.round((cp + 1.8 * scp) * 100) / 100
      const label = score + ' Critical Power'
      if (n === 1) return goal(C, 'Critical Power / SCP')
      const alt = stars >= (n === 2 ? 5 : 4) ? S : C
      if (n === 3 && score === 3) return tip(H + ' / ' + alt, label)
      return tip(score >= (n === 2 ? 2.1 : n === 3 ? 3 : 3.6) ? H : alt, label)
    }
    case 'Paper Angel':
      return standard(bap + (life >= 4 ? life / 2 : 0) >= 1, '1+ Bee Ability Pollen')
    case 'Paperclip':
      return goal(
        n === 1 ? C : link || bap + life / 2 >= 1.5 ? H : S,
        'Token Link / 1.5+ Bee Ability Pollen',
      )
    case 'Peppermint Antennas':
      return standard(
        stat(/Hive Bonus.*Bee Ability Rate/i) >= 1 || ar >= 3,
        '1+ Bee Ability Rate / 3+ Ability Rate',
      )
    case 'Pinecone': {
      const cap = /Pine Tree (?:Field )?Capacity/i
      if (stat(cap, 'base') < 14)
        return tip(
          stop,
          tr(
            'Check the base first. This plan requires 14+ Pine Tree Capacity.',
            'Проверь базу. Схема рассчитана на 14+ Pine Tree Capacity.',
          ),
        )
      if (n >= 4 && stat(cap) === 15)
        return points(
          H,
          tr(
            'Swirl only if worth using Turpentine.',
            'Меняй сид только если готов потратить Turpentine.',
          ),
          S + ' / ' + H,
        )
      return goal(H, '16+ Pine Tree Capacity')
    }
    case 'Pink Shades': {
      const focus = /\bFocus\b/i.test(text),
        scc = stat(/Super Crit(?:ical)? Chance/i)
      const pick = (action: string) => goal(action, 'Focus / SCP / SCC')
      if (n === 1) return pick(C)
      if (stars <= 2) return pick(focus || scp || scc ? H : S)
      if (scp && scc) return pick(H)
      if (scc) return pick(stars >= (n === 5 ? 5 : 4) ? S : H)
      if (!scp) return !focus ? unclear() : pick(n >= 4 && stars === 3 ? H : S)
      if (n <= 3) return pick(scp > 4 ? H : S)
      return scp > 3 || (focus && stars === 3) ? pick(H) : focus ? unclear() : pick(S)
    }
    case 'Poinsettia': {
      const score = red + stat(/Bee Gather Pollen/i) / 1.5
      if (n <= 3) return three('Red Pollen')
      if (score <= 4) return points(n === 5 ? discard : H, 'Red Pollen ≤ 4')
      return goal(n === 5 && score < 6 ? discard : H, n === 5 ? '6+ Red Pollen' : '5+ Red Pollen')
    }
    case 'Reindeer Antlers': {
      const cap = stat(/Hive Bonus.*%\s*Capacity/i)
      if (n === 1) return tip(H + ' / ' + C, 'Capacity → Hard Wax · Baby Love → Caustic Wax')
      if (/Baby Love/i.test(text)) return goal(stop, 'Baby Love')
      if (/Bond From Treats/i.test(text)) return goal(H, 'Bond From Treats')
      if (caustic && cap < 3) return goal(S, 'Baby Love / Bond From Treats / 3+ Capacity')
      return standard(
        cap >= (n === 5 ? 3 : 2),
        n === 5 ? '3+ Capacity' : '2+ Capacity',
        stars === 5 ? save : H + ' / ' + discard,
      )
    }
    case 'Rose Headband': {
      const limit = Math.max(55, 51 + 2 * n)
      return goal(
        stat(/^(?!.*Hive Bonus).*Convert Amount/i) >= limit || (n > 1 && attack) ? H : n === 1 ? C : S,
        limit + '+ Convert Amount / Bee Attack',
      )
    }
    case 'Single Mitten':
      if (n <= 3 || red >= 4) return goal(H, '4+ Red Pollen')
      if (n === 4)
        return points(
          H,
          tr(
            'Swirl only if Red Pollen improved at least twice.',
            'Меняй сид только если Red Pollen вырос минимум дважды.',
          ),
          S + ' / ' + H,
        )
      return points(H, 'Red Pollen ≤ 3')
    case 'Snowglobe':
      return n === 5 && ar ? unclear() : standard(ar > 0, 'Ability Rate', H)
    case 'Snow Tiara':
      return goal(n >= 4 && stars >= 4 && bfc < 4.5 ? S : H, '4.5+ Blue Field Capacity')
    case 'Sweatband': {
      const best = Math.max(
        stat(/Red Gather Amount/i) + red,
        stat(/White Gather Amount/i) + stat(/White Pollen/i),
      )
      const limit = n === 5 ? 24 : 23
      return standard(best >= limit, limit + '+ Red / White Gather Amount', H)
    }
    case 'Thumbtack': {
      const rba = /Red Bee Attack/i
      if (stat(rba, 'base') === 3) return tip(n === 1 ? H + ' / ' + C : H, '3 Red Bee Attack')
      if (stars === 5)
        return goal(n === 1 ? C : attack || slots.includes(S + ' ✓') ? H : S, 'Bee Attack · Hive Bonus')
      return standard(stat(rba) >= 3, '3+ Red Bee Attack', C)
    }
    case 'Toy Drum':
      return standard(
        bap >= (n === 5 ? 3 : 2),
        (n === 5 ? '3' : '2') + '+ Bee Ability Pollen',
        stars === 5 ? save : discard,
      )
    case 'Toy Horn':
      return standard(bap >= 1, '1+ Bee Ability Pollen')
    default:
      return null
  }
}
