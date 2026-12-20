/**
 * Sakto Beat grids: eight pictures said one per beat. Each grid is tagged with the level it is
 * built for (1 = two easy pictures, 6 = sound-alike ladders at 140 BPM).
 *
 * Emoji are limited to Unicode 12 or older so they draw on current Android, iOS and Windows, and
 * there are no flags. Pea has no safe emoji (the pea pod is Unicode 15), so the Bee/Key/Tea trap
 * uses Tree, Ski and Three instead.
 */

export type BeatSet = 'classic' | 'pinoy'
export type BeatLevel = 1 | 2 | 3 | 4 | 5 | 6

export interface Picture {
  emoji: string
  /** What the player says. Tagalog in the Pinoy set. */
  word: string
  /** English meaning of a Tagalog word, for the answer key. */
  en?: string
}

export interface BeatGrid {
  id: string
  level: BeatLevel
  set: BeatSet
  /** Exactly eight, read left to right, top row first. */
  cells: Picture[]
}

export const beatSets: { id: BeatSet; name: string; emoji: string; note: string }[] = [
  { id: 'classic', name: 'Classic', emoji: '🐱', note: 'say them in English' },
  { id: 'pinoy', name: 'Pinoy', emoji: '🥭', note: 'say them in Tagalog' },
]

const classic = {
  apple: ['🍎', 'Apple'], ball: ['⚽', 'Ball'], balloon: ['🎈', 'Balloon'], banana: ['🍌', 'Banana'],
  bat: ['🦇', 'Bat'], bear: ['🐻', 'Bear'], bed: ['🛏️', 'Bed'], bee: ['🐝', 'Bee'], bell: ['🔔', 'Bell'],
  bird: ['🐦', 'Bird'], boat: ['⛵', 'Boat'], book: ['📖', 'Book'], boot: ['👢', 'Boot'], bowl: ['🥣', 'Bowl'],
  box: ['📦', 'Box'], bread: ['🍞', 'Bread'], bus: ['🚌', 'Bus'], cake: ['🎂', 'Cake'], cap: ['🧢', 'Cap'],
  car: ['🚗', 'Car'], cat: ['🐱', 'Cat'], chair: ['🪑', 'Chair'], clock: ['⏰', 'Clock'], coat: ['🧥', 'Coat'],
  dice: ['🎲', 'Dice'], dog: ['🐶', 'Dog'], duck: ['🦆', 'Duck'], egg: ['🥚', 'Egg'], eyes: ['👀', 'Eyes'],
  fish: ['🐟', 'Fish'], fox: ['🦊', 'Fox'], frog: ['🐸', 'Frog'], goat: ['🐐', 'Goat'], grapes: ['🍇', 'Grapes'],
  hat: ['🎩', 'Hat'], house: ['🏠', 'House'], key: ['🔑', 'Key'], leg: ['🦵', 'Leg'], lemon: ['🍋', 'Lemon'],
  lion: ['🦁', 'Lion'], lock: ['🔒', 'Lock'], map: ['🗺️', 'Map'], melon: ['🍈', 'Melon'], moon: ['🌙', 'Moon'],
  mouse: ['🐭', 'Mouse'], nine: ['9️⃣', 'Nine'], pear: ['🍐', 'Pear'], pie: ['🥧', 'Pie'], pig: ['🐷', 'Pig'],
  pizza: ['🍕', 'Pizza'], plane: ['✈️', 'Plane'], raccoon: ['🦝', 'Raccoon'], rain: ['🌧️', 'Rain'], rat: ['🐀', 'Rat'],
  rice: ['🍚', 'Rice'], sheep: ['🐑', 'Sheep'], shell: ['🐚', 'Shell'], ship: ['🚢', 'Ship'], shoe: ['👟', 'Shoe'],
  ski: ['🎿', 'Ski'], snail: ['🐌', 'Snail'], snake: ['🐍', 'Snake'], socks: ['🧦', 'Socks'], spoon: ['🥄', 'Spoon'],
  star: ['⭐', 'Star'], sun: ['☀️', 'Sun'], tea: ['🍵', 'Tea'], three: ['3️⃣', 'Three'], tie: ['👔', 'Tie'],
  train: ['🚆', 'Train'], tree: ['🌳', 'Tree'], truck: ['🚚', 'Truck'], two: ['2️⃣', 'Two'], whale: ['🐳', 'Whale'],
  wine: ['🍷', 'Wine'],
} satisfies Record<string, [emoji: string, word: string]>

const pinoy = {
  aso: ['🐶', 'Aso', 'Dog'], araw: ['☀️', 'Araw', 'Sun'], baboy: ['🐷', 'Baboy', 'Pig'], baka: ['🐮', 'Baka', 'Cow'],
  bangka: ['🛶', 'Bangka', 'Boat'], bata: ['🧒', 'Bata', 'Child'], bituin: ['⭐', 'Bituin', 'Star'],
  bota: ['👢', 'Bota', 'Boots'], buwan: ['🌙', 'Buwan', 'Moon'], daga: ['🐭', 'Daga', 'Mouse'],
  dagat: ['🌊', 'Dagat', 'Sea'], dahon: ['🍃', 'Dahon', 'Leaf'], ibon: ['🐦', 'Ibon', 'Bird'],
  isda: ['🐟', 'Isda', 'Fish'], itlog: ['🥚', 'Itlog', 'Egg'], kalabaw: ['🐃', 'Kalabaw', 'Water buffalo'],
  kamay: ['✋', 'Kamay', 'Hand'], kambing: ['🐐', 'Kambing', 'Goat'], kamote: ['🍠', 'Kamote', 'Sweet potato'],
  kanin: ['🍚', 'Kanin', 'Rice'], lamok: ['🦟', 'Lamok', 'Mosquito'], langgam: ['🐜', 'Langgam', 'Ant'],
  lata: ['🥫', 'Lata', 'Can'], mangga: ['🥭', 'Mangga', 'Mango'], mani: ['🥜', 'Mani', 'Peanuts'],
  manok: ['🐔', 'Manok', 'Chicken'], pagong: ['🐢', 'Pagong', 'Turtle'], pato: ['🦆', 'Pato', 'Duck'],
  payong: ['☂️', 'Payong', 'Umbrella'], pera: ['💰', 'Pera', 'Money'], pinya: ['🍍', 'Pinya', 'Pineapple'],
  pusa: ['🐱', 'Pusa', 'Cat'], puso: ['❤️', 'Puso', 'Heart'], saging: ['🍌', 'Saging', 'Banana'],
  tandang: ['🐓', 'Tandang', 'Rooster'],
} satisfies Record<string, [emoji: string, word: string, en: string]>

type ClassicKey = keyof typeof classic
type PinoyKey = keyof typeof pinoy

function classicGrid(id: string, level: BeatLevel, cells: string): BeatGrid {
  return { id, level, set: 'classic', cells: cells.split(' ').map(key => {
    const [emoji, word] = classic[key as ClassicKey]
    return { emoji, word }
  }) }
}

function pinoyGrid(id: string, level: BeatLevel, cells: string): BeatGrid {
  return { id, level, set: 'pinoy', cells: cells.split(' ').map(key => {
    const [emoji, word, en] = pinoy[key as PinoyKey]
    return { emoji, word, en }
  }) }
}

export const beatGrids: BeatGrid[] = [
  // Level 1: two pictures in easy blocks.
  classicGrid('c1-cat-dog', 1, 'cat cat dog dog cat cat dog dog'),
  classicGrid('c1-sun-moon', 1, 'sun sun moon moon sun sun moon moon'),
  classicGrid('c1-apple-banana', 1, 'apple banana apple banana apple banana apple banana'),
  classicGrid('c1-car-bus', 1, 'car car car car bus bus bus bus'),
  classicGrid('c1-fish-pig', 1, 'fish fish pig pig fish fish pig pig'),
  classicGrid('c1-pizza-cake', 1, 'pizza pizza pizza cake pizza pizza pizza cake'),
  classicGrid('c1-ball-star', 1, 'ball ball star star ball ball star star'),
  classicGrid('c1-duck-frog', 1, 'duck frog duck frog duck frog duck frog'),
  pinoyGrid('p1-mangga-kanin', 1, 'mangga mangga kanin kanin mangga mangga kanin kanin'),
  pinoyGrid('p1-aso-pusa', 1, 'aso aso pusa pusa aso aso pusa pusa'),
  pinoyGrid('p1-manok-isda', 1, 'manok isda manok isda manok isda manok isda'),

  // Level 2: the first rhymes, still only two or three pictures.
  classicGrid('c2-cat-hat', 2, 'cat hat cat hat cat cat hat hat'),
  classicGrid('c2-bee-tree', 2, 'bee bee tree tree bee tree bee tree'),
  classicGrid('c2-mouse-house', 2, 'mouse house mouse house house mouse house mouse'),
  classicGrid('c2-dog-frog', 2, 'dog frog dog dog frog frog dog frog'),
  classicGrid('c2-car-star', 2, 'car star car star star star car car'),
  classicGrid('c2-moon-spoon', 2, 'moon spoon moon spoon spoon moon moon spoon'),
  classicGrid('c2-fruit', 2, 'apple grapes banana apple grapes banana apple apple'),
  classicGrid('c2-duck-truck', 2, 'duck truck duck truck truck duck duck truck'),
  pinoyGrid('p2-saging-pinya', 2, 'saging pinya saging pinya pinya saging saging pinya'),
  pinoyGrid('p2-langit', 2, 'araw buwan bituin araw buwan bituin araw araw'),
  pinoyGrid('p2-bukid', 2, 'baboy baka kambing baboy baka kambing baka baka'),

  // Level 3: rhyme triplets.
  classicGrid('c3-cat-hat-bat', 3, 'cat hat bat cat hat bat cat cat'),
  classicGrid('c3-bee-key-tea', 3, 'bee key tea bee key tea key key'),
  classicGrid('c3-bear-pear-chair', 3, 'bear pear chair bear chair pear bear chair'),
  classicGrid('c3-boat-goat-coat', 3, 'boat goat coat goat boat coat goat goat'),
  classicGrid('c3-fox-box-socks', 3, 'fox box socks fox box box socks fox'),
  classicGrid('c3-cake-snake', 3, 'cake snake pizza cake snake pizza snake cake'),
  classicGrid('c3-lemon-melon', 3, 'lemon melon lemon lemon melon lemon melon melon'),
  classicGrid('c3-sheep-ship', 3, 'sheep ship sheep ship ship sheep sheep ship'),
  pinoyGrid('p3-pusa-puso', 3, 'pusa puso pusa puso puso pusa pusa puso'),
  pinoyGrid('p3-ma', 3, 'manok mani mangga manok mani mangga mani mani'),
  pinoyGrid('p3-daga-dagat', 3, 'daga dagat daga dagat dagat daga daga dagat'),

  // Level 4: four pictures, rhymes side by side.
  classicGrid('c4-at', 4, 'cat hat bat rat hat cat rat bat'),
  classicGrid('c4-ee', 4, 'bee key tea tree tea bee tree key'),
  classicGrid('c4-air', 4, 'bear pear chair bear pear pear chair bear'),
  classicGrid('c4-oon', 4, 'moon spoon balloon moon balloon spoon spoon moon'),
  classicGrid('c4-ock', 4, 'clock lock socks fox lock clock fox socks'),
  classicGrid('c4-bell-ball', 4, 'bell shell ball bowl bell ball shell bowl'),
  classicGrid('c4-pie-tie', 4, 'pie tie eyes pie tie tie eyes pie'),
  classicGrid('c4-tree-three', 4, 'tree three tree three three tree tree three'),
  pinoyGrid('p4-baka-bata-bota', 4, 'baka bata bota baka bota bata bata baka'),
  pinoyGrid('p4-i', 4, 'ibon itlog isda ibon isda itlog itlog ibon'),
  pinoyGrid('p4-ka', 4, 'kamay kamote kambing kalabaw kamote kamay kalabaw kambing'),

  // Level 5: four or five pictures with repeats off the pattern.
  classicGrid('c5-cap-map', 5, 'cat cap hat map cat hat cap map'),
  classicGrid('c5-snail-whale', 5, 'snail whale snail snake cake snail whale cake'),
  classicGrid('c5-air', 5, 'bear pear chair pear bear chair chair pear'),
  classicGrid('c5-oat', 5, 'boat goat coat goat coat boat boat goat'),
  classicGrid('c5-ee', 5, 'bee key tea ski tree key bee ski'),
  classicGrid('c5-dice-rice', 5, 'dice rice nine wine dice nine rice wine'),
  classicGrid('c5-ain', 5, 'plane train rain plane rain train train plane'),
  classicGrid('c5-egg-leg', 5, 'egg leg bed bread egg bed leg bread'),
  pinoyGrid('p5-manok-tandang', 5, 'manok tandang manok mani tandang mangga mani manok'),
  pinoyGrid('p5-langgam-lamok', 5, 'langgam lamok lata langgam lata lamok lamok langgam'),
  pinoyGrid('p5-payong-pagong', 5, 'payong pagong pato payong pagong pagong pato payong'),

  // Level 6: vowel ladders and five or six sound-alikes.
  classicGrid('c6-b-ladder', 6, 'bat bed bird boot book bat boot bed'),
  classicGrid('c6-ball-bell-bowl', 6, 'ball bell bowl ball bell bell bowl ball'),
  classicGrid('c6-at', 6, 'cat cap hat bat rat cap hat cat'),
  classicGrid('c6-ee', 6, 'bee key tea tree three ski tea key'),
  classicGrid('c6-sheep-shoe', 6, 'sheep ship shoe two sheep ship two shoe'),
  classicGrid('c6-lemon-lion', 6, 'lemon melon lion lemon lion melon melon lion'),
  classicGrid('c6-oon', 6, 'moon spoon balloon moon raccoon spoon balloon moon'),
  classicGrid('c6-ock', 6, 'fox box socks clock lock socks box fox'),
  pinoyGrid('p6-a-ladder', 6, 'baka bata bota lata baka bota lata bata'),
  pinoyGrid('p6-p', 6, 'pusa puso pato pera pusa pera puso pato'),
  pinoyGrid('p6-dagat', 6, 'daga dagat dahon bangka daga bangka dagat dahon'),
]
