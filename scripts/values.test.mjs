import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fromStats, quote } from '../src/data/values.ts'
const form = { waxes: '5', stars: '3', bap: '1', atl: '0' }
const item = {
  name: 'Paper Angel',
  value: 999,
  rolls: [
    { name: 'HB 1 Bap', min: 10, max: 12 },
    { name: 'HB 1 Bap + 1 Atl', value: 20, floor: true },
  ],
}
test('only Paper Angel hive stats are used', () => {
  assert.deepEqual(fromStats('+2% Ability Pollen\n[Hive Bonus] +1% Bee Ability Pollen (0+1)'), {
    bap: '1',
    atl: '0',
  })
})
test('match exact roll, preserve floors and avoid generic price', () => {
  assert.deepEqual(quote(item, form), { min: 10, max: 12, floor: false })
  assert.deepEqual(quote(item, { ...form, atl: '1' }), { min: 20, max: null, floor: true })
  assert.equal(quote(item, { ...form, bap: '2' }), 'missing')
  assert.equal(quote({ ...item, rolls: [] }, form), 'schema')
  assert.equal(
    quote(
      {
        ...item,
        rolls: [
          { name: '3★ Pot', value: 1 },
          { name: '≤3★ Pot', value: 2 },
        ],
      },
      { ...form, waxes: '0' },
    ),
    'ambiguous',
  )
})
