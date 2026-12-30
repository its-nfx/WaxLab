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
  assert.equal(action(elf, [win, win]), hard)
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
test('Tree Hat only counts Caustic on the last decision', () => {
  const c = 'Caustic Wax ✓'
  assert.equal(action(tree, [miss, miss, c]), 'Discard or risk Caustic Wax')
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
  assert.equal(action('Kazoo', []), undefined)
})
