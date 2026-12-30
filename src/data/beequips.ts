type Choice = [condition: string, action: string]
type Step = [slot: string, ...choices: Choice[]]
export type Guide = {
  name: string
  steps: Step[]
  note?: string
  star?: boolean
  advanced?: string
  debug?: { stat: string; rows: string[][] }
}
const H = 'Hard Wax',
  S = 'Swirled Wax',
  C = 'Caustic Wax',
  stop = 'Остановись',
  discard = 'Выбросить'
const first: Step = ['1-й воск', ['', C]]
const three: Step = ['1–3-й воск', ['', 'Hard Wax × 3']]
const next = (...choices: Choice[]): Step => ['2–5-й воск', ...choices]
const target = (goal: string, action = stop): Step[] => [
  first,
  next([goal, action], ['Пока не выпало', S]),
]
const end = (goal: string, miss: string, last = discard): Step[] => [
  three,
  ['4-й воск', [goal, H], [miss, S], ['Иначе', H]],
  ['5-й воск', [goal, H], [miss, S], ['Иначе', last]],
]
const ability = '1+ Bee Ability Pollen'
const noAbility = '0 Bee Ability Pollen и 2–3 успеха Hard Wax'
const plans: Record<string, Step[]> = {
  'Autumn Sunhat': [
    ['1-й воск · выбери цель', ['Нужен WP', C], ['Нужны WFC или AR', 'Hard Wax × 5']],
    ['2–5-й воск · после Caustic Wax', ['WP < 4 и WFC < 10', S], ['WP ≥ 4 или WFC ≥ 10', H]],
  ],
  Bandage: target('Есть Bee Attack Hive Bonus'),
  'Bang Snap': [
    first,
    next(
      ['Нет Buzz Bomb+, Blue Bomb+ или Red Bomb+', S],
      ['Bomb+ есть, но тип Bomb другой', 'Soft Wax'],
      ['Типы Bomb и Bomb+ совпали', H],
    ),
  ],
  'Bead Lizard': target('Есть Token Link', H),
  'Beesmas Top': end('6+ Critical Power', 'До 5 Critical Power и 2–3 успеха Hard Wax'),
  'Beesmas Tree Hat': [
    three,
    [
      '4-й воск',
      ['CRAH ≥ 5,6%', H],
      ['CRAH < 5,6% и 2+ успеха Hard Wax', S],
      ['Иначе', 'Выбросить или рискнуть с Caustic Wax'],
    ],
    [
      '5-й воск',
      ['CRAH ≥ 5,6%', H],
      ['CRAH < 5,6% и (2+ успеха Hard Wax или сработал Caustic Wax)', S],
      ['Иначе', discard],
    ],
  ],
  Beret: [
    ...end('1+ Blue Field Capacity', 'Нет BFC и 2+ успеха Hard Wax'),
    [
      'Отдельный случай · если уже сработал Caustic Wax без BFC',
      ['Есть Blue Boost или +% Capacity / BFC', H],
      ['Нет ни одного из этих бонусов', S],
    ],
  ],
  'Bubble Light': end('1+ Bee Movespeed', '0 Bee Movespeed и 2–3 успеха Hard Wax'),
  'Camphor Lip Balm': [
    first,
    next(
      ['Меньше 5 GBP', H],
      ['Ровно 5 GBP, до 4★ и до 15 BP включительно', H],
      ['Другие сочетания', 'Обычная схема не указана'],
    ),
  ],
  'Candy Ring': [
    [
      '1-й воск',
      ['Ниже 3 Honey at Hive', C],
      ['3–4 Honey at Hive', 'В гайде не указано'],
      ['Выше 4 Honey at Hive', H],
    ],
    [
      'После Caustic Wax · цель для Swirled Wax',
      ['Ещё нет Honey From Tokens, 6+ Honey at Hive или 3 Honey Per Goo', S],
      ['Есть хотя бы один из трёх бонусов', 'Сверься со своим слотом ниже'],
    ],
    [
      '2-й воск',
      ['Honey Per Goo > 3 или Honey at Hive > 5', H],
      ['Иначе, если Hard Wax не сработал или 0–3★', C],
      ['Остальные случаи', S],
    ],
    ['3–4-й воск', ['Honey Per Goo > 3 или Honey at Hive > 5', H], ['Иначе', S]],
    [
      '5-й воск',
      ['Honey Per Goo > 3 или Honey at Hive > 5', H],
      ['Иначе, если 5★ и базовый Honey at Hive равен 5', 'Оставь под Turpentine'],
      ['Остальные случаи', discard],
    ],
  ],
  'Charm Bracelet': target('Есть Melody'),
  'Demon Talisman': target('Есть Inferno или 4+ Super Critical Power'),
  'Elf Cap': end('2+ Honey at Hive', '0–1 Honey at Hive и (2+ успеха Hard Wax или сработал Caustic Wax)'),
  'Festive Wreath': [
    [
      'Выбери схему',
      ['8 MD, 1 AR и 4–5★', 'Только Hard Wax × 5'],
      ['Любая другая база', 'Начни с Caustic Wax'],
    ],
    [
      '2–5-й воск · только после Caustic Wax',
      ['Нет Honey at Hive', S],
      ['1–2 Honey at Hive и 0–4★', C],
      ['1–2 при 5★ или 3+ при любых ★', 'См. редкий вариант ниже'],
    ],
  ],
  Icicles: [three, ['4–5-й воск', ['0 Monster Respawn Time и 2+ успеха Hard Wax', S], ['Иначе', H]]],
  Kazoo: [
    first,
    [
      '2-й воск · Critical Power',
      ['2,1+', H],
      ['До 2 включительно, 5★', S],
      ['До 2 включительно, 0–4★', C],
    ],
    [
      '3-й воск · Critical Power',
      ['Выше 3', H],
      ['Ровно 3', 'В гайде два варианта'],
      ['Ниже 3, 4–5★', S],
      ['Ниже 3, 0–3★', C],
    ],
    [
      '4–5-й воск · Critical Power',
      ['3,6+', H],
      ['До 3,5 включительно, 4–5★', S],
      ['До 3,5 включительно, 0–3★', C],
    ],
  ],
  Lei: target('Есть Red Boost или Blue Boost'),
  'Paper Angel': end(ability, noAbility),
  Paperclip: [first, next(['Есть Token Link или 1,5+ Bee Ability Pollen', H], ['Иначе', S])],
  'Peppermint Antennas': end(
    '1 Bee Ability Rate Hive Bonus или 3+ зелёного Ability Rate',
    'Оба условия не выполнены, но воск сработал 2+ раза',
  ),
  Pinecone: [
    three,
    ['4-й воск', ['15 Capacity, 2+ успеха воска и стоит тратить Turpentine', S], ['Иначе', H]],
    ['5-й воск', ['15 Capacity, 2+ успеха Hard Wax и стоит тратить Turpentine', S], ['Иначе', H]],
  ],
  'Pink Shades': [
    first,
    [
      '2–5-й воск · только 0–2★',
      ['Нет Focus, Super Critical Power (SCP) и Super Critical Chance (SCC)', S],
      ['Есть хотя бы один из них', H],
    ],
    [
      '2–3-й воск · 3–5★',
      ['Только Focus', S],
      ['SCP без SCC', 'До 4 включительно — Swirled Wax, выше — Hard Wax'],
      ['SCC без SCP', '3★ — Hard Wax, 4–5★ — Swirled Wax'],
      ['SCC и SCP', H],
    ],
    [
      '4–5-й воск · 3–5★',
      ['Только Focus', '3★ — Hard Wax, 4–5★ — Swirled Wax'],
      ['SCP без SCC', 'Смотри ниже'],
      ['SCC без SCP', '4-й — Swirled Wax от 4★, 5-й — только при 5★. Иначе Hard Wax'],
      ['SCC и SCP', H],
    ],
    [
      '4–5-й · SCP без SCC',
      ['SCP ≤ 3 без Focus', S],
      ['SCP > 3 или 3★ с Focus', H],
      ['SCP ≤ 3 с Focus при 4–5★', 'В гайде не указано'],
    ],
  ],
  Poinsettia: [
    three,
    ['4-й воск', ['До 4 Red Pollen и 2–3 успеха Hard Wax', S], ['Иначе', H]],
    ['5-й воск', ['6+ Red Pollen', H], ['До 4 Red Pollen и 2–3 успеха Hard Wax', S], ['Иначе', discard]],
  ],
  'Reindeer Antlers': [
    ['Выбери цель', ['Capacity Hive Bonus', 'Hard Wax × 3'], ['Baby Love', C]],
    [
      'Ветка Baby Love',
      ['Нет Baby Love, Bond From Treats и 3+ Capacity', S],
      ['Выпал Bond From Treats', 'Дальше только Hard Wax'],
      ['3+ Capacity', 'Перейди к схеме Capacity'],
    ],
    ['4-й воск · Capacity', ['0–1 Capacity и 2–3 успеха Hard Wax', S], ['Иначе', H]],
    [
      '5-й воск · Capacity',
      ['3+ Capacity', H],
      ['0–2 Capacity и 2–4 успеха Hard Wax', S],
      ['Иначе при 5★', 'Оставь под Turpentine'],
      ['Остальные случаи', 'Hard Wax или выбросить'],
    ],
  ],
  'Rose Headband': [
    ['1-й воск', ['55+ зелёного Convert Amount', H], ['Иначе', C]],
    ...[55, 57, 59, 61].map((n, i): Step => [
      i + 2 + '-й воск',
      [n + '+ Convert Amount или есть Bee Attack', H],
      ['Иначе', S],
    ]),
  ],
  'Single Mitten': [
    three,
    ['4-й воск', ['Red Pollen ≤ 3, стат улучшен 2+ раза и Hard Wax сработал 2+ раза', S], ['Иначе', H]],
    ['5-й воск', ['Red Pollen ≤ 3 и 2+ успеха Hard Wax', S], ['Иначе', H]],
  ],
  'Smiley Sticker': target('Есть Honey Mark', 'Только Hard Wax'),
  Snowglobe: [
    three,
    ['4-й воск', ['0 Ability Rate и 2–3 успеха Hard Wax', S], ['Иначе', H]],
    [
      '5-й воск',
      ['0 Ability Rate и 2+ успеха Hard Wax', S],
      ['0 Ability Rate и 0–1 успех Hard Wax', H],
      ['Уже есть Ability Rate', 'В гайде не указано'],
    ],
  ],
  'Snow Tiara': [three, ['4–5-й воск', ['4–5★ и Blue Field Capacity < 4,5', S], ['Иначе', H]]],
  Sweatband: [
    three,
    ['4-й воск', ['RGA и WGA ниже 23, 2–3 успеха Hard Wax', S], ['Иначе', H]],
    ['5-й воск*', ['RGA и WGA ниже 24, 2–4 успеха Hard Wax', S], ['Иначе', H]],
  ],
  Thumbtack: [
    [
      'Начало · смотри базовый RBA',
      ['Меньше 3, до 4★', 'Hard Wax × 3'],
      ['Меньше 3, 5★', C],
      ['Ровно 3', 'Caustic Wax + 4 Hard Wax или безопасно 5 Hard Wax'],
    ],
    ['2–5-й воск · только при базе ниже 3 и 5★', ['Есть BA', H], ['Нет BA', 'Swirled Wax → Hard Wax']],
    ['4-й воск · база ниже 3 и до 4★', ['RBA < 3 и 2+ успеха Hard Wax', S], ['Иначе', H]],
    [
      '5-й воск · база ниже 3 и до 4★',
      ['3+ RBA', H],
      ['RBA < 3 и 2+ успеха Hard Wax', S],
      ['Иначе', 'Caustic Wax ради BA'],
    ],
  ],
  'Toy Drum': [
    three,
    ['4-й воск', ['Bee Ability Pollen < 2 и 2–3 успеха Hard Wax', S], ['Иначе', H]],
    [
      '5-й воск',
      ['3+ Bee Ability Pollen', H],
      ['До 2 включительно и 2+ успеха Hard Wax', S],
      ['Иначе при 5★', 'Оставь под Turpentine'],
      ['Остальные случаи', discard],
    ],
  ],
  'Toy Horn': end(ability, '0 Bee Ability Pollen и 2+ успеха Hard Wax'),
  Whistle: [
    first,
    [
      'Перед каждым следующим воском',
      ['Есть Melody, 4+ Super Crit Power (SCP) или 2+ SCP вместе с Bee Movespeed (BMS)', stop],
      ['Нет ни Melody, ни SCP, ни BMS', S],
      ['Иначе', 'Смотри свой слот'],
    ],
    ['2–3-й воск', ['1–2 SCP', S], ['BMS или 3 SCP', 'Порог 3★']],
    ['4-й воск', ['1 SCP', S], ['2 SCP', 'Порог 2★'], ['BMS или 3 SCP', 'Порог 3★']],
    ['5-й воск', ['1 SCP', S], ['2 SCP', 'Порог 3★'], ['BMS или 3 SCP', 'Порог 4★']],
  ],
}

const info: Omit<Guide, 'steps'>[] = [
  {
    name: 'Autumn Sunhat',
    note: 'WP важнее WFC и доступен только через Caustic Wax.',
    debug: {
      stat: 'WP или WFC',
      rows: [
        ['WP', '4+', '5+'],
        ['WFC', '14+', '14–15+'],
      ],
    },
  },
  {
    name: 'Bandage',
    note: 'Обычно на этом заканчивают. Если готов рискнуть ради зелёного +1 Bee Attack, можно снова применить Caustic Wax.',
  },
  {
    name: 'Bang Snap',
    note: 'Каждый успешный воск заново выбирает Bomb. Поэтому для подбора пары удобен Soft Wax. Ценность даёт именно Bomb+.',
  },
  {
    name: 'Bead Lizard',
    note: 'Token Link заметно повышает цену. Без него важны особенно сильные статы.',
    debug: {
      stat: 'Только для 2–3★',
      rows: [
        ['2 BP + 1 BAP', 'Да', 'Да', '> 3 BP', '> 3 BP'],
        ['2 BAP', 'Да', 'Да', 'Да', 'Да'],
        ['3 BP', 'Да', 'Да', 'Да', '> 4 BP'],
      ],
    },
  },
  { name: 'Beesmas Top', star: true, note: 'Начинай только с 4+ Critical Power.' },
  {
    name: 'Beesmas Tree Hat',
    star: true,
    note: 'Цель — бонус улья Convert Rate at Hive (CRAH) от 5,6%, в идеале от 6,1%. Caustic Wax не открывает уникальных статов. Рискуй только ради особенно высокого CRAH, если шапку легко заменить.',
  },
  {
    name: 'Beret',
    star: true,
    note: 'Caustic Wax не рекомендуется. Спрос на Blue Boost низкий. Если уже есть +% Capacity или BFC, не гонись за Blue Boost.',
  },
  { name: 'Bubble Light' },
  {
    name: 'Camphor Lip Balm',
    note: '1 Gold Bubble Pollen (GBP) = 1 Bubble Pollen (BP). Высокий GBP ценится даже с низким BP. Также ценны 1,07+ Pepper Patch Pollen или 1,06+ вместе с 1%+ Honey From Instant Conversion.',
    debug: {
      stat: 'Bubble Pollen',
      rows: [
        ['0–3★', '19+', '20+', '20+', '21+'],
        ['4★', '18+', '19+', '19+', '20+'],
        ['5★', '17+', '18+', '18+', '18+'],
      ],
    },
    advanced: 'В схеме также указаны 5★ с GBP > 5 или 4★ с 16+ BP. Сначала сверься с таблицей.',
  },
  {
    name: 'Candy Ring',
    star: true,
    debug: {
      stat: 'Honey at Hive',
      rows: [
        ['0–3★', '—', '11+', '12+', '13+'],
        ['4★', '—', '10+', '11+', '12+'],
        ['5★', '9+', '10+', '10+', '11+'],
      ],
    },
    advanced: 'При высоком Honey Per Goo используй Debug Wax только если уже есть Honey From Tokens.',
  },
  {
    name: 'Charm Bracelet',
    note: 'Главная цель — Melody. Honey at Hive и Honey From Tokens бывают только базовыми. Hard Wax имеет смысл лишь ради Starter Zone Field Pollen.',
  },
  {
    name: 'Demon Talisman',
    note: 'Не покупай в Dapper Bear Shop. Ваксинг редко окупается, даже если предмет достался другим способом.',
  },
  {
    name: 'Elf Cap',
    star: true,
    note: 'Convert Rate at Hive влияет на цену, но почти не меняет схему ваксинга.',
    debug: {
      stat: 'Honey at Hive',
      rows: [
        ['0–3★', '6+', '6+', '8+', '9+'],
        ['4★', '6+', '6+', '7+', '8+'],
        ['5★', '5+', '5+', '6+', '7+'],
      ],
    },
  },
  {
    name: 'Festive Wreath',
    note: 'При особой базе Swirled Wax меняет MD. Если пять Hard Wax не дали результата, используй Turpentine и повтори.',
    advanced:
      'После Caustic Wax при 1–2 Honey at Hive и 5★ либо 3+ Honey at Hive с любым потенциалом гайд рекомендует Debug Wax.',
  },
  { name: 'Icicles', advanced: 'Debug Wax стоит рассмотреть только при 3+ Monster Respawn Time.' },
  {
    name: 'Kazoo',
    note: '1 Super Critical Power = 1,8 Critical Power. При ровно 3 на третьем слоте автор допускает Hard Wax и вариант для значений ниже 3.',
    debug: {
      stat: 'Critical Power',
      rows: [
        ['0–3★', '7+', '7,5+', '8+', '8,5+'],
        ['4★', '6,5+', '7+', '7,5+', '8+'],
        ['5★', '6+', '6,5+', '7+', '7,5+'],
      ],
    },
  },
  { name: 'Lei', note: 'Lei полезен только с одним из этих бонусов.' },
  {
    name: 'Paper Angel',
    star: true,
    note: '1 Ability Token Lifespan = 0,5 Bee Ability Pollen. При ваксинге учитывай Lifespan только от 4%.',
    advanced: 'Debug Wax почти никогда не оправдан.',
  },
  {
    name: 'Paperclip',
    star: true,
    note: '1 Ability Token Lifespan = 0,5 Bee Ability Pollen. Максимум самого Bee Ability Pollen — 3.',
    debug: {
      stat: 'Bee Ability Pollen',
      rows: [
        ['0–3★', '2,5+', '2,5+', '3+', '3,5+'],
        ['4★', '2,5+', '2,5+', '3+', '3+'],
        ['5★', '2+', '2,5+', '2,5+', '3+'],
      ],
    },
    advanced: 'Нужен хотя бы 1 Bee Ability Pollen, кроме случаев с 6+ Lifespan.',
  },
  { name: 'Peppermint Antennas', star: true },
  {
    name: 'Pinecone',
    note: 'Только для базы 14+ Capacity. Решает Pine Tree Field Capacity, но Pine Tree Field Pollen сильно влияет на цену. Идеальная база для порога 17* — 15% Capacity, 10% Pollen и 1% Ability Rate.',
    debug: {
      stat: 'Pine Tree Capacity',
      rows: [
        ['0–3★', '—', '18+', '19+', '20+'],
        ['4★', '—', '18+', '18+', '19+'],
        ['5★', '17*', '18+', '18+', '19+'],
      ],
    },
  },
  {
    name: 'Pink Shades',
    debug: {
      stat: 'SCP · 1 SCC = 5 SCP',
      rows: [
        ['0–3★', '9+', '10+', '12+', '13+'],
        ['4★', '7+', '9+', '10+', '12+'],
        ['5★', '6+', '8+', '10+', '11+'],
      ],
    },
  },
  {
    name: 'Poinsettia',
    note: 'Для ваксинга 1,5 Bee Gather Pollen ≈ 1 Red Pollen. Для цены это соотношение не подходит. 12+ Bee Gather Pollen ценится.',
    debug: {
      stat: 'Red Pollen',
      rows: [
        ['0–3★', '—', '15+', '17+*', '18+*'],
        ['4★', '10+', '10+', '12+', '15+'],
        ['5★', '8+', '8+', '10+', '12+'],
      ],
    },
    advanced:
      'Ради Bee Gather Pollen рассматривай Debug только от 20. * Должен оставаться один слот улучшения.',
  },
  {
    name: 'Reindeer Antlers',
    note: 'По оценке автора, на Baby Love в среднем уходит около 400 экземпляров с 5★.',
    debug: {
      stat: 'Capacity',
      rows: [
        ['0–3★', '—', '6+', '7+', '8+'],
        ['4★', '—', '6+', '6+', '7+'],
        ['5★', '4+', '5+', '6+', '6+'],
      ],
    },
  },
  {
    name: 'Rose Headband',
    note: 'Ценность дают оба стата.',
    advanced: 'При 70+ Convert Amount иногда стоит рассмотреть Debug Wax.',
  },
  {
    name: 'Single Mitten',
    star: true,
    note: 'Лимит улучшений Red Pollen для улья — 3. Считай отдельно, сколько раз вырос именно этот стат.',
  },
  {
    name: 'Smiley Sticker',
    note: 'После Honey Mark цель — улучшить Mark Duration и бонус улья.',
    advanced: 'Debug Wax редко оправдан даже при необходимых 2% Mark Duration Hive Bonus.',
  },
  {
    name: 'Snowglobe',
    note: 'Цель — личный Ability Rate пчелы. Спрос низкий, обычно ваксят только для дополнительных аккаунтов.',
  },
  {
    name: 'Snow Tiara',
    debug: {
      stat: 'Blue Field Capacity',
      rows: [
        ['0–3★', '7+', '7,5+', '8+', '8,5+'],
        ['4★', '6,7+', '6,8+', '7+', '7,2+'],
        ['5★', '6,5+', '6,7+', '6,8+', '7+'],
      ],
    },
  },
  {
    name: 'Sweatband',
    star: true,
    note: 'Сравни Red Gather Amount и White Gather Amount. 1% Pollen соответствующего цвета = 1 Gather Amount. Blue Gather Amount учитывай от 26. * В статье оба шага подписаны как 4-й. Второй принят за 5-й.',
    debug: {
      stat: 'Большее из RGA и WGA',
      rows: [
        ['0–3★', '—', '—', '31+', '32+'],
        ['4★', '—', '28+', '29+', '30+'],
        ['5★', '26+', '27+', '28+', '29+'],
      ],
    },
  },
  { name: 'Thumbtack', note: 'RBA — зелёный Red Bee Attack. BA — бонус улья Bee Attack.' },
  {
    name: 'Toy Drum',
    debug: {
      stat: 'Bee Ability Pollen',
      rows: [
        ['0–3★', '—', '6+(3)', '7+(4)', '7+(4)'],
        ['4★', '—', '6+', '6+', '7+(4)'],
        ['5★', '4+', '5+', '6+', '7+(4)'],
      ],
    },
    advanced: 'Число в скобках — сколько слотов должно быть использовано по таблице автора.',
  },
  {
    name: 'Toy Horn',
    star: true,
    debug: {
      stat: 'Bee Ability Pollen',
      rows: [
        ['0–3★', '—', '=4', '=4', '=4'],
        ['4★', '—', '3+', '=4', '=4'],
        ['5★', '—', '3+', '3+', '=4'],
      ],
    },
  },
  {
    name: 'Whistle',
    note: 'Ниже порога остановись, выше используй Swirled Wax. Ровно на пороге автор не уточняет действие.',
    debug: {
      stat: 'Без Melody · SCP · 1 BMS = 2 SCP',
      rows: [
        ['0–3★', '6+', '6+', '7+', '8+'],
        ['4★', '5+', '5+', '6+', '7+'],
        ['5★', '4+', '4+', '6+', '6+'],
      ],
    },
  },
]
export const guides: Guide[] = info.map((g) => ({ ...g, steps: plans[g.name] }))
