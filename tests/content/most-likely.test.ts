import { describe, expect, test } from 'vitest'
import { mostLikelyPacks } from '../../src/content/prompts/most-likely'

const all = mostLikelyPacks.flatMap(p => p.prompts.map(prompt => ({ pack: p.id, prompt })))
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// The packs swear and joke about crime and death, but never at the expense of a group of people.
const offLimits = /\b(gay|lesbian|trans|bakla|bading|tomboy|tibo|retard\w*|mongoloid|abnoy|bisaya|negro|intsik|bumbay|muslims?|jews?|suicide|kill (?:him|her|them)sel\w+)\b/i
// Sexually explicit words belong in After Dark, behind the 18+ switch.
const explicit = /\b(sex|sexting|orgasms?|orgy|threesome|porn|nudes?|kinks?|condoms?|vibrator|moan\w*|motel|onlyfans|body count)\b/i
// Family-safe stays clean.
const notForKids = /\b(shit|fuck\w*|bitch|hell|damn|tangina|puta|gago|drunk|inuman|gin|beer|jowa|ex|murder|kill|dead|corpse|hostage)\b/i

describe('Most Likely To prompts', () => {
  test('about 350 prompts across five packs, one of them 18+', () => {
    expect(all.length).toBeGreaterThanOrEqual(350)
    expect(mostLikelyPacks.map(p => p.id)).toEqual(['barkada', 'pinoy', 'work', 'family', 'after-dark'])
    expect(mostLikelyPacks.filter(p => p.audience === 'adult').map(p => p.id)).toEqual(['after-dark'])
    for (const pack of mostLikelyPacks) expect(pack.prompts.length).toBeGreaterThanOrEqual(55)
  })

  test('every prompt is unique', () => {
    const seen = new Map<string, string>()
    const repeats = all.filter(({ prompt }) => {
      const k = key(prompt)
      if (seen.has(k)) return true
      seen.set(k, prompt)
      return false
    })
    expect(repeats).toEqual([])
  })

  test('every prompt reads naturally after “Who’s most likely to…”', () => {
    // Quoted speech and times may carry their own punctuation: ask “kailan ka mag-aasawa?”, at 3 a.m.
    const bare = (prompt: string) => prompt.replace(/“[^”]*”/g, 'quote').replace(/\b([ap])\.m\./g, '$1m')
    const bad = all.filter(({ prompt }) =>
      prompt !== prompt.trim() || / {2}/.test(prompt) ||
      // Starts with a lowercase verb: "cry at…", "re-gift…", not "To cry", "Who…", "is…" or "be most…".
      !/^[a-z]/.test(prompt) || /^(to|who|whos|is|are|was|will|would|most|likely|the|a|an)\b/.test(prompt) ||
      // No closing punctuation; the game adds the question mark.
      /[?.!,;:]$/.test(bare(prompt)) || bare(prompt).includes('?') ||
      prompt.length < 8 || prompt.length > 80)
    expect(bad).toEqual([])
  })

  test('no prompt picks on a group of people', () => {
    expect(all.filter(({ prompt }) => offLimits.test(prompt))).toEqual([])
  })

  test('explicit prompts sit in the 18+ pack and Family-safe stays clean', () => {
    expect(all.filter(({ pack, prompt }) => pack !== 'after-dark' && explicit.test(prompt))).toEqual([])
    expect(all.filter(({ pack, prompt }) => pack === 'family' && notForKids.test(prompt))).toEqual([])
  })
})
