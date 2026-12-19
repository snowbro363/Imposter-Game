import type { PromptPack } from '../schema'

// Pasabog (Word Bomb) prompts. Bomb prompts are categories with many answers, so a circle can keep
// going for 45 seconds without repeats. Quick Three prompts must be answerable in 5 seconds.

export type WordBombMode = 'bomb' | 'quick'

const general: PromptPack = {
  id: 'general', name: 'General', emoji: '🌎', prompts: [
    'Something you find in a kitchen', 'An animal that lives in the sea', 'A fruit', 'A vegetable', 'A country',
    'A city outside the Philippines', 'Something you wear', 'A job', 'A sport', 'A musical instrument',
    'Something that is red', 'Something that is round', 'Something in a bathroom', 'A car brand', 'A cartoon character',
    'A superhero', 'A body part', 'Something with wheels', 'Something in a school bag', 'A board or card game',
    'Something you plug into the wall', 'A pizza topping', 'An ice cream flavor', 'A bird', 'An insect or bug',
    'A famous singer', 'A movie title', 'An app on your phone', 'Something you do at the beach', 'Something that flies',
    'Something cold', 'A dog breed', 'A drink', 'A dessert', 'Something in a hospital',
    'Something at a birthday party', 'A word that rhymes with “day”', 'A color', 'A holiday or celebration', 'Something you can break',
    'Something that comes in pairs', 'A breakfast food', 'An animated movie', 'Something in space', 'A tool',
    'A piece of furniture', 'Something you pack for a trip', 'A video game', 'Something with buttons', 'A famous landmark',
  ],
}

const pinoy: PromptPack = {
  id: 'pinoy', name: 'Pinoy', emoji: '🥭', prompts: [
    'Something sold in a sari-sari store', 'A Filipino dish', 'A Filipino merienda', 'A Filipino dessert', 'A halo-halo ingredient',
    'A teleserye', 'A Filipino actor or actress', 'A Pinoy love team', 'A place on a jeepney signboard', 'A city in Metro Manila',
    'A Philippine province', 'A Philippine tourist spot', 'A Filipino fast-food chain', 'An OPM song', 'An OPM artist or band',
    'A Filipino street food', 'Something you can buy in Divisoria', 'What you call a family member in Filipino', 'A Filipino festival', 'Something at a Filipino kiddie party',
    'Something on the Noche Buena table', 'Something you bring to a beach outing', 'A Filipino brand', 'A larong Pinoy', 'A mall in the Philippines',
    'A pasalubong', 'A kind of silog', 'A kind of pancit', 'Something from the panaderya', 'A Filipino pamahiin',
    'Something in Lola’s house', 'Something a tita asks at a reunion', 'A fruit that grows in the Philippines', 'A PBA team or player', 'Something you see on EDSA',
    'A Philippine island', 'A Filipino hero', 'A canned good', 'Something you see inside a jeepney', 'Something you buy at 7-Eleven',
    'A Filipino soup', 'A word from a Philippine language other than Tagalog', 'A Filipino Christmas tradition', 'Something in your baon', 'A Pinoy catchphrase or meme',
    'A videoke song', 'A teleserye plot twist', 'An LRT or MRT station', 'A kakanin', 'Something a Filipino mom always says',
  ],
}

const letters: PromptPack = {
  id: 'letters', name: 'Letters', emoji: '🔤', prompts: [
    'A food that starts with K', 'A food that starts with B', 'A food that starts with P', 'An animal that starts with B', 'An animal that starts with C',
    'An animal that starts with S', 'A country that starts with S', 'A country that starts with B', 'A country that starts with C', 'A fruit that starts with M',
    'A job that starts with P', 'A job that starts with T', 'Something at home that starts with C', 'A city that starts with M', 'A city that starts with L',
    'A brand that starts with S', 'A brand that starts with N', 'A sport that starts with B', 'A singer whose name starts with A', 'A movie that starts with T',
    'A Filipino dish that starts with S', 'A Filipino dish that starts with A', 'Something you wear that starts with S', 'A vegetable that starts with C', 'A Tagalog word that starts with B',
    'A Tagalog word that starts with M', 'A Tagalog word that starts with “Ka”', 'A Tagalog word that starts with “Pa”', 'A girl’s name that starts with A', 'A boy’s name that starts with R',
    'A name that starts with J', 'A place in the Philippines that starts with B', 'A place in the Philippines that starts with C', 'A drink that starts with C', 'A dessert that starts with C',
    'Something in a classroom that starts with P', 'A cartoon character that starts with S', 'Something at the beach that starts with S', 'Something in a kitchen that starts with S', 'A word that ends in “-ing”',
    'A word that ends in “-tion”', 'A word with double letters, like “book”', 'A three-letter word', 'A word that rhymes with “ball”', 'A word with the letter Z',
  ],
}

const partyBomb: PromptPack = {
  id: 'party', name: 'After Dark', emoji: '🍹', audience: 'adult', prompts: [
    'A cheesy pickup line', 'Something you see at a club', 'A cocktail', 'A beer or liquor brand', 'A drinking game',
    'Something you say on a first date', 'A red flag in someone you’re dating', 'A green flag in someone you’re dating', 'A way to meet someone new', 'Something in a hotel room',
    'A bad reason to text your ex', 'An excuse for coming home late', 'A hangover cure', 'Something people do on a night out', 'A celebrity crush',
    'A pet name for your jowa', 'A romantic date idea', 'Something at a bachelor or bachelorette party', 'A place to steal a kiss', 'A word to describe your type',
    'Something you regret after a night of drinking', 'A slow-dance song', 'A pulutan', 'A sign that someone likes you', 'Something you pack for a staycation with your jowa',
  ],
}

const quick: PromptPack = {
  id: 'quick', name: 'Quick Three', emoji: '⚡', prompts: [
    'Name 3 colors of the rainbow', 'Name 3 sea animals', 'Name 3 red fruits', 'Name 3 things in a bathroom', 'Name 3 princesses from animated movies',
    'Name 3 planets', 'Name 3 kinds of shoes', 'Name 3 pizza toppings', 'Name 3 things you wear when it’s cold', 'Name 3 sports that use a ball',
    'Name 3 school supplies', 'Name 3 cartoon characters', 'Name 3 body parts with three letters', 'Name 3 car brands', 'Name 3 social media apps',
    'Name 3 yellow things', 'Name 3 kitchen appliances', 'Name 3 superheroes', 'Name 3 musical instruments', 'Name 3 breakfast foods',
    'Name 3 vegetables', 'Name 3 animals that fly', 'Name 3 ice cream flavors', 'Name 3 countries in Asia', 'Name 3 things in a wallet',
    'Name 3 dog breeds', 'Name 3 things you bring to the beach', 'Name 3 jobs in a hospital', 'Name 3 months with 31 days', 'Name 3 cold things',
    'Name 3 things with wheels', 'Name 3 board games', 'Name 3 fast-food chains', 'Name 3 words that rhyme with “cake”', 'Name 3 things you plug in',
    'Name 3 kinds of weather', 'Name 3 farm animals', 'Name 3 things in the sky', 'Name 3 phone brands', 'Name 3 sandwich fillings',
    'Name 3 things at a birthday party', 'Name 3 things you do in the morning', 'Name 3 shapes', 'Name 3 sticky things', 'Name 3 desserts',
    'Name 3 animals with stripes or spots', 'Name 3 things in a classroom', 'Name 3 drinks', 'Name 3 green things', 'Name 3 things that are hot',
  ],
}

const quickPinoy: PromptPack = {
  id: 'quick-pinoy', name: 'Pinoy Three', emoji: '🍗', prompts: [
    'Name 3 Jollibee menu items', 'Name 3 Filipino dishes with pork', 'Name 3 kinds of silog', 'Name 3 things sold in a sari-sari store', 'Name 3 Filipino desserts',
    'Name 3 Philippine provinces', 'Name 3 cities in Metro Manila', 'Name 3 Filipino street foods', 'Name 3 halo-halo ingredients', 'Name 3 Filipino actors',
    'Name 3 teleseryes', 'Name 3 OPM artists or bands', 'Name 3 Philippine tourist spots', 'Name 3 Filipino chichirya', 'Name 3 Filipino breakfast foods',
    'Name 3 Filipino words for family members', 'Name 3 Filipino festivals', 'Name 3 larong Pinoy', 'Name 3 kinds of pancit', 'Name 3 Noche Buena dishes',
    'Name 3 fruits that grow in the Philippines', 'Name 3 places on jeepney signboards', 'Name 3 malls in Metro Manila', 'Name 3 MRT or LRT stations', 'Name 3 Filipino heroes',
    'Name 3 McDo menu items', 'Name 3 Filipino soups', 'Name 3 kakanin', 'Name 3 pasalubong', 'Name 3 things a Filipino mom says',
  ],
}

const partyQuick: PromptPack = {
  id: 'quick-party', name: 'After Dark Three', emoji: '🍸', audience: 'adult', prompts: [
    'Name 3 cocktails', 'Name 3 beer brands', 'Name 3 drinking games', 'Name 3 dating apps', 'Name 3 pet names for a partner',
    'Name 3 first-date red flags', 'Name 3 celebrity crushes', 'Name 3 pulutan', 'Name 3 hangover cures', 'Name 3 excuses for coming home late',
    'Name 3 things you see at a club', 'Name 3 romantic date ideas', 'Name 3 love songs', 'Name 3 places to go on a date', 'Name 3 things that make someone attractive',
  ],
}

/** Packs for each mode. Filter `audience: 'adult'` packs by the shared 18+ preference. */
export const promptPacks: Record<WordBombMode, PromptPack[]> = {
  bomb: [general, pinoy, letters, partyBomb],
  quick: [quick, quickPinoy, partyQuick],
}

export const wordBombPacks: PromptPack[] = [...promptPacks.bomb, ...promptPacks.quick]
