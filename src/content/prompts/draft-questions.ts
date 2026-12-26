import type { StatId } from '../universes/types'

/** A question two drafted characters are argued over. `stat` is what the ratings compare, if anything. */
export interface DraftQuestion {
  id: string
  text: string
  stat?: StatId | 'overall'
}

const rated: Record<StatId | 'overall', string[]> = {
  overall: [
    'Who wins in a fight to the death?', 'Who wins if they both get a day to prepare?', 'Who do you want beside you when the zombies come?',
    'Who takes over the Philippines faster?', 'Who wins if they’re both drunk?', 'Who wins if the loser’s whole family gets deleted?',
    'Who survives longer as the final boss?', 'Who would the UN declare war on first?',
  ],
  strength: [
    'Who wins at arm wrestling, loser loses the arm?', 'Who throws your ex farther?', 'Who slaps harder?',
    'Who carries a passed-out friend up five floors?', 'Who rips a jeepney in half first?',
  ],
  speed: [
    'Who gets away from the cops?', 'Who beats EDSA traffic on a Friday payday?', 'Who runs away faster when the bill arrives?',
    'Who gets home before their partner checks the location?', 'Who escapes a horror movie killer?',
  ],
  intellect: [
    'Who gets away with murder?', 'Who runs the better scam?', 'Who wins an argument with your titas?', 'Who plans the better bank robbery?',
    'Who talks their way out of prison?', 'Who starts the more successful cult?',
  ],
  durability: [
    'Who takes longer to kill?', 'Who survives a night of Red Horse and gin?', 'Who survives a week in a Philippine jail?',
    'Who can take more slaps before crying?', 'Who eats the street food and lives?', 'Who survives getting hit by a bus?',
  ],
  powers: [
    'Whose powers would you abuse the most?', 'Whose powers are more illegal?', 'Who destroys the city by accident first?',
    'Whose powers would ruin your love life faster?', 'Whose powers would make you richer by tomorrow?',
  ],
  fighting: [
    'Who wins a bar fight?', 'Who wins with no powers, only fists?', 'Who beats up more tambays before getting tired?',
    'Who do you call when your ex shows up with friends?', 'Who wins a slipper fight against an angry Filipino mom?',
  ],
}

const opinions = [
  'Who is worse to have as an ex?', 'Who is more likely to cheat?', 'Who would ghost you after one date?', 'Who has more bodies in the basement?',
  'Who would sell you out for ₱500?', 'Who borrows money and never pays it back?', 'Who is the bigger red flag?', 'Who cries more when drunk?',
  'Who would get canceled first?', 'Who needs therapy more?', 'Who starts the fight at the family reunion?', 'Who is secretly the villain?',
  'Who would you rather be handcuffed to for a week?', 'Whose funeral has the better chismis?', 'Who would survive as your roommate?',
  'Who would make a worse president?', 'Who is carried by plot armor?', 'Who has the more embarrassing search history?',
  'Who leaves you on seen the longest?', 'Who would eat you first on a deserted island?', 'Who would your mom like more, and why is she wrong?',
  'Who is more overrated?', 'Who would ruin a wedding faster?', 'Who would you trust to hide a body?',
]

export const draftQuestions: DraftQuestion[] = [
  ...Object.entries(rated).flatMap(([stat, list]) =>
    list.map((text, i) => ({ id: stat + '-' + i, text, stat: stat as StatId | 'overall' }))),
  ...opinions.map((text, i) => ({ id: 'opinion-' + i, text })),
]
