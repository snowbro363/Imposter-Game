import { expect, test } from 'vitest'
import * as beatSay from '../../src/content/prompts/beat-say'
import * as charades from '../../src/content/prompts/charades'
import * as draft from '../../src/content/prompts/draft-questions'
import * as forehead from '../../src/content/prompts/forehead'
import * as higherLower from '../../src/content/prompts/higher-lower'
import * as mindMeld from '../../src/content/prompts/mind-meld'
import * as mostLikely from '../../src/content/prompts/most-likely'
import * as scale from '../../src/content/prompts/on-the-scale'
import * as rareAnswer from '../../src/content/prompts/rare-answer'
import * as wordBomb from '../../src/content/prompts/word-bomb'
import { universes } from '../../src/content/universes'
import { categories } from '../../src/content/words'

// The group finds Tagalog and Taglish prompts corny, so every game is in plain English. Names of Filipino
// artists, celebrities and places are fine; they live in their own packs, which nobody gets by default.
const tagalog = `utang lamay inuman barkada ambag ambagan jowa chismis tsismis marites tita titas tito titos lola lolo nanay lechon jeepney
  barangay budots videoke tsinelas holdap holdaper kontrabida teleserye aswang engkanto kulam pasalubong handaan kasal binyag ninong
  ninang inaanak abuloy pagpag sabong bagoong balikbayan palengke pulutan pamahiin ulam kanin merienda tanod tambay yosi afam kabit pinoy
  tabo tuyo bilog itak ipis pabitin panaderya chichirya sweldo tangina lang naman hindi wala walang bakit kailan pang mga ang ng tagalog
  taglish sari-sari ukay barkada petsa brownout lasing landi kulto bading gago puta puki pwede medyo malayo ligaw galing naman talaga sana kasi muna sige tayo kayo nila ikaw ako pera sarap kuya ate anak bahay
  gutom hugot charot budol sabaw suki merienda diskarte bahala`.split(/\s+/)
const pattern = new RegExp('(?<![\\p{L}-])(' + tagalog.join('|') + ')(?![\\p{L}-])', 'iu')
const names = new Set(['opm', 'phplaces', 'forehead-icons'])

// The screens themselves: setup, rules, results.
const screens = import.meta.glob<string>('../../src/{games,app,shared}/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })

/** Every string inside a value, skipping the packs that hold proper names. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value !== 'object' || value === null) return []
  if ('id' in value && names.has(String(value.id))) return []
  return Object.entries(value).flatMap(([key, v]) => key === 'id' || key === 'aliases' ? [] : strings(v))
}

test.each(Object.entries({ beatSay, charades, draft, forehead, higherLower, mindMeld, mostLikely, rareAnswer, scale, wordBomb, universes, categories }))(
  '%s has no Tagalog', (_, content) => {
    const all = strings({ ...content })
    expect(all.length).toBeGreaterThan(20)
    // Scott Lang is Ant-Man.
    expect(all.filter(text => pattern.test(text.replace('Scott Lang', '')))).toEqual([])
  })

test('the screens have no Tagalog', () => {
  const text = Object.entries(screens)
  expect(text.length).toBeGreaterThan(50)
  // `lang` is also an HTML attribute.
  const hits = text.flatMap(([file, source]) => source.split('\n')
    .filter(line => pattern.test(line.replace(/\blang=/g, ''))).map(line => file + ': ' + line.trim()))
  expect(hits).toEqual([])
})
