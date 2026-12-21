import { test } from 'vitest'
import assert from 'node:assert/strict'
import { advanced, classic, defaultVillage as defaults, dealRoles, isWolf, living, majority, maxWolves,
  newVillage, reading, targets, villageError, winner, wolfReducer as reduce, type Role, type WolfGame } from '../../../src/games/werewolf/logic'

const defaultVillage = { ...defaults, enabled: classic }

const roles: Role[] = ['Werewolf', 'Werewolf', 'Doctor', 'Seer', 'Villager', 'Villager']
const next = (game: WolfGame) => reduce(game, { type: 'next' })
const choose = (game: WolfGame, target: number) => reduce(game, { type: 'choose', target })
const vote = (game: WolfGame, target: number, votes: number) => reduce(game, { type: 'vote', target, votes })
function start() {
  let game = reduce(newVillage(defaultVillage), { type: 'deal', roles })
  for (let seat = 0; seat < roles.length; seat++) {
    assert.equal(game.phase, 'deal')
    assert.equal(game.seat, seat)
    game = next(game)
  }
  assert.equal(game.phase, 'night')
  return next(game)
}

test('Werewolf deals every size with exactly one Doctor and Seer, excluding the moderator', () => {
  assert.equal(villageError(defaultVillage), '')
  assert.ok(villageError({ ...defaultVillage, moderator: ' player 1 ' }))
  assert.ok(villageError({ ...defaultVillage, names: defaultVillage.names.slice(1) }))
  for (let n = 6; n <= 16; n++) {
    const deck = dealRoles({ ...defaultVillage, names: Array.from({ length: n }, (_, i) => String(i)) })
    assert.equal(deck.length, n)
    assert.equal(deck.filter(r => r === 'Werewolf').length, n < 10 ? 2 : n < 14 ? 3 : 4)
    assert.equal(deck.filter(r => r === 'Seer').length, 1)
    assert.equal(deck.filter(r => r === 'Doctor').length, 1)
  }
})

test('Night choices exclude wolves from the hunt and self from inspection, but allow self-protection', () => {
  const hunt = start()
  assert.equal(choose(hunt, 1), hunt)
  const protect = choose(hunt, 2)
  assert.equal(next(protect), protect)
  const inspect = choose(protect, 2)
  assert.equal(choose(inspect, 3), inspect)
  const signal = choose(inspect, 0)
  assert.equal(signal.roles[signal.checked!], 'Werewolf')
  const dawn = next(signal)
  assert.equal(dawn.phase, 'dawn')
  assert.deepEqual(dawn.out, [])
  assert.equal(dawn.removed, null)
  assert.equal(dawn.victim, null)
  assert.equal(dawn.shield, null)
  assert.equal(dawn.checked, null)
  const day = next(dawn)
  assert.equal(majority(day), 4)
  for (const invalid of [0, 3, 3.5, 7]) assert.equal(vote(day, 0, invalid), day)
  const dusk = reduce(day, { type: 'skipDay' })
  assert.equal(next(dusk).round, 2)
  assert.deepEqual(dusk.out, [])
})

test('The village wins on the last wolf and the next deal resets all eliminations', () => {
  const dawn = next(choose(choose(choose(start(), 4), 2), 1))
  assert.deepEqual(dawn.out, [4])
  const day = next(dawn)
  assert.equal(majority(day), 3)
  assert.equal(vote(day, 4, 3), day)
  const hunt = next(next(vote(day, 0, 3)))
  assert.deepEqual(targets(hunt), [2, 3, 5])
  const day2 = next(next(choose(choose(choose(hunt, 5), 5), 1)))
  const result = next(vote(day2, 1, 3))
  assert.equal(result.phase, 'results')
  assert.equal(winner(result), 'Villagers')
  const replay = reduce(result, { type: 'deal', roles })
  assert.deepEqual(replay.out, [])
  assert.equal(replay.round, 1)
  assert.deepEqual(reduce(result, { type: 'setup' }), newVillage(defaultVillage))
})

test('A targeted special role still acts that night, then gets only a decoy cue. Wolves can win at dawn.', () => {
  const dawn = next(choose(choose(choose(start(), 2), 4), 2))
  assert.deepEqual(dawn.out, [2])
  const dusk = reduce(next(dawn), { type: 'skipDay' })
  const protect = choose(next(next(dusk)), 3)
  assert.equal(protect.phase, 'protect')
  assert.deepEqual(targets(protect), [])
  assert.equal(choose(protect, 3), protect)
  const final = next(choose(next(protect), 4))
  assert.equal(winner(final), 'Werewolves')
  assert.deepEqual(living(final), [0, 1, 4, 5])
  assert.equal(next(final).phase, 'results')
})

test('Eliminated Seer cannot inspect and a wrong majority can give wolves the win at dusk', () => {
  const day = next(next(choose(choose(choose(start(), 3), 2), 0)))
  const skip = reduce(day, { type: 'skipDay' })
  const inspect = choose(choose(next(next(skip)), 4), 4)
  assert.equal(inspect.phase, 'inspect')
  assert.deepEqual(targets(inspect), [])
  const dusk = vote(next(next(inspect)), 5, 3)
  assert.equal(winner(dusk), 'Werewolves')
  assert.equal(next(dusk).phase, 'results')
})

test('Manual wolf limits, special slots and both presets stay consistent for every size', () => {
  for (let n = 6; n <= 16; n++) {
    const names = Array.from({ length: n }, (_, i) => 'P' + i)
    const village = { ...defaults, names, enabled: advanced(n) }
    assert.equal(villageError(village), '')
    assert.equal(dealRoles(village).length, n)
    for (let wolves = 1; wolves <= maxWolves(n); wolves++) {
      const deck = dealRoles({ ...village, wolves, enabled: ['Wolf Seer'] })
      assert.equal(deck.length, n)
      assert.equal(deck.filter(isWolf).length, wolves)
      assert.equal(deck.filter(r => r === 'Werewolf').length, wolves - 1)
    }
    for (const wolves of [0, 1.5, maxWolves(n) + 1]) assert.ok(villageError({ ...village, wolves }))
  }
  assert.ok(villageError({ ...defaults, wolves: 1, enabled: ['Wolf Shaman', 'Wolf Seer'] }))
  assert.ok(villageError({ ...defaults, enabled: [...defaults.enabled, 'Detective'] }))
  assert.ok(villageError({ ...defaults, enabled: ['Mayor', 'Mayor'] }))
  const setup = newVillage(defaults)
  assert.equal(reduce(setup, { type: 'deal', roles }), setup)
})

function custom(deck: Role[]) {
  const village = { ...defaults, wolves: deck.filter(isWolf).length,
    names: deck.map((_, i) => 'P' + i), enabled: deck.filter(r => r !== 'Werewolf' && r !== 'Villager') }
  let game = reduce(newVillage(village), { type: 'deal', roles: deck })
  for (let i = 0; i < deck.length; i++) game = next(game)
  assert.equal(game.phase, 'night')
  return next(game)
}

test('Wolf specialists hunt together. Shaman changes both readings for exactly one night.', () => {
  const scout = custom(['Wolf Seer', 'Wolf Shaman', 'Seer', 'Detective', 'Villager', 'Fool'])
  assert.deepEqual(targets(scout), [2, 3, 4, 5])
  const vision = choose(scout, 2)
  assert.equal(vision.roles[vision.checked!], 'Seer')
  const hunt = choose(next(vision), 4)
  assert.equal(hunt.phase, 'hunt')
  assert.equal(choose(hunt, 1), hunt)
  const signal = choose(choose(hunt, 5), 4)
  assert.equal(reading(signal, 4), 'Pack')
  const compare = next(signal)
  assert.equal(compare.phase, 'compare')
  assert.equal(reduce(compare, { type: 'choose', target: 4, second: 4 }), compare)
  assert.equal(reduce(compare, { type: 'choose', target: 4, second: 3 }), compare)
  const pair = reduce(compare, { type: 'choose', target: 0, second: 4 })
  assert.equal(pair.phase, 'comparison')
  assert.equal(reading(pair, 0), reading(pair, 4))
  const dawn = next(pair)
  assert.equal(reading(dawn, 4), 'Village')
  assert.equal(dawn.removed, 5)
  assert.equal(winner(dawn), null)
  const dusk = vote(next(dawn), 0, 3)
  const decoy = next(next(dusk))
  assert.equal(decoy.phase, 'scout')
  assert.deepEqual(targets(decoy), [])
  assert.equal(next(decoy).phase, 'hex')
})

const anotherNight = (dawn: WolfGame) => next(next(reduce(next(dawn), { type: 'skipDay' })))
test('Doctor acts before Bodyguard armor. Second intercepted attack removes only the guard.', () => {
  const hunt = custom(['Werewolf', 'Bodyguard', 'Doctor', 'Villager', 'Villager', 'Villager'])
  const guard = choose(choose(hunt, 4), 4)
  assert.equal(choose(guard, 1), guard)
  const saved = choose(guard, 4)
  assert.equal(saved.guardWounded, false)
  const hit = choose(choose(choose(anotherNight(saved), 1), 2), 4)
  assert.equal(hit.guardWounded, true)
  assert.equal(hit.removed, null)
  const fallen = choose(choose(choose(anotherNight(hit), 4), 2), 4)
  assert.deepEqual(fallen.out, [1])
  assert.equal(next(choose(choose(anotherNight(fallen), 4), 2)).removed, 4)
})

test('Only a living declared Mayor gains a vote. Voting out the Fool overrides pack parity.', () => {
  const hunt = custom(['Wolf Seer','Werewolf','Mayor','Fool','Doctor','Villager'])
  const huntStep = next(choose(hunt, 3))
  const voteDay = next(choose(choose(huntStep, 5), 5))
  const action = { type: 'vote', target: 3, votes: 3, mayorHand: true } as const
  assert.equal(reduce(voteDay, action), voteDay)
  const day = reduce(voteDay, { type: 'revealMayor' })
  assert.equal(vote(day, 3, 3), day)
  const fool = reduce(day, action)
  assert.equal(winner(next(fool)), 'Fool')
  const mayorOut = vote(day, 2, 4)
  assert.equal(majority(mayorOut), 3)
  const nextHunt = next(choose(next(next(mayorOut)), 4))
  const followingDay = next(choose(choose(nextHunt, 4), 4))
  assert.equal(reduce(followingDay, action), followingDay)
  assert.equal(winner(vote(followingDay, 3, 3)), 'Fool')
  assert.equal(winner(vote(followingDay, 5, 3)), 'Werewolves')
})
