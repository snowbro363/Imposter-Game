import type { Category, CategoryGroup } from '../schema'
import { animals } from './animals'
import { anime } from './anime'
import { awkward } from './awkward'
import { bedroom } from './bedroom'
import { boardgames } from './boardgames'
import { brands } from './brands'
import { countries } from './countries'
import { crime } from './crime'
import { dating } from './dating'
import { drama } from './drama'
import { fantasy } from './fantasy'
import { fashion } from './fashion'
import { fastfood } from './fastfood'
import { food } from './food'
import { games } from './games'
import { heroes } from './heroes'
import { holidays } from './holidays'
import { inuman } from './inuman'
import { jobs } from './jobs'
import { kpop } from './kpop'
import { memes } from './memes'
import { movies } from './movies'
import { music } from './music'
import { nature } from './nature'
import { objects } from './objects'
import { opm } from './opm'
import { phplaces } from './phplaces'
import { places } from './places'
import { school } from './school'
import { science } from './science'
import { slang } from './slang'
import { social } from './social'
import { sports } from './sports'
import { travel } from './travel'
import { tv } from './tv'
import { viral } from './viral'
import { y2k } from './y2k'

// Each group is a section in the picker. Keep categories and their answers alphabetical.
// To add a category: create <id>.ts next to this file, import it here and add it to a group.
// Categories with audience 'adult' belong in the "After Dark" group only.
export const categoryGroups: CategoryGroup[] = [
  { name: "Everyday life", categories: [brands, objects, fashion, fastfood, food, drama, holidays, jobs, school] },
  { name: "Around the world", categories: [animals, countries, places, nature, science, sports, travel] },
  { name: "Entertainment", categories: [anime, boardgames, crime, fantasy, kpop, movies, music, heroes, tv, games] },
  { name: "Internet & nostalgia", categories: [slang, memes, social, viral, y2k] },
  { name: "Philippines", categories: [opm, phplaces] },
  { name: "After Dark", categories: [awkward, dating, bedroom, inuman] },
]

export const categories: Category[] = categoryGroups.flatMap(group => group.categories)

/** Categories a game may show, honouring the shared 18+ preference. */
export function visibleCategories(adultContent: boolean): Category[] {
  return categories.filter(c => adultContent || c.audience === 'all')
}
