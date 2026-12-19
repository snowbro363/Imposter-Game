import { describe, expect, test } from 'vitest'
import { levenshtein, matches, normalize, typoAllowance } from '../../src/shared/lib/text'

const entry = (word: string, aliases?: string[]) => ({ word, ...(aliases && { aliases }) })

describe('normalize', () => {
  test.each([
    ['Pokémon', 'pokemon'],
    ['Monsters, Inc.', 'monsters inc'],
    ['The Lion King', 'lion king'],
    ['  A   Quiet  Place ', 'quiet place'],
    ['An Apple', 'apple'],
    ['Spider-Man', 'spiderman'],
    ['Ñandú', 'nandu'],
    ['The', 'the'],
    ['Theater', 'theater'],
    ['!!!', ''],
  ])('%s → %s', (input, output) => expect(normalize(input)).toBe(output))
})

test('typo allowance grows with the answer length', () => {
  expect([1, 4, 5, 8, 9, 20].map(typoAllowance)).toEqual([0, 0, 1, 1, 2, 2])
  expect(levenshtein('kitten', 'sitting')).toBe(3)
})

describe('matches', () => {
  test.each([
    // Short words must be exact.
    ['Ken', 'Key', false],
    ['Pan', 'Fan', false],
    ['key', 'Key', true],
    [' FAN ', 'Fan', true],
    // Punctuation, articles and accents are ignored.
    ['monsters inc', 'Monsters, Inc.', true],
    ['lion king', 'The Lion King', true],
    ['the lion king', 'The Lion King', true],
    ['pokemon', 'Pokémon', true],
    ['Pokemón', 'Pokemon', true],
    ['spiderman', 'Spider-Man', true],
    ['spider man', 'Spider-Man', true],
    // One typo for 5–8 letters, two for 9 or more.
    ['flwer', 'Flower', true],
    ['flowerr', 'Flower', true],
    ['tower', 'Flower', false],
    ['elefnat', 'Elephant', false],
    ['elephnt', 'Elephant', true],
    ['crocodle', 'Crocodile', true],
    ['crocdle', 'Crocodile', true],
    ['crcdle', 'Crocodile', false],
    // Nothing is not a guess.
    ['', 'X', false],
    ['   ', 'The Lion King', false],
    ['the', 'The Lion King', false],
  ])('%j vs %j → %s', (guess, word, ok) => expect(matches(guess, entry(word))).toBe(ok))

  test('aliases are accepted with the same rules', () => {
    const jollibee = entry('Chickenjoy', ['Jollibee chicken', 'CJ'])
    expect(matches('jollibee chiken', jollibee)).toBe(true)
    expect(matches('cj', jollibee)).toBe(true)
    expect(matches('ck', jollibee)).toBe(false)
    expect(matches('chickenjoy', jollibee)).toBe(true)
    expect(matches('jollibee', jollibee)).toBe(false)
    expect(matches('monsters inc', entry('Monsters, Inc.', []))).toBe(true)
  })
})
