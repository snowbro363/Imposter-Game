import { test } from 'vitest'
import assert from 'node:assert/strict'
import { cards, roster, type Role, type Specialty } from '../../../src/games/werewolf/wolfRoles'
import { roleGuide } from '../../../src/games/werewolf/wolfGuide'
import { dealRoles, defaultVillage, doublePick, extraAvailable, isWolf, living, newVillage, nightRoles,
  reading, targets, villageError, voters, winner, wolfReducer, type WolfGame } from '../../../src/games/werewolf/logic'

function begin(...given: Role[]) {
  const deck = given.slice()
  while (deck.length < 6) deck.push('Villager')
  const enabled = [...new Set(deck.filter((r): r is Specialty => r !== 'Werewolf' && r !== 'Villager'))]
  const village = { ...defaultVillage, names: deck.map((_, i) => 'P' + i), enabled, wolves: deck.filter(isWolf).length }
  assert.equal(villageError(village), '')
  assert.deepEqual(dealRoles(village).sort(), [...deck].sort())
  let g = wolfReducer(newVillage(village), { type: 'deal', roles: deck })
  for (let i = 0; i < deck.length; i++) g = next(g)
  return next(g)
}
const next = (g: WolfGame) => wolfReducer(g, { type: 'next' })
const extra = (g: WolfGame) => wolfReducer(g, { type: 'extra' })
const pick = (g: WolfGame, target: number, second?: number) => wolfReducer(g, { type: 'choose', target, second })
const vote = (g: WolfGame, target: number) => wolfReducer(g, { type: 'vote', target, votes: voters(g).length })
const skip = (g: WolfGame) => wolfReducer(g, { type: 'skipDay' })

test('Every private card explains both phases and how to win', () => {
  for (const role of roster) {
    const { night, day, goal } = roleGuide(role, [])
    assert.ok(night.trim() && day.trim() && goal.trim(), role)
  }
  assert.match(roleGuide('Witch', []).night, /one healing potion and one poison/)
  assert.match(roleGuide('Fool', []).goal, /votes you out/)
  assert.match(roleGuide('Lone Wolf', []).goal, /last wolf alive/)
})

test('Private guidance reflects the roles selected for this match', () => {
  const enabled: Specialty[] = ['Serial Killer', 'Sect Leader', 'President', 'Lycan']
  assert.equal(roleGuide('Villager', []).goal, 'Eliminate the wolves.')
  assert.equal(roleGuide('Villager', enabled).goal, 'Eliminate the wolves, the Serial Killer and the Sect Leader. Keep the President alive.')
  assert.match(roleGuide('Werewolf', enabled).goal, /President dies/)
  assert.match(roleGuide('Seer', enabled).day, /non-wolf can appear/)
  assert.doesNotMatch(roleGuide('Seer', []).day, /non-wolf can appear/)
  assert.match(roleGuide('Arsonist', enabled).goal, /Outlive the Serial Killer/)
})

test('Every card can be dealt and reaches a playable dawn without mutating the previous state', () => {
  assert.equal(roster.length, 50)
  for (const role of roster) {
    assert.ok(cards[role][2])
    const deck: Role[] = isWolf(role) ? [role] : ['Werewolf', role]
    if (role === 'Mason') deck.push(role)
    if (role === 'Sect Hunter') deck.push('Sect Leader')
    let g = begin(...deck)
    for (let n = 0; n < 15 && g.phase !== 'dawn'; n++) {
      const old = structuredClone(g)
      const options = targets(g)
      const step = g.phase as keyof typeof nightRoles
      const result = options.length ? pick(g, options[0]!, doublePick(step) ? options[1] : undefined)
        : step in nightRoles && extraAvailable(g, step) ? extra(g) : next(g)
      assert.deepEqual(g, old, role)
      assert.notEqual(g.phase, result.phase, role)
      g = result
    }
    assert.equal(g.phase, 'dawn', role)
    assert.equal(g.notes.length, 0)
    assert.equal(g.info, null)
    assert.equal(new Set(g.out).size, g.out.length)
  }
})

test('Shadow ballots count wolves twice, reject duplicates and release no voter record', () => {
  const day = next(pick(extra(begin('Shadow Wolf')), 5))
  const cast = (ballots: number[]) => wolfReducer(day, { type: 'vote', target: 1, votes: ballots.length, ballots })
  assert.equal(cast([0, 0]), day)
  assert.equal(cast([0, 5]), day)
  assert.equal(cast([0, 1]), day)
  const dusk = cast([0, 1, 2])
  assert.equal(dusk.removed, 1)
  assert.equal('ballots' in dusk, false)
  assert.equal(next(dusk).shadow, false)
})

test('Nightmare blocks a Doctor. Traps hit wolves, infection converts and illness skips the next hunt.', () => {
  const doctor = pick(pick(begin('Nightmare Werewolf', 'Doctor'), 1), 2)
  assert.deepEqual(targets(doctor), [])
  assert.equal(next(doctor).removed, 2)
  const trapped = pick(pick(begin('Werewolf', 'Beast Hunter'), 3), 3)
  assert.equal(winner(trapped), 'Villagers')
  const converted = pick(begin('Werewolf', 'Cursed Human'), 1)
  assert.equal(converted.phase, 'report')
  assert.equal(converted.roles[1], 'Werewolf')
  assert.deepEqual(converted.out, [])
  const sick = next(next(skip(next(pick(begin('Werewolf', 'Leprous Human'), 1)))))
  assert.deepEqual(targets(sick), [])
  assert.deepEqual(next(sick).out, [1])
})

test('Witch saves and poisons once each. Arsonist can ignite two marks in the same night.', () => {
  const save = extra(pick(begin('Werewolf', 'Witch'), 1))
  assert.deepEqual(save.out, [])
  const witch = pick(next(next(skip(next(save)))), 5)
  assert.equal(extra(witch), witch)
  assert.deepEqual(pick(witch, 0).deaths, [5, 0])
  const first = pick(pick(begin('Werewolf', 'Arsonist'), 5), 0, 3)
  const burn = extra(pick(next(next(skip(next(first)))), 4))
  assert.deepEqual(living(burn), [1, 2])
  assert.equal(winner(burn), 'Arsonist')
})

test('Lovers and revenge have finite chains. A scientist hits both neighbors.', () => {
  const game = next(pick(begin('Werewolf', 'Cupid', 'Avenger'), 2, 3))
  const end = pick(pick(game, 3), 0)
  assert.deepEqual(end.deaths, [3, 2, 0])
  assert.equal(winner(end), 'Villagers')
  const science = pick(begin('Werewolf', 'Mad Scientist'), 1)
  assert.deepEqual(science.out, [1, 0, 2])
})

test('Voting immunities, public President and Headhunter victory use the actual elimination', () => {
  const day = next(pick(begin('Werewolf', 'Handsome Prince', 'Idiot'), 5))
  assert.equal(vote(day, 1).removed, null)
  assert.ok(!voters(vote(day, 2)).includes(2))
  const bounty = next(pick(begin('Werewolf', 'Headhunter'), 5))
  assert.equal(winner(vote(bounty, bounty.bounty!)), 'Headhunter')
  assert.equal(winner(pick(begin('Werewolf', 'President'), 1)), 'Werewolves')
})

test('Masons occupy two spots. Role swaps update night actors, and dead roles can return.', () => {
  assert.ok(villageError({ ...defaultVillage, enabled: ['Mason','Seer','Mayor','Doctor'] }))
  const swap = pick(begin('Naughty Boy', 'Werewolf', 'Doctor'), 1, 2)
  assert.equal(swap.roles[2], 'Werewolf')
  assert.ok(!targets(next(swap)).includes(2))
  const first = next(pick(begin('Werewolf', 'Necromancer'), 5))
  const raise = pick(next(next(skip(next(first)))), 4)
  assert.deepEqual(targets(raise), [5])
  assert.deepEqual(pick(raise, 5).out, [4])
  const stolen = next(next(skip(next(pick(next(begin('Werewolf','Grave Robber','Lycan')), 2)))))
  assert.equal(pick(stolen, 2).roles[1], 'Lycan')
})

test('A sect recruits and falls with the leader. A Lycan reads as a wolf but has a village win.', () => {
  const recruit = pick(pick(begin('Werewolf', 'Sect Leader', 'Lycan'), 5), 3)
  assert.equal(reading(recruit, 3), 'Sect')
  assert.equal(reading(recruit, 2), 'Pack')
  const day = next(next(recruit))
  assert.deepEqual(vote(day, 1).deaths, [1, 3])
  assert.equal(winner(vote(next(pick(begin('Werewolf','Lycan'), 5)), 0)), 'Villagers')
})

test('A canceled day still resolves delayed wounds. Silence lasts one day.', () => {
  const g = begin('Werewolf', 'Tough Guy', 'Pacifist', 'Grumpy Grandma')
  const peace = pick(pick(g, 1), 4)
  const dawn = next(pick(peace, 0))
  assert.equal(dawn.peace, true)
  assert.ok(!voters(dawn).includes(4))
  assert.deepEqual(dawn.out, [])
  const dusk = next(dawn)
  assert.equal(dusk.phase, 'dusk')
  assert.deepEqual(dusk.out, [1])
  const nextDay = next(dusk)
  assert.ok(voters(nextDay).includes(4))
  assert.ok(!targets(pick(next(nextDay), 3)).includes(4))
})

test('Marksman risks backfire and Vigilante uses distinct reveal and shot charges', () => {
  const mark = pick(begin('Werewolf', 'Marksman'), 5)
  const marked = pick(mark, 2)
  const shot = extra(pick(next(next(skip(next(marked)))), 4))
  assert.deepEqual(shot.out, [5, 4, 1])
  const vigil = pick(begin('Werewolf','Vigilante'), 5)
  const exposed = wolfReducer(vigil, {type: 'choose', target: 0, expose: true})
  assert.match(exposed.news.join(' '), /Werewolf/)
  const again = pick(next(next(skip(next(exposed)))), 4)
  assert.equal(wolfReducer(again, { type: 'choose', target: 0, expose: true }), again)
  assert.equal(winner(pick(again, 0)), 'Villagers')
})

test('Solo killer, linked couple, sect and lone wolf can each win', () => {
  const g = begin('Werewolf','Cupid','Sect Leader','Serial Killer','Lone Wolf','Villager')
  const final = (a: number, b: number) => ({ ...g, out: living(g).filter(i => i !== a && i !== b) })
  assert.equal(winner(final(3, 0)), 'Serial Killer')
  assert.equal(winner({ ...final(0, 3), bonds: [0, 3] }), 'Lovers')
  assert.equal(winner({ ...final(2, 5), sect: [5] }), 'Sect')
  assert.equal(winner(final(4, 5)), 'Lone Wolf')
})
