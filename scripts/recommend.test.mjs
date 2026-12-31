import { test } from 'node:test'
import assert from 'node:assert/strict'
import { recommend, readBonuses, waxSlot } from '../src/utils/recommend.ts'

const elf = 'Elf Cap',
  tree = 'Beesmas Tree Hat',
  whistle = 'Whistle'
const win = 'Hard Wax ✓',
  miss = 'Hard Wax ✗',
  hard = 'Hard Wax',
  swirl = 'Swirled Wax'
function action(name, slots, stats = {}, stars = 0) {
  return recommend(
    { name, slots, waxes: String(slots.length), stars: String(stars) },
    { ...readBonuses(''), ...stats },
    true,
  )?.action
}
test('parse totals and distinguish bee stats from hive bonuses', () => {
  assert.deepEqual(
    readBonuses('+10% Movespeed\n+19% Critical Power\n+12% Convert At Hive'),
    readBonuses(''),
  )
  assert.deepEqual(
    readBonuses(
      '[Hive Bonus] +5,6% Convert Rate At Hive (4+1.6)\n+2% Honey At Hive (0+2)\n+1% Bee Movespeed\n+3% Super Critical Power\n+Ability: Melody',
    ),
    { hah: 2, crah: 5.6, bms: 1, scp: 3, melody: true },
  )
})
test('Elf Cap counts successes, not attempts', () => {
  assert.equal(action(elf, [win, win]), swirl)
  assert.equal(action(elf, [win, miss, miss]), hard)
  assert.equal(action(elf, [win, win, miss]), swirl)
  assert.equal(action(elf, [win, win, miss, miss], { hah: 2 }), hard)
  assert.equal(action(elf, [win, miss, miss, miss]), 'Discard')
  assert.equal(action(elf, [win, miss, '? ?']), 'Check the card')
})
test('only Hard Wax can show a failure on an existing item', () => {
  for (const wax of ['Soft Wax', 'Caustic Wax', 'Swirled Wax', 'Debug Wax']) {
    for (const mark of ['?', '✗', '✓']) assert.equal(waxSlot(wax, mark), wax + ' ✓')
  }
  assert.equal(waxSlot(hard, '✗'), miss)
  assert.equal(waxSlot(hard), 'Hard Wax ?')
  assert.equal(waxSlot('?', '✗'), miss)
})
test('Elf Cap rerolls a low bonus after Caustic', () => {
  const slots = [waxSlot('Caustic Wax'), waxSlot('Soft Wax'), miss]
  assert.equal(action(elf, slots, { hah: 0 }, 5), swirl)
  assert.equal(action(elf, [...slots, swirl + ' ✓'], { hah: 1 }, 5), swirl)
  assert.equal(action(elf, slots, { hah: 2 }, 5), hard)
})
test('Tree Hat counts Caustic on either decision', () => {
  const c = 'Caustic Wax ✓'
  assert.equal(action(tree, [miss, miss, c]), swirl)
  assert.equal(action(tree, [miss, miss, miss, c], { crah: 5.5 }), swirl)
  assert.equal(action(tree, [miss, miss, miss, c], { crah: 5.6 }), hard)
  assert.equal(action(tree, [miss, miss, miss, 'Caustic Wax ?']), swirl)
  assert.equal(action(tree, [miss, miss, miss, miss]), 'Discard')
})
test('Whistle respects stops and potential thresholds', () => {
  assert.equal(action(whistle, []), 'Caustic Wax')
  for (const stats of [{ melody: true }, { scp: 4 }, { scp: 2, bms: 1 }])
    assert.equal(action(whistle, [win], stats, 5), 'Stop waxing')
  assert.equal(action(whistle, [win, win], { scp: 2 }), swirl)
  for (const [used, stats, limit] of [
    [1, { scp: 3 }, 3],
    [2, { bms: 1 }, 3],
    [3, { scp: 2 }, 2],
    [4, { scp: 2 }, 3],
    [4, { bms: 1 }, 4],
  ]) {
    const slots = Array(used).fill(win)
    assert.equal(action(whistle, slots, stats, limit - 1), 'Stop waxing')
    assert.equal(action(whistle, slots, stats, limit), 'Stop or use Swirled Wax')
    assert.equal(action(whistle, slots, stats, limit + 1), swirl)
  }
})
test('never advise a sixth wax or invent a plan', () => {
  for (const name of [elf, tree, whistle]) assert.equal(action(name, Array(5).fill(win)), 'Below target')
  assert.equal(action(tree, Array(5).fill(win), { crah: 6.1 }), 'Ideal CRAH roll')
  assert.equal(action(elf, Array(5).fill(win), { hah: 2 }), 'Target reached')
  assert.equal(action(whistle, Array(5).fill(win), { melody: true }), 'Target reached')
  assert.equal(action('Unknown', []), undefined)
})

test('equivalent mixed wax histories reach the four point threshold', () => {
  const soft = waxSlot('Soft Wax')
  for (const name of [tree, elf]) {
    for (const slots of [
      [win, soft, soft],
      [win, win, miss],
      [waxSlot('Debug Wax'), miss, miss],
      [soft, soft, soft, soft],
    ])
      assert.equal(action(name, slots), swirl)
    assert.equal(action(name, [soft, soft, soft, swirl + ' ✓']), 'Discard')
    assert.equal(action(name, [soft, soft, 'Hard Wax ?']), 'Check the card')
    assert.equal(action(name, [win, soft, miss]), name === elf ? hard : 'Discard or risk Caustic Wax')
  }
})
import { guides } from '../src/data/beequips.ts'
import { supported } from '../src/utils/recommend.ts'

test('all guide items return advice for every slot and both languages', () => {
  for (const { name } of guides) {
    assert.ok(supported.includes(name), name)
    for (const en of [true, false])
      for (const stars of ['0', '3', '4', '5'])
        for (let i = 0; i <= 5; i++) {
          const slots = Array(i).fill(win)
          const tip = recommend({ name, slots, stars, waxes: String(i), stats: '' }, readBonuses(''), en)
          assert.ok(tip?.reason && tip.action, name + ' ' + i)
          if (i === 5) assert.doesNotMatch(tip.action, /Wax$/)
        }
  }
})

test('item rules use totals, bases, abilities and mixed wax points', () => {
  const mixed = [win, 'Soft Wax ✓', 'Soft Wax ✓']
  const cases = [
    ['Toy Drum', '+2% Bee Ability Pollen (0+2)', mixed, hard],
    ['Toy Drum', '+2% Ability Pollen', mixed, swirl],
    ['Paperclip', '+3% Ability Token Lifespan', [win], hard],
    ['Bandage', '+1 Bee Attack', [win], swirl],
    ['Bandage', '[Hive Bonus] +1 Bee Attack', [win], 'Stop waxing'],
    ['Charm Bracelet', '+Ability: Melody', [win], 'Stop waxing'],
    ['Bang Snap', '+Ability: Blue Bomb+\n+Ability: Red Bomb', [win], 'Soft Wax'],
    ['Bang Snap', '+Ability: Blue Bomb+\n+Ability: Blue Bomb', [win], hard],
    ['Kazoo', '+1% Critical Power\n+1% Super Critical Power', [win], hard],
    ['Festive Wreath', '+10% Mark Duration (8+2)\n+1% Ability Rate', [], hard],
    ['Snow Tiara', '+4,4% Blue Field Capacity', mixed, swirl],
    ['Single Mitten', '+9 Gather Amount', [win, miss], hard],
    ['Pink Shades', '+1% Super Critical Chance\n+2% Super Critical Power', [win], hard],
    ['Candy Ring', '+4% Honey at Hive', [], 'Check the guide'],
    ['Sweatband', '+22% White Gather Amount\n+1% White Pollen', mixed, hard],
    ['Bead Lizard', '+Ability: Token Link', [win], hard],
    ['Toy Horn', '', [miss, miss, '? ?'], 'Check the card'],
  ]
  for (const [name, stats, slots, expected] of cases) {
    assert.equal(
      recommend(
        { name, stars: '4', stats, slots, waxes: String(slots.length) },
        readBonuses(stats),
        true,
      )?.action,
      expected,
      name,
    )
  }
})

test('use the point threshold even before slot four, only for point-based routes', () => {
  const c = waxSlot('Caustic Wax')
  for (const name of [
    elf,
    tree,
    'Single Mitten',
    'Toy Drum',
    'Toy Horn',
    'Bubble Light',
    'Snowglobe',
    'Paper Angel',
    'Peppermint Antennas',
    'Poinsettia',
    'Icicles',
    'Sweatband',
  ]) {
    for (const slots of [[c], [c, miss], [c, miss, win], [win, win], [waxSlot('Debug Wax')]]) {
      assert.equal(action(name, slots, {}, 4), swirl, name + ' ' + slots)
    }
    assert.equal(action(name, [win, miss], {}, 4), hard, name)
    assert.equal(action(name, [win, 'Hard Wax ?'], {}, 4), 'Check the card', name)
  }
  const decide = (name, stats) =>
    recommend({ name, stars: '4', slots: [c, miss], waxes: '2', stats }, readBonuses(stats), true).action
  assert.equal(decide('Single Mitten', '[Hive Bonus] +4% Red Pollen'), hard)
  assert.equal(decide('Single Mitten', '[Hive Bonus] +3% Red Pollen'), swirl)
  assert.equal(decide('Snow Tiara', ''), hard)
  assert.equal(decide('Pinecone', '+15% Pine Tree Field Capacity'), 'Swirled Wax / Hard Wax')
})
import { weights } from '../src/data/upgradeWeights.ts'
import { pointOdds } from '../src/utils/pointOdds.ts'
test('upgrade weights cover the catalogue and normalize per point', () => {
  for (const name of supported) {
    const rows = weights[name]
    assert.ok(rows?.length, name)
    for (const stars of [0, 2.5, 5]) {
      const values = pointOdds(rows, stars, true, [])
      assert.ok(Math.abs(values.reduce((a, b) => a + b, 0) - 1) < 1e-10, name)
    }
  }
  assert.ok(Math.abs(pointOdds(weights.Pinecone, 5, false, [])[2] - 1 / 7) < 1e-12)
  assert.equal(pointOdds(weights.Pinecone, 5, false, [0, 1, 3])[2], 1)
  assert.equal(pointOdds(weights.Whistle, 5, false, [])[2], 0)
  assert.deepEqual(
    pointOdds(
      [
        ['A', 0, 1, 2, false, 1],
        ['B', 1, 1, 1, false, 1],
      ],
      2.5,
      false,
      [],
    ),
    [0.2, 0.8],
  )
})
test('extra Hard Wax is optional only for four-point rerolls with a spare slot', () => {
  const offer = (slots, name = 'Paper Angel', stats = '') =>
    recommend({ name, slots, stats, stars: '1', waxes: String(slots.length) }, readBonuses(stats), true)
      ?.tryHard
  assert.ok(offer([win, win]))
  assert.ok(offer([waxSlot('Caustic Wax'), miss], elf))
  assert.ok(!offer([win, win, win]))
  assert.ok(!offer([win, win, miss, miss]))
  assert.ok(!offer([win, win], 'Paper Angel', '+1% Bee Ability Pollen'))
  assert.ok(!offer([win, win], 'Lei'))
})
