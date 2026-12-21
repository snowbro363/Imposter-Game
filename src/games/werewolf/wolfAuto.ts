import { isWolf } from './wolfRoles'
import { available, canPass, doublePick, extraAvailable, living, nightOrder, nightRoles, voters, weight, majority, type NightStep } from './wolfPowers'
import type { WolfGame } from './logic'

export type PrivatePhase = 'prepare' | 'turn' | 'briefing' | 'ballot'
export interface Plan {
  targets?: number[]
  power?: 'pass' | 'extra' | 'expose'
  hunt?: number
  declare?: boolean
  vote?: number | null
}

export function nightStart(g: WolfGame): PrivatePhase {
  // A full round of handoffs before actions keeps changed roles private.
  return g.round === 1 ? (g.village.enabled.includes('Naughty Boy') ? 'prepare' : 'turn')
    : g.village.enabled.includes('Grave Robber') ? 'prepare' : 'turn'
}

export const participants = (g: WolfGame) => g.phase === 'ballot' ? voters(g) : living(g)
export const packSeats = (g: WolfGame) => living(g).filter(i => isWolf(g.roles[i]!))
export const preparatory = (step: NightStep) => step === 'swap' || step === 'steal'

export function options(g: WolfGame) {
  const role = g.roles[g.seat]!
  const night = g.phase === 'turn'
  const hunt = night && isWolf(role) ? available(g, 'hunt') : []
  const peek = night && role === 'Little Girl'
  const step = night || g.phase === 'prepare' ? nightOrder(g).find(s =>
    s !== 'hunt' && nightRoles[s] === role && preparatory(s) === !night) : undefined
  let targets = peek ? living(g).filter(i => i !== g.seat) : step ? available(g, step) : []
  const min = step && doublePick(step) ? 2 : 1
  if (targets.length < min) targets = []
  const max = step === 'douse' ? 2 : min
  // A Witch commits to a blind save. Only spend the potion if the pack hunts.
  const extra = step === 'brew' ? !g.used.heal : !!step && extraAvailable(g, step)
  const optional = peek || !!step && canPass(step)
  return { step, targets, hunt, min, max, extra, optional, peek }
}

export function validPlan(g: WolfGame, plan: Plan) {
  if (g.phase === 'ballot') return plan.vote === null || living(g).includes(plan.vote ?? -1)
  if (g.phase === 'briefing') return !plan.declare || (g.roles[g.seat] === 'Mayor' && voters(g).includes(g.seat))
  const { targets, hunt, min, max, step, extra, optional } = options(g)
  if (hunt.length && !hunt.includes(plan.hunt ?? -1)) return false
  if (plan.power === 'pass') return optional
  if (plan.power === 'extra') return extra && step !== 'vigil'
  if (plan.power === 'expose' && (step !== 'vigil' || !extra)) return false
  if (!targets.length) return !extra
  if (step === 'vigil' && g.used.vigil && !plan.power) return false
  const picks = plan.targets ?? []
  return picks.length >= min && picks.length <= max && new Set(picks).size === picks.length && picks.every(i => targets.includes(i))
}

export function packTarget(g: WolfGame) {
  const scores = new Map<number, number>()
  let alpha: number | undefined
  for (const i of packSeats(g)) {
    const pick = g.plans[i]?.hunt
    if (pick === undefined) continue
    const leader = g.roles[i] === 'Alpha Werewolf'
    if (leader) alpha = pick
    scores.set(pick, (scores.get(pick) ?? 0) + (leader ? 2 : 1))
  }
  const highest = Math.max(...scores.values())
  const tied = [...scores.keys()].filter(i => scores.get(i) === highest)
  if (alpha !== undefined && tied.includes(alpha)) return alpha
  return tied.length === 1 ? tied[0] : undefined
}

export function majorityTarget(g: WolfGame) {
  const scores = new Map<number, number>()
  for (const i of voters(g)) {
    const pick = g.plans[i]?.vote
    if (pick === undefined || pick === null) continue
    const votes = (scores.get(pick) ?? 0) + weight(g, i)
    if (votes >= majority(g)) return pick
    scores.set(pick, votes)
  }
  return null
}

export function privateUpdates(g: WolfGame) {
  const { seat, village: { names }, roles } = g
  const role = roles[seat]!
  const lines: string[] = []
  if (isWolf(role)) {
    const others = packSeats(g).filter(i => i !== seat)
    lines.push(others.length ? 'Your packmates · ' + others.map(i => names[i]).join(', ') : 'You are the only wolf left.')
  }
  if (role === 'Headhunter') lines.push(g.bounty === null ? 'Your target is gone. You now play for the village.' : 'Your target · ' + names[g.bounty])
  if (g.bonds.includes(seat)) lines.push('Linked to ' + names[g.bonds.find(i => i !== seat)!] + '. If one of you dies, you both die.')
  if (g.sect.includes(seat)) lines.push('You now play for the sect. Keep your power and protect the Sect Leader.')
  if (g.phase === 'briefing') lines.push(...(g.inbox[seat] ?? []))
  return lines
}
