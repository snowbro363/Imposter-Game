import { isWolf, team, type Role } from './wolfRoles'
import type { WolfGame } from './logic'

// Steps are always announced in this order, including a silent pause for an inactive role.
export const nightRoles = {
  swap: 'Naughty Boy', steal: 'Grave Robber', link: 'Cupid',
  block: 'Nightmare Werewolf', scout: 'Wolf Seer', sense: 'Sorcerer', hex: 'Wolf Shaman',
  shadow: 'Shadow Wolf', junior: 'Junior Werewolf', hunt: 'Werewolf', betray: 'Lone Wolf',
  protect: 'Doctor', guard: 'Bodyguard', trap: 'Beast Hunter', amulet: 'Amulet Holder',
  visit: 'Red Lady', silence: 'Grumpy Grandma', avenge: 'Avenger', track: 'Hunter',
  recruit: 'Sect Leader', purge: 'Sect Hunter', raise: 'Necromancer', brew: 'Witch',
  gun: 'Gunner', test: 'Priest', aim: 'Marksman', vigil: 'Vigilante',
  stab: 'Serial Killer', douse: 'Arsonist', peace: 'Pacifist', aura: 'Aura Seer',
  inherit: 'Seer Apprentice', inspect: 'Seer', compare: 'Detective',
} as const
export type NightStep = keyof typeof nightRoles
export const steps = Object.keys(nightRoles) as NightStep[]
export const doublePick = (step: NightStep) => step === 'compare' || step === 'swap' || step === 'link'
export const canPass = (step: NightStep) =>
  ['block','steal','shadow','betray','raise','brew','gun','test','aim','vigil','peace','visit','silence'].includes(step)

export const extraMoves = {
  shadow: 'Call a secret vote', brew: 'Save the pack’s target', aim: 'Fire at your mark',
  douse: 'Ignite all marks', vigil: 'Reveal at dawn',
}
export type ExtraStep = keyof typeof extraMoves
export function extraAvailable(g: WolfGame, step: NightStep) {
  if (!actors(g, step).length) return false
  switch (step) {
    case 'shadow': return !g.used.shadow
    case 'brew': return !g.used.heal && g.victim !== null
    case 'aim': return g.aim !== null && !g.out.includes(g.aim) && (g.used.fire ?? 0) < 2
    case 'douse': return g.doused.some(i => !g.out.includes(i))
    case 'vigil': return !g.used.expose
    default: return false
  }
}
export function living(g: WolfGame) {
  return g.roles.map((_, i) => i).filter(i => !g.out.includes(i))
}
export function nightOrder(g: WolfGame) {
  return steps.filter(step => {
    if ((step === 'swap' || step === 'link') && g.round !== 1) return false
    if (step === 'betray' && g.round % 2) return false
    return step === 'hunt' || g.village.enabled.some(role => role === nightRoles[step])
  })
}
export function actors(g: WolfGame, step: NightStep) {
  return living(g).filter(i => i !== g.moves.block &&
    (step === 'hunt' ? isWolf(g.roles[i]!) : g.roles[i] === nightRoles[step]))
}
export function available(g: WolfGame, step: NightStep) {
  const actor = actors(g, step)[0]
  if (actor === undefined) return []
  if (step === 'aim' && g.used.fire === 2) return []
  const limit = step === 'gun' || step === 'block' ? 2 : 1
  if ((g.used[step] ?? 0) >= limit && !(step === 'vigil' && !g.used.expose)) return []
  const alive = living(g)
  const others = alive.filter(i => i !== actor)
  const pack = (i: number) => isWolf(g.roles[i]!)
  switch (step) {
    case 'shadow': return []
    case 'hunt': return g.rest === g.round ? [] : alive.filter(i => !pack(i))
    case 'junior': case 'block': case 'scout': case 'sense': case 'hex': return alive.filter(i => !pack(i))
    case 'betray': return others.filter(pack)
    case 'raise': return g.out.filter(i => team(g.roles[i]!) === 'Village' && !g.sect.includes(i) && !g.bonds.includes(i))
    case 'steal': return g.out.filter(i => !['President', 'Mason', 'Headhunter'].includes(g.roles[i]!))
    case 'swap': return others.filter(i => !['President','Mason','Headhunter'].includes(g.roles[i]!) && i !== g.bounty)
    case 'protect': case 'trap': case 'amulet': return alive
    case 'silence': return others.filter(i => i !== g.lastMuted)
    case 'douse': return others.filter(i => !g.doused.includes(i))
    case 'inherit': return alive.some(i => g.roles[i] === 'Seer') ? [] : others
    case 'recruit': return others.filter(i => !g.sect.includes(i))
    default: return others
  }
}
export function allegiance(g: WolfGame, i: number): string {
  const role = g.roles[i]!
  if (g.sect.includes(i) || role === 'Sect Leader') return 'Sect'
  if (role === 'Headhunter' && g.bounty === null) return 'Village'
  return team(role) === 'Solo' ? role : team(role)
}
export function reading(g: WolfGame, i: number) {
  return g.marked === i || g.roles[i] === 'Lycan' ? 'Pack' : allegiance(g, i)
}

export function result(g: WolfGame) {
  const alive = living(g)
  if (g.specialWin) return g.specialWin
  if (!alive.length) return g.roles.length ? 'Draw' : null
  if (g.bonds.length && g.bonds.every(i => alive.includes(i)) &&
      alive.every(i => g.bonds.includes(i) || g.roles[i] === 'Cupid')) return 'Lovers'
  if (alive.every(i => allegiance(g, i) === 'Sect')) return 'Sect'
  const pack = alive.filter(i => isWolf(g.roles[i]!))
  const killers = alive.filter(i => ['Serial Killer', 'Arsonist'].includes(g.roles[i]!))
  const presidentLost = g.out.includes(g.roles.indexOf('President'))
  if (killers.length === 1 && (alive.length <= 2 || (!pack.length && presidentLost))) return g.roles[killers[0]!]!
  if (pack.length && (presidentLost || (!killers.length && pack.length * 2 >= alive.length))) {
    return pack.length === 1 && g.roles[pack[0]!] === 'Lone Wolf' ? 'Lone Wolf' : 'Werewolves'
  }
  if (pack.length || killers.length) return null
  if (alive.some(i => g.roles[i] === 'Sect Leader')) return presidentLost ? 'Sect' : null
  return presidentLost ? 'Draw' : 'Villagers'
}

export function voters(g: WolfGame) {
  return living(g).filter(i => i !== g.muted && i !== g.disenfranchised)
}
export function activeMayor(g: WolfGame) {
  const mayor = g.roles.indexOf('Mayor')
  return g.mayorRevealed && voters(g).includes(mayor) ? mayor : -1
}
export const weight = (g: WolfGame, i: number) =>
  (activeMayor(g) === i || (g.shadow && isWolf(g.roles[i]!))) ? 2 : 1
export const votingPower = (g: WolfGame) => voters(g).reduce((n, i) => n + weight(g, i), 0)
export const majority = (g: WolfGame) => Math.floor(votingPower(g) / 2) + 1

// Actions work on a fresh copy so canceled choices and React reducer retries are harmless.
export function copy(g: WolfGame): WolfGame {
  return { ...g, out: [...g.out], roles: [...g.roles], moves: { ...g.moves }, used: { ...g.used },
    notes: [...g.notes], news: [...g.news], marks: { ...g.marks }, sect: [...g.sect], doused: [...g.doused] }
}
export function spend(g: WolfGame, key: string) {
  g.used[key] = (g.used[key] ?? 0) + 1
}

export function settle(game: WolfGame, time: 'dawn' | 'dusk', voted: number | null = null): WolfGame {
  const g = copy(game)
  const names = g.village.names
  const roleAt = (role: Role) => g.roles.indexOf(role)
  const alive = (i: number) => i >= 0 && !g.out.includes(i)
  const m = g.moves
  const deaths: number[] = []
  const fall = (i: number | undefined) => {
    if (i === undefined || !alive(i)) return
    // Mark first. Lovers, revenge and scientist effects can point back to one another.
    g.out.push(i)
    deaths.push(i)
    if (g.roles[i] === 'Leprous Human' && i === g.victim && time === 'dawn') g.rest = g.round + 1
    if (g.roles[i] === 'Mad Scientist') {
      const seats = living(g)
      const left = seats.filter(j => j < i).at(-1) ?? seats.at(-1)
      const right = seats.find(j => j > i) ?? seats[0]
      fall(left)
      fall(right)
    }
    if (g.roles[i] === 'Sect Leader') g.sect.forEach(fall)
    if (g.bonds.includes(i)) g.bonds.forEach(fall)
    if (g.roles[i] === 'Avenger') fall(g.marks.avenge)
    if (g.roles[i] === 'Junior Werewolf') fall(g.marks.junior)
    if (g.roles[i] === 'Hunter' && time === 'dawn' && i === g.victim) fall(g.marks.track)
  }
  if (time === 'dusk') {
    g.news = []
    if (voted !== null) {
      const role = g.roles[voted]!
      if ((role === 'Handsome Prince' || role === 'Idiot') && !g.used[role]) {
        spend(g, role)
        if (role === 'Idiot') g.disenfranchised = voted
        g.news.push(names[voted] + ' survived the vote as ' + role + (role === 'Idiot' ? ' and can no longer vote.' : '.'))
      } else {
        if (role === 'Fool') g.specialWin = 'Fool'
        else if (voted === g.bounty && alive(roleAt('Headhunter'))) g.specialWin = 'Headhunter'
        fall(voted)
      }
    }
    if (g.wound !== null) fall(g.wound)
    g.wound = null
  } else {
    if (m.raise !== undefined) {
      g.out = g.out.filter(i => i !== m.raise)
      g.news.push(names[m.raise] + ' returned to the village.')
    }
    if (m.recruit !== undefined && allegiance(g, m.recruit) === 'Village' && g.roles[m.recruit] !== 'President') {
      g.sect.push(m.recruit)
      g.notes.push('Tell ' + names[m.recruit] + ' privately that they now play for the sect and keep their ability.')
    }
    const attack = (i: number, hunt = false) => {
      if (!alive(i) || g.shield === i) return
      if (hunt && (m.heal !== undefined || (g.roles[i] === 'Red Lady' && m.visit !== undefined))) return
      if (m.amulet === i && !g.used.amulet) { spend(g, 'amulet'); return }
      if (hunt && m.trap === i) {
        spend(g, 'trap')
        fall(living(g).find(j => isWolf(g.roles[j]!)))
        return
      }
      const guard = roleAt('Bodyguard')
      if (alive(guard) && guard !== m.block && (g.guarded === i || guard === i)) {
        if (g.guardWounded) fall(guard)
        g.guardWounded = true
        return
      }
      if (hunt && g.roles[i] === 'Cursed Human') {
        g.roles[i] = 'Werewolf'
        g.sect = g.sect.filter(j => j !== i)
        g.notes.push('Privately tell ' + names[i] + ' they joined the pack. They wake with the wolves next night.')
        return
      }
      if (g.roles[i] === 'Tough Guy') { g.wound = i; return }
      fall(i)
    }
    if (g.victim !== null) attack(g.victim, true)
    if (m.purge !== undefined && allegiance(g, m.purge) === 'Sect') fall(m.purge)
    if (m.test !== undefined) fall(isWolf(g.roles[m.test]!) ? m.test : roleAt('Priest'))
    if (m.fire !== undefined) attack(allegiance(g, m.fire) === 'Village' ? roleAt('Marksman') : m.fire)
    for (const hit of [m.betray, m.stab, m.gun, m.vigil, m.brew]) if (hit !== undefined) attack(hit)
    if (m.ignite !== undefined) {
      g.doused.forEach(i => attack(i))
      g.doused = []
    }
    if (m.visit !== undefined && (!alive(m.visit) || isWolf(g.roles[m.visit]!) ||
        ['Arsonist','Serial Killer'].includes(g.roles[m.visit]!))) fall(roleAt('Red Lady'))
    if (m.gun !== undefined) g.news.push(names[roleAt('Gunner')] + ' fired the Gunner’s weapon.')
    if (m.expose !== undefined) g.news.push(names[m.expose] + ' holds the ' + g.roles[m.expose] + ' card.')
    if (g.wound !== null && alive(g.wound)) g.news.push(names[g.wound] + ' is wounded and will fall at dusk.')
    if (g.round === 3 && alive(roleAt('Drunk'))) g.notes.push('Remind the Drunk privately that they can speak again today.')
    g.muted = m.silence ?? null
    g.lastMuted = g.muted
    if (g.muted !== null && alive(g.muted)) g.news.push(names[g.muted] + ' must stay silent and cannot vote today.')
    if (g.shadow) g.news.push('Shadow vote today. Keep ballots private. Pack votes count twice.')
    if (g.peace) g.news.push('The Pacifist has canceled today’s vote.')
  }
  if (g.bounty !== null && !alive(g.bounty) && !g.specialWin) {
    if (alive(roleAt('Headhunter'))) g.notes.push('Tell ' + names[roleAt('Headhunter')] + ' privately that they now play for the village.')
    g.bounty = null
  }
  if (g.village.playingHost) g.notes = []
  return { ...g, phase: g.notes.length ? 'report' : time, reportTo: time, deaths,
    removed: deaths[0] ?? null, moves: {}, victim: null, shield: null, guarded: null, marked: null, checked: null, second: null }
}
