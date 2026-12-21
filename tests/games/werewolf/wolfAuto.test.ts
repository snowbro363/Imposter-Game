import { test } from 'vitest'
import assert from 'node:assert/strict'
import { classic, dealRoles, defaultVillage, isWolf, newVillage, setPlayingHost,
  villageError, wolfReducer, type Role, type Specialty, type WolfGame } from '../../../src/games/werewolf/logic'
import { options, privateUpdates, type Plan } from '../../../src/games/werewolf/wolfAuto'
import { roster } from '../../../src/games/werewolf/wolfRoles'

const next = (g: WolfGame) => wolfReducer(g, { type: 'next' })
const play = (g: WolfGame, plan: Plan) => wolfReducer(g, { type: 'submit', plan })
function start(...roles: Role[]) {
  while (roles.length < 7) roles.push('Villager')
  const enabled = [...new Set(roles.filter((r): r is Specialty => r !== 'Werewolf' && r !== 'Villager'))]
  const village = setPlayingHost({ ...defaultVillage, moderator: 'Sam', enabled,
    names: roles.slice(1).map((_, i) => 'P' + (i+1)), wolves: roles.filter(isWolf).length }, true)
  assert.equal(villageError(village), '')
  let g = wolfReducer(newVillage(village), { type: 'deal', roles })
  for (let i = 0; i < roles.length; i++) {
    assert.equal(g.seat, i)
    g = next(g)
  }
  assert.equal(g.phase, 'night')
  return next(g)
}

function pass(g: WolfGame, plans: Record<number, Plan>) {
  const phase = g.phase
  while (g.phase === phase) {
    const after = play(g, plans[g.seat] ?? {})
    assert.notEqual(after, g, 'Missing plan for ' + g.roles[g.seat] + ' in ' + phase)
    g = after
  }
  return g
}

test('Playing host gets one seat, counts towards limits and can return to moderating', () => {
  const base = { ...defaultVillage, moderator: 'Sam', enabled: classic }
  const v = setPlayingHost(base, true)
  assert.deepEqual(v.names, ['Sam', ...base.names])
  assert.equal(dealRoles(v).length, 7)
  assert.deepEqual(setPlayingHost(v, false).names, base.names)
  assert.ok(villageError({ ...v, names: ['Sam', 'Sam', ...base.names] }))
  assert.equal(dealRoles({ ...v, names: v.names.slice(0, 6) }).length, 6)
  const max = setPlayingHost({ ...base, names: Array.from({ length: 16 }, (_, i) => String(i)) }, true)
  assert.equal(dealRoles(max).length, 17)
})

test('Host can save, investigate privately and vote. Passing and replay clear secrets.', () => {
  const turn = start('Doctor', 'Seer', 'Werewolf')
  assert.equal(turn.phase, 'turn')
  assert.equal(play(turn, {}), turn)
  let g = pass(turn, { 0: { targets: [0] }, 1: { targets: [2] }, 2: { hunt: 0 } })
  assert.equal(g.phase, 'dawn')
  assert.deepEqual(g.out, [])
  assert.deepEqual(g.plans, [])
  g = next(g)
  assert.deepEqual(privateUpdates(g), [])
  g = play(g, {})
  assert.deepEqual(privateUpdates(g), ['P2 reads as a wolf.'])
  g = pass(g, {})
  assert.deepEqual(g.inbox, [])
  assert.equal(g.phase, 'vote')
  g = next(g)
  assert.equal(g.seat, 0)
  for (const vote of [2, 2, null, null, 2, 2, 0]) g = play(g, { vote })
  assert.equal(g.phase, 'dusk')
  assert.deepEqual(g.out, [2])
  assert.deepEqual(g.plans, [])
  assert.equal(next(g).phase, 'results')
  const replay = wolfReducer(next(g), { type: 'deal', roles: g.roles })
  assert.equal(replay.seat, 0)
  assert.deepEqual(replay.out, [])
})

test('A tied hunt spares the village, an Alpha breaks a tie, and an eliminated host is skipped', () => {
  const tied = pass(start('Seer','Werewolf','Werewolf'), { 0: { targets: [2] }, 1: { hunt: 3 }, 2: { hunt: 0 } })
  assert.deepEqual(tied.out, [])
  const g = pass(start('Villager','Werewolf','Werewolf','Alpha Werewolf','Villager','Villager','Villager','Villager'),
    { 1: { hunt: 4 }, 2: { hunt: 4 }, 3: { hunt: 0 } })
  assert.deepEqual(g.out, [0])
  assert.equal(next(g).seat, 1)
  assert.equal(next(pass(next(g), {})).seat, 1)
})

test('Private actions respect blocking, changes of allegiance and secret vote weight', () => {
  const g = pass(start('Nightmare Werewolf', 'Seer', 'Cursed Human'),
    { 0: { targets: [1], hunt: 2 }, 1: { targets: [0] } })
  assert.equal(g.phase, 'dawn')
  assert.equal(g.roles[2], 'Werewolf')
  assert.deepEqual(g.inbox[1], [])
  assert.deepEqual(g.notes, [])
  assert.match(privateUpdates(next(g)).join(' '), /P2/)
  const shadow = pass(start('Shadow Wolf', 'Mayor'), { 0: { hunt: 6, power: 'extra' } })
  const day = pass(next(shadow), { 1: { declare: true } })
  assert.ok(day.mayorRevealed)
  const counted = pass(next(day), { 0: { vote: 2 }, 1: { vote: 2 }, 2: { vote: null },
    3: { vote: 2 }, 4: { vote: null }, 5: { vote: null } })
  assert.deepEqual(counted.deaths, [2])
})

test('New roles act after a private swap and messages reach only their owners', () => {
  const g = start('Naughty Boy','Werewolf','Seer')
  assert.equal(g.phase, 'prepare')
  const changed = pass(g, { 0: { targets: [1,2] } })
  assert.equal(changed.roles[1], 'Seer')
  assert.equal(changed.roles[2], 'Werewolf')
  const dawn = pass(changed, { 1: { targets: [2] }, 2: { hunt: 6 } })
  assert.deepEqual(dawn.inbox[1], ['P2 reads as a wolf.'])
  assert.deepEqual(dawn.inbox[0], [])
})

test('All 50 roles can complete a private night without a moderator prompt', () => {
  for (const role of roster) {
    const deck: Role[] = isWolf(role) ? [role] : ['Werewolf', role]
    if (role === 'Mason') deck.push(role)
    if (role === 'Sect Hunter') deck.push('Sect Leader')
    let g = start(...deck)
    while (g.phase === 'prepare' || g.phase === 'turn') {
      const { extra, targets, min, hunt } = options(g)
      const after = play(g, { targets: targets.slice(0, min), hunt: hunt[0],
        power: extra && !targets.length ? 'extra' : undefined })
      assert.notEqual(g, after, role)
      g = after
    }
    assert.equal(g.phase, 'dawn', role)
    assert.deepEqual(g.notes, [])
    assert.equal(g.info, null)
  }
})
