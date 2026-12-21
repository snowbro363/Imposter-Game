import { shuffle } from '../../shared/lib/shuffle'
import { majorityTarget, nightStart, packSeats, packTarget, participants, preparatory, validPlan, type Plan, type PrivatePhase } from './wolfAuto'
import { isWolf, specialties, team, type Role, type Specialty } from './wolfRoles'
import { activeMayor, available, canPass, copy, doublePick, extraAvailable, living, majority,
  nightOrder, nightRoles, reading, result as winner, settle, spend, voters, weight, type NightStep } from './wolfPowers'
export { isWolf, specialties, team, type Role, type Specialty }
export { activeMayor, actors as awake, canPass, doublePick, extraAvailable, extraMoves, living, majority,
  nightOrder, nightRoles, reading, result as winner, voters, votingPower } from './wolfPowers'

export interface Village {
  moderator: string
  playingHost?: boolean
  names: string[]
  wolves: number | null
  enabled: Specialty[]
}
export const minSeats = 6
export const maxSeats = 16
export function setPlayingHost(village: Village, playingHost: boolean): Village {
  if (!!village.playingHost === playingHost) return village
  const moderator = village.moderator
  const names = playingHost ? [moderator, ...village.names] : village.names.slice(1)
  if (names.length < minSeats) {
    const taken = village.names.map(n => n.trim().toLowerCase())
    let i = 1
    while (taken.includes('player ' + i)) i++
    names.push('Player ' + i)
  }
  const wolves = village.wolves === null ? null : Math.min(village.wolves, maxWolves(names.length))
  const preset = advanced(village.names.length)
  const usePreset = village.wolves === null && preset.length === village.enabled.length && preset.every(r => village.enabled.includes(r))
  return { ...village, playingHost, names, wolves, enabled: usePreset ? advanced(names.length) : village.enabled }
}
export const maxWolves = (seats: number) => Math.floor((seats - 1) / 2)
export const wolfCount = ({ names, wolves }: Village) => wolves ?? Math.floor((names.length + 2) / 4)
export const classic: Specialty[] = ['Doctor', 'Seer']
export function advanced(seats: number): Specialty[] {
  const roles: Specialty[] = ['Wolf Seer', 'Doctor', 'Seer', 'Mayor', 'Fool']
  if (seats >= 8) roles.push('Detective', 'Wolf Shaman')
  if (seats >= 10) roles.push('Bodyguard')
  return roles
}

export const defaultVillage: Village = {
  moderator: 'Moderator',
  names: Array.from({ length: minSeats }, (_, i) => 'Player ' + (i + 1)),
  wolves: null,
  enabled: advanced(minSeats),
}

export function remaining(village: Village) {
  const wolves = wolfCount(village)
  const pack = village.enabled.filter(isWolf).length
  return { wolves: wolves - pack, villagers: village.names.length - wolves - (village.enabled.length - pack + Number(village.enabled.includes('Mason'))) }
}

export function villageError(village: Village) {
  const { moderator, names, enabled } = village
  if (!Array.isArray(names) || names.length < minSeats || names.length > maxSeats + Number(!!village.playingHost))
    return village.playingHost ? 'Choose 6–17 players including the host.' : 'Choose 6–16 players plus a moderator.'
  if (village.playingHost && moderator !== names[0]) return 'The host takes the first seat.'
  const all = village.playingHost ? names : [moderator, ...names]
  if (all.some(n => typeof n !== 'string' || !n.trim() || n.length > 24))
    return 'Give everyone a name.'
  if (new Set(all.map(n => n.trim().toLowerCase())).size !== all.length)
    return 'Choose different names for everyone.'
  if (!Array.isArray(enabled) || new Set(enabled).size !== enabled.length || enabled.some(r => !specialties.includes(r)))
    return 'Choose each special role at most once.'
  const wolves = wolfCount(village)
  if (!Number.isInteger(wolves) || wolves < 1 || wolves > maxWolves(names.length))
    return 'Keep at least one wolf and fewer wolves than other players.'
  if (enabled.includes('Sect Hunter') && !enabled.includes('Sect Leader')) return 'Add the Sect Leader to play with the Sect Hunter.'
  const free = remaining(village)
  if (free.wolves < 0) return 'Increase the pack size or turn off a wolf role.'
  if (free.villagers < 0) return 'Add players or turn off ' + (-free.villagers) + ' non-wolf role' + (free.villagers === -1 ? '.' : 's.')
  return ''
}

function lineup(village: Village): Role[] {
  if (villageError(village)) return []
  const free = remaining(village)
  const special: Role[] = [...village.enabled]
  if (special.includes('Mason')) special.push('Mason')
  return [...special, ...Array<Role>(free.wolves).fill('Werewolf'), ...Array<Role>(free.villagers).fill('Villager')]
}
export const dealRoles = (village: Village) => shuffle(lineup(village))

type Phase = 'setup' | 'deal' | 'night' | NightStep | PrivatePhase | 'vision' | 'signal' | 'comparison'
  | 'info' | 'report' | 'dawn' | 'vote' | 'dusk' | 'results'

export interface WolfGame {
  village: Village
  phase: Phase
  roles: Role[]
  seat: number
  plans: Plan[]
  inbox: string[][]
  round: number
  out: number[]
  victim: number | null
  shield: number | null
  guarded: number | null
  marked: number | null
  checked: number | null
  second: number | null
  removed: number | null
  guardWounded: boolean
  mayorRevealed: boolean
  moves: Partial<Record<NightStep | 'heal' | 'ignite' | 'expose' | 'fire', number>>
  used: Partial<Record<string, number>>
  marks: Partial<Record<'avenge' | 'junior' | 'track', number>>
  bounty: number | null
  bonds: number[]
  sect: number[]
  doused: number[]
  aim: number | null
  muted: number | null
  lastMuted: number | null
  disenfranchised: number | null
  wound: number | null
  rest: number
  peace: boolean
  shadow: boolean
  specialWin: 'Fool' | 'Headhunter' | null
  deaths: number[]
  news: string[]
  notes: string[]
  reportTo: 'dawn' | 'dusk'
  info: { step: NightStep; message: string } | null
}

export type WolfAction =
  | { type: 'submit'; plan: Plan }
  | { type: 'configure'; village: Village }
  | { type: 'deal'; roles: Role[] }
  | { type: 'next' | 'setup' | 'skipDay' | 'revealMayor' | 'pass' | 'extra' }
  | { type: 'choose'; target: number; second?: number; expose?: boolean }
  | { type: 'vote'; target: number; votes: number; mayorHand?: boolean; ballots?: number[] }

export function newVillage(village: Village): WolfGame {
  return { village, phase: 'setup', roles: [], seat: 0, plans: [], inbox: [], round: 1, out: [], victim: null, shield: null,
    guarded: null, marked: null, checked: null, second: null, removed: null, guardWounded: false,
    mayorRevealed: false, moves: {}, used: {}, marks: {}, bounty: null, bonds: [], sect: [], doused: [],
    aim: null, muted: null, lastMuted: null, disenfranchised: null, wound: null, rest: 0, peace: false,
    shadow: false, specialWin: null, deaths: [], news: [], notes: [], reportTo: 'dawn', info: null }
}

export function targets(g: WolfGame) {
  if (g.phase === 'vote') return living(g)
  if (!(g.phase in nightRoles)) return []
  const step = g.phase as NightStep
  const list = available(g, step)
  return doublePick(step) && list.length < 2 ? [] : list
}

function advance(g: WolfGame, step: NightStep): WolfGame {
  const order = nightOrder(g)
  const phase = order[order.indexOf(step) + 1]
  return phase ? { ...g, phase, info: null } : settle({ ...g, info: null }, 'dawn')
}

function choose(game: WolfGame, action: Extract<WolfAction, {type: 'choose'}>): WolfGame {
  if (!(game.phase in nightRoles)) return game
  const step = game.phase as NightStep
  const { target: a, second: b } = action
  const valid = targets(game)
  if (!valid.includes(a) || (b !== undefined && (a === b || !valid.includes(b)))
      || (doublePick(step) && b === undefined)) return game
  const g = copy(game)
  const names = g.village.names
  const role = g.roles[a]!
  const info = (message: string): WolfGame => ({ ...g, phase: 'info', info: { step, message } })
  if (action.expose) {
    if (step !== 'vigil' || !extraAvailable(g, step)) return game
    g.moves.expose = a
    spend(g, 'expose')
    return advance(g, step)
  }
  if (step === 'vigil' && g.used.vigil) return game
  g.moves[step] = a
  switch (step) {
    case 'swap': case 'steal': {
      const other = step === 'swap' ? b! : g.roles.indexOf('Grave Robber')
      g.roles[a] = g.roles[other]!
      g.roles[other] = role
      if (step === 'steal') spend(g, step)
      const tell = (i: number) => names[i] + ' now holds ' + g.roles[i] + '.'
      return info('Privately tell each affected living player their new role. ' +
        (step === 'swap' ? tell(a) + ' ' : '') + tell(other))
    }
    case 'link':
      g.bonds = [a, b!]
      return info('Let ' + names[a] + ' and ' + names[b!] + ' privately recognize one another. They are linked.')
    case 'scout': return { ...g, phase: 'vision', checked: a }
    case 'sense': return info(names[a] + (['Seer','Seer Apprentice','Aura Seer'].includes(role) ? ' has Seer powers.' : ' has no Seer powers.'))
    case 'hex': g.marked = a; break
    case 'hunt': g.victim = a; break
    case 'protect': g.shield = a; break
    case 'guard': g.guarded = a; break
    case 'avenge': case 'junior': case 'track': g.marks[step] = a; break
    case 'aim': g.aim = a; break
    case 'douse': g.doused.push(a); if (b !== undefined) g.doused.push(b); break
    case 'peace':
      g.peace = true
      spend(g, step)
      return info('Show only the Pacifist. ' + names[a] + ' holds ' + role + '. The daytime vote is canceled.')
    case 'aura': {
      const side = reading(g, a)
      return info(names[a] + ' reads ' + (side === 'Pack' ? 'dark.' : side === 'Village' ? 'light.' : 'unclear.'))
    }
    case 'inherit': {
      const wolf = reading(g, a) === 'Pack'
      return info(names[a] + (wolf ? ' reads as a wolf.' : ' reads as a non-wolf.')
        + (g.village.playingHost ? '' : ' Give a thumbs ' + (wolf ? 'up.' : 'down.')))
    }
    case 'inspect': return { ...g, phase: 'signal', checked: a }
    case 'compare': return { ...g, phase: 'comparison', checked: a, second: b! }
    case 'raise': case 'brew': case 'vigil': case 'gun': case 'block': case 'test': spend(g, step); break
  }
  return advance(g, step)
}

function vote(g: WolfGame, action: Extract<WolfAction, {type: 'vote'}>) {
  if (g.phase !== 'vote' || g.peace || !targets(g).includes(action.target)) return g
  const eligible = voters(g)
  if (g.shadow) {
    const hands = action.ballots ?? []
    if (new Set(hands).size !== hands.length || hands.some(i => !eligible.includes(i))
        || hands.reduce((sum, i) => sum + weight(g, i), 0) < majority(g)) return g
  } else {
    const hands = action.votes
    const bonus = Number(action.mayorHand ?? false)
    if (!Number.isInteger(hands) || hands > eligible.length || hands + bonus < majority(g)
        || (bonus && activeMayor(g) < 0) || (activeMayor(g) >= 0 && hands === eligible.length && !bonus)) return g
  }
  return settle(g, 'dusk', action.target)
}

function startPrivate(g: WolfGame, phase: PrivatePhase): WolfGame {
  const next = { ...g, phase, plans: [] }
  return { ...next, seat: participants(next)[0]! }
}

// Collect choices in seating order, then use the same power order and effects as a human moderator.
function resolveNight(game: WolfGame): WolfGame {
  const inbox: string[][] = game.roles.map(() => [])
  const names = game.village.names
  const pack = packSeats(game)
  const tellPack = (text: string) => pack.forEach(i => inbox[i]!.push(text))
  const target = packTarget(game)
  let g = game
  for (const step of nightOrder(game)) {
    if (preparatory(step)) continue
    const actor = g.roles.indexOf(nightRoles[step])
    const plan = game.plans[actor]
    const turn: WolfGame = { ...g, phase: step }
    const [a, b] = plan?.targets ?? []
    if (step === 'hunt') {
      if (target === undefined) tellPack('No hunt tonight. The pack tied or had to rest.')
      else tellPack('The pack targeted ' + names[target] + '.')
      const girl = g.roles.indexOf('Little Girl')
      const peek = game.plans[girl]?.targets?.[0]
      if (peek !== undefined && g.moves.block !== girl && g.rest !== g.round) {
        const spotted = pack.includes(peek)
        inbox[girl]!.push(names[peek] + (spotted ? ' is a wolf. The pack spotted you!' : ' is not a wolf.'))
        if (spotted) tellPack(names[girl] + ' peeked at the pack.')
      }
      g = target === undefined ? turn : choose(turn, { type: 'choose', target })
    } else if (plan?.power === 'extra') {
      g = wolfReducer(turn, { type: 'extra' })
    } else if (a !== undefined && plan?.power !== 'pass') {
      g = choose(turn, { type: 'choose', target: a, second: b, expose: plan?.power === 'expose' })
    } else g = turn
    if (g === turn) {
      g = advance(turn, step)
      continue
    }
    if (g.phase === 'signal') {
      inbox[actor]!.push(names[a!] + (reading(g, a!) === 'Pack' ? ' reads as a wolf.' : ' reads as a non-wolf.'))
    } else if (g.phase === 'comparison') {
      inbox[actor]!.push(names[a!] + ' and ' + names[b!] + (reading(g, a!) === reading(g, b!) ? ' appear to be teammates.' : ' appear to be on different teams.'))
    } else if (g.phase === 'vision') {
      tellPack(names[a!] + ' holds the ' + g.roles[a!] + ' card.')
    } else if (g.phase === 'info') {
      if (step === 'sense') tellPack(g.info!.message)
      if (step === 'peace') inbox[actor]!.push(names[a!] + ' holds the ' + g.roles[a!] + ' card.')
      if (step === 'aura' || step === 'inherit') inbox[actor]!.push(g.info!.message)
    } else continue
    g = advance({ ...g, checked: null, second: null }, step)
  }
  return { ...g, plans: [], inbox }
}

function submit(game: WolfGame, plan: Plan): WolfGame {
  const { phase, seat } = game
  if (phase !== 'prepare' && phase !== 'turn' && phase !== 'briefing' && phase !== 'ballot') return game
  if (!validPlan(game, plan)) return game
  const plans = game.plans.slice()
  plans[seat] = plan
  const g = { ...game, plans }
  const seats = participants(g)
  const next = seats[seats.indexOf(seat) + 1]
  if (next !== undefined) return { ...g, seat: next }
  const clear = { ...g, plans: [], inbox: [] }
  if (phase === 'prepare') {
    const step = g.round === 1 ? 'swap' : 'steal'
    const [target, second] = plans[g.roles.indexOf(nightRoles[step])]?.targets ?? []
    const changed = target === undefined ? clear : choose({ ...clear, phase: step }, { type: 'choose', target, second })
    return startPrivate({ ...changed, info: null }, 'turn')
  }
  if (phase === 'turn') return resolveNight(g)
  if (phase === 'ballot') return settle(clear, 'dusk', majorityTarget(g))
  if (g.peace || !voters(g).length) return settle(clear, 'dusk')
  return { ...clear, phase: 'vote', mayorRevealed: g.mayorRevealed || !!plans[g.roles.indexOf('Mayor')]?.declare }
}

export function wolfReducer(game: WolfGame, action: WolfAction): WolfGame {
  const { village, phase, roles, seat } = game
  switch (action.type) {
    case 'submit': return submit(game, action.plan)
    case 'configure': return phase === 'setup' ? newVillage(action.village) : game
    case 'setup': return newVillage(village)
    case 'deal': {
      const deck = action.roles
      if ((phase !== 'setup' && phase !== 'results') || villageError(village)
        || [...deck].sort().join('|') !== lineup(village).sort().join('|')) return game
      const bounty = deck.includes('Headhunter') ? deck.findIndex(r => team(r) === 'Village' && r !== 'President') : -1
      const fallback = deck.findIndex(r => r !== 'Headhunter' && r !== 'Fool')
      return { ...newVillage(village), phase: 'deal', roles: deck,
        bounty: deck.includes('Headhunter') ? (bounty < 0 ? fallback : bounty) : null }
    }
    case 'choose': return choose(game, action)
    case 'extra': {
      if (!(phase in nightRoles) || !extraAvailable(game, phase as NightStep)) return game
      const g = copy(game)
      switch (phase) {
        case 'brew': g.moves.heal = g.victim!; spend(g, 'heal'); break
        case 'aim': g.moves.fire = g.aim!; g.aim = null; spend(g, 'fire'); break
        case 'douse': g.moves.ignite = 1; break
        case 'shadow': g.shadow = true; spend(g, 'shadow'); break
        default: return game
      }
      return advance(g, phase)
    }
    case 'pass': {
      if (!(phase in nightRoles)) return game
      const step = phase as NightStep
      return canPass(step) ? advance(game, step) : game
    }
    case 'revealMayor':
      return !village.playingHost && phase === 'vote' && voters(game).some(i => roles[i] === 'Mayor')
        ? { ...game, mayorRevealed: true } : game
    case 'vote': return village.playingHost ? game : vote(game, action)
    case 'skipDay': return phase === 'vote' ? settle(game, 'dusk') : game
    case 'next':
      switch (phase) {
        case 'deal': return seat + 1 === roles.length ? { ...game, phase: 'night' } : { ...game, seat: seat + 1 }
        case 'night': return village.playingHost ? startPrivate(game, nightStart(game)) : { ...game, phase: nightOrder(game)[0]! }
        case 'vision': return advance({ ...game, checked: null }, 'scout')
        case 'signal': return advance({ ...game, checked: null }, 'inspect')
        case 'comparison': return advance(game, 'compare')
        case 'info': return advance(game, game.info!.step)
        case 'report': return { ...game, phase: game.reportTo, notes: [] }
        case 'dawn': return winner(game) ? { ...game, phase: 'results', inbox: [] }
          : village.playingHost ? startPrivate(game, 'briefing')
          : game.peace || !voters(game).length ? settle(game, 'dusk') : { ...game, phase: 'vote' }
        case 'dusk': return winner(game) ? { ...game, phase: 'results' }
          : { ...game, round: game.round + 1, phase: 'night', removed: null, deaths: [], news: [],
            shadow: false, peace: false, muted: null }
        case 'vote': return village.playingHost ? startPrivate(game, 'ballot') : game
        case 'setup': case 'results': case 'prepare': case 'turn': case 'briefing': case 'ballot': return game
        default: return targets(game).length || extraAvailable(game, phase) ? game : advance(game, phase)
      }
  }
}
