import { describe, expect, test } from 'vitest'
import { mostLikelyPacks } from '../../src/content/prompts/most-likely'

const all = mostLikelyPacks.flatMap(p => p.prompts.map(prompt => ({ pack: p.id, prompt })))
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// Words that would make a prompt about looks, weight, health, sexuality or other personal traits.
const offLimits = /\b(fat|thin|skinny|ugly|pretty|weight|diet|bald|short|tall|pimples?|acne|sick|illness|disease|pregnant|gay|lesbian|bakla|tomboy|bading|religion|poor|stupid|dumb|nude|naked|sex|sexy)\b/i

describe('Most Likely To prompts', () => {
  test('about 300 prompts across five packs, one of them 18+', () => {
    expect(all.length).toBeGreaterThanOrEqual(290)
    expect(mostLikelyPacks.map(p => p.id)).toEqual(['barkada', 'family', 'work', 'pinoy', 'after-dark'])
    expect(mostLikelyPacks.filter(p => p.audience === 'adult').map(p => p.id)).toEqual(['after-dark'])
    for (const pack of mostLikelyPacks) expect(pack.prompts.length).toBeGreaterThanOrEqual(40)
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
      prompt.length < 8 || prompt.length > 72)
    expect(bad).toEqual([])
  })

  test('prompts stay playful, never personal', () => {
    expect(all.filter(({ prompt }) => offLimits.test(prompt))).toEqual([])
  })
})
