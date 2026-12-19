import type { Category, CategoryGroup } from '../schema'
import { objects } from './objects'
import { food } from './food'
import { jobs } from './jobs'
import { pinoy } from './pinoy'
import { school } from './school'
import { animals } from './animals'
import { places } from './places'
import { nature } from './nature'
import { sports } from './sports'
import { travel } from './travel'
import { anime } from './anime'
import { movies } from './movies'
import { music } from './music'
import { tv } from './tv'
import { games } from './games'
import { slang } from './slang'
import { memes } from './memes'
import { social } from './social'
import { viral } from './viral'
import { y2k } from './y2k'

// Each group is a section in the picker. Keep categories and their answers alphabetical.
// To add a category: create <id>.ts next to this file, import it here and add it to a group.
export const categoryGroups: CategoryGroup[] = [
  { name: "Everyday life", categories: [objects, food, jobs, pinoy, school] },
  { name: "Around the world", categories: [animals, places, nature, sports, travel] },
  { name: "Entertainment", categories: [anime, movies, music, tv, games] },
  { name: "Internet & nostalgia", categories: [slang, memes, social, viral, y2k] },
]

export const categories: Category[] = categoryGroups.flatMap(group => group.categories)

/** Categories a game may show, honouring the shared 18+ preference. */
export function visibleCategories(adultContent: boolean): Category[] {
  return categories.filter(c => adultContent || c.audience === 'all')
}
