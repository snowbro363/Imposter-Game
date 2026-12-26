import type { StatId } from '../universes/types'

/** A question two drafted characters are argued over. `stat` is what the ratings compare, if anything. */
export interface DraftQuestion {
  id: string
  text: string
  stat?: StatId | 'overall'
}

const rated: Record<StatId | 'overall', string[]> = {
  overall: [
    'Who wins in an all-out fight?', 'Who would you want on your side in a war?', 'Who survives a fight with Thanos longer?',
    'Who wins if they both get a day to prepare?', 'Who is harder to beat in their own home?', 'Who saves the city first?',
  ],
  strength: [
    'Who wins at arm wrestling?', 'Who carries more groceries in one trip?', 'Who wins at tug of war?', 'Who moves your fridge alone?',
  ],
  speed: [
    'Who wins a race across the city?', 'Who gets through EDSA traffic first?', 'Who catches the last bus?', 'Who wins at tag?',
  ],
  intellect: [
    'Who escapes an escape room first?', 'Who wins a quiz night?', 'Who comes up with the better plan?', 'Who would you copy homework from?',
  ],
  durability: [
    'Who lasts longer on a desert island?', 'Who walks away from a car crash?', 'Who eats the spicier noodles without crying?',
    'Who survives a horror movie?',
  ],
  powers: [
    'Whose powers would you rather have for a day?', 'Whose powers are cooler?', 'Who does more damage from far away?',
    'Whose powers are more useful at work?',
  ],
  fighting: [
    'Who wins a fistfight with no powers?', 'Who wins a boxing match?', 'Who would be the better bodyguard?', 'Who trains you to fight better?',
  ],
}

const opinions = [
  'Who has the better costume?', 'Who is the better leader?', 'Who would be the better roommate?', 'Who gives better advice?',
  'Who would be more fun at karaoke?', 'Who would you trust with your phone unlocked?', 'Who deserves their own movie more?',
  'Who is the better best friend?', 'Who would be the worse boss?', 'Who throws the better party?', 'Who has the better backstory?',
  'Who would your mom like more?', 'Who would go viral first?', 'Who is more overrated?', 'Who would win more votes for mayor?',
  'Who would be better in a group project?',
]

export const draftQuestions: DraftQuestion[] = [
  ...Object.entries(rated).flatMap(([stat, list]) =>
    list.map((text, i) => ({ id: stat + '-' + i, text, stat: stat as StatId | 'overall' }))),
  ...opinions.map((text, i) => ({ id: 'opinion-' + i, text })),
]
