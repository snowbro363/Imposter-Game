import type { PromptPack } from '../schema'

// Word Bomb prompts. Bomb prompts are categories with many answers, so a circle can keep
// going for 45 seconds without repeats. Quick Three prompts must be answerable in 5 seconds.
//
// The fun is in what people blurt out under pressure, so ask for answers that expose someone. Swearing and
// dark humor are fine outside the Family-safe packs; sexual prompts belong in the 18+ packs.

export type WordBombMode = 'bomb' | 'quick'

const general: PromptPack = {
  id: 'general', name: 'General', emoji: '💣', prompts: [
    'A reason to get fired', 'Something you’d hide from your mom', 'A terrible thing to say at a funeral',
    'A terrible thing to say at a wedding', 'A murder weapon you can find in this house', 'A place to hide a body',
    'A lie people put on their résumé', 'A lie everyone tells', 'Something you should never lick',
    'Something you don’t want to find in your food', 'Something you don’t want to hear from your surgeon',
    'Something you don’t want to hear from the pilot', 'Something in a serial killer’s house',
    'A way to die in a horror movie', 'A crime you could probably get away with',
    'Something people steal from hotels', 'Something people steal from the office', 'A swear word, in any language',
    'An insult with no swear words in it', 'A reason to dump someone', 'A fictional villain who had a point',
    'An excuse for being late', 'A text that would ruin your day', 'Something you should never Google at work',
    'Something you do only when nobody’s watching', 'A cursed name for a baby', 'A terrible name for a restaurant',
    'A tattoo you’d regret', 'A terrible gift for your in-laws', 'Something you’d buy if you were disgustingly rich',
    'Something you’d do for one million pesos', 'Something that smells like shit',
    'Something that makes you want to scream', 'A type of person you’d block immediately',
    'Something people say right before a fight', 'Something that’s legal but feels illegal',
    'Something a toxic person says', 'Something an annoying co-worker does',
    'Something you’d save from a fire before your friends', 'A weapon for the zombie apocalypse',
    'A good job for a compulsive liar', 'Something a cult leader would say', 'A rule in the cult you’re starting',
    'A sign you’re broke', 'A sign you’re getting old', 'The worst place to fart', 'The worst time to start laughing',
    'Something drunk people always say', 'A stupid way to end up in the ER', 'A conspiracy theory',
    'The worst place to run into your ex', 'A petty way to get revenge', 'A reason to get kicked out of a mall',
    'Another word for poop', 'A scam', 'Something you’d miss in prison', 'An animal you’d lose a fight to',
    'Something you’d confess only on your deathbed',
  ],
}

const pinoy: PromptPack = {
  id: 'pinoy', name: 'Pinoy', emoji: '🥭', prompts: [
    'Something sold in a sari-sari store', 'A Pinoy swear word or insult',
    'Something a tita asks at a reunion to ruin your day', 'An excuse for not paying your utang',
    'A teleserye plot twist', 'Something a kontrabida would say', 'Something a Filipino mom yells',
    'Something that flies at you when Mama is angry', 'A reason to get called to the barangay',
    'Something you’ve seen on EDSA that made you say “tangina”', 'A Filipino dish', 'A pulutan',
    'A Filipino street food that might kill you', 'Something you take home from a handaan',
    'Something you’d find in Lola’s house', 'A Filipino pamahiin', 'A Filipino monster, ghost or engkanto',
    'Something Lola says will cure anything', 'A politician’s excuse',
    'Something a politician puts their own face on', 'A promise every candidate makes',
    'Something that only happens at a lamay', 'A song that should be banned from videoke',
    'Something you see inside a jeepney', 'Something you’d say to a holdaper',
    'Something a Marites says before the chismis', 'A pet name couples use in the Philippines',
    'A Pinoy nickname, like Jun-Jun or Bong', 'A place on a jeepney signboard', 'A city in Metro Manila',
    'A Philippine province', 'A Philippine tourist spot that disappoints', 'A Filipino fast-food order',
    'An OPM song to cry to', 'An OPM artist or band', 'A Filipino actor or actress',
    'Something you can buy in Divisoria', 'A halo-halo ingredient', 'A kind of silog', 'Something from the panaderya',
    'A larong Pinoy', 'Something in a balikbayan box', 'Something you do during a brownout',
    'A sign that a Filipino house is haunted', 'Something you say when you’re not really on the way',
    'A sign that someone is about to borrow money', 'Something a drunk tito says',
    'Something that breaks out at a barangay liga', 'A canned good', 'A Pinoy catchphrase or meme',
    'A Filipino Christmas tradition', 'A word from a Philippine language other than Tagalog',
  ],
}

const letters: PromptPack = {
  id: 'letters', name: 'Letters', emoji: '🔤', prompts: [
    'An insult that starts with B', 'An insult that starts with P',
    'A swear word or almost-swear word that starts with S', 'Something you’d hide from your mom that starts with C',
    'Something you’d find at a crime scene that starts with B', 'A murder weapon that starts with S',
    'Something disgusting that starts with P', 'Something disgusting that starts with S',
    'A reason to dump someone that starts with C', 'A reason to call the cops that starts with S',
    'A crime that starts with B', 'Something in prison that starts with B',
    'Something in a haunted house that starts with C', 'Something you’d scream that starts with A',
    'A bad habit that starts with S', 'Something you lose when you’re drunk that starts with P',
    'A name for your worst ex that starts with J', 'A name that sounds rich and starts with C',
    'A name you’d never give your child that starts with B', 'A Tagalog insult that starts with B',
    'A Tagalog word that starts with M', 'A Tagalog word that starts with “Ka”',
    'A Tagalog word that starts with “Pa”', 'A Tagalog word that starts with T',
    'A word people only say in an argument that starts with N', 'A food that starts with K',
    'A food that starts with P', 'A Filipino dish that starts with S',
    'An animal that could kill you and starts with S', 'An animal that starts with B', 'An animal that starts with C',
    'A brand that starts with S', 'A brand that starts with N', 'A job that starts with P',
    'A job you’d hate that starts with T', 'Something at home you could throw that starts with C',
    'A body part that starts with T', 'Something you wear that starts with S', 'A drink that starts with C',
    'A movie that starts with T', 'A place in the Philippines that starts with B',
    'A country you’d flee to that starts with S', 'A word that rhymes with “duck”', 'A word that rhymes with “hell”',
    'A word that rhymes with “dead”', 'A word that ends in “-tion”', 'A word with the letter Z',
  ],
}

const family: PromptPack = {
  id: 'classic', name: 'Family-safe', emoji: '🏡', offByDefault: true, prompts: [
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

const partyBomb: PromptPack = {
  id: 'party', name: 'After Dark', emoji: '🍹', audience: 'adult', prompts: [
    'Another word for penis', 'Another word for boobs', 'Another word for sex', 'A sex position, real or invented',
    'Something you never want to hear during sex', 'Something you’d say during sex and also at Jollibee',
    'Something you’d say during sex and also at a job interview', 'A terrible place to have sex',
    'A place people have definitely had sex in this city', 'A kink', 'A safe word', 'Something in a motel room',
    'Something you’d hide before your mom visits', 'A bad thing to use as lube',
    'A porn title based on a regular movie', 'A porn category', 'A reason to fake an orgasm',
    'Something that kills the mood', 'A terrible caption for a nude', 'A turn-on nobody admits to',
    'A song to have sex to', 'A song you should never have sex to', 'A bad thing to yell when you finish',
    'Something worse to find than someone else’s underwear', 'A way to sneak out after a one-night stand',
    'A sign that the sex was bad', 'A sign that someone’s cheating', 'A lie you tell on a dating app',
    'A dirty pickup line', 'A food that looks like a private part', 'Something you regret after a night of drinking',
    'A bad reason to text your ex', 'A red flag you’d ignore because they’re hot', 'An excuse for that hickey',
    'An excuse for coming home at 6 a.m.', 'Something people do at a club that they’d deny tomorrow',
    'A drinking game', 'A cocktail, beer or liquor brand', 'A pulutan with a dirty double meaning',
    'A pet name for your jowa', 'A celebrity you’d leave your jowa for', 'A stripper name',
    'A body part people like to bite', 'Something you’d find in a sex shop', 'A reason to stop halfway',
  ],
}

const quick: PromptPack = {
  id: 'quick', name: 'Quick Three', emoji: '⚡', prompts: [
    'Name 3 places to hide a body', 'Name 3 swear words', 'Name 3 reasons to dump someone',
    'Name 3 things you’d steal from a hotel', 'Name 3 ways to die in a horror movie',
    'Name 3 lies you tell your boss', 'Name 3 lies you tell your mom',
    'Name 3 people here you’d eat first on a deserted island', 'Name 3 people who owe you money',
    'Name 3 things you shouldn’t say at a funeral', 'Name 3 things you’d hear in a cult',
    'Name 3 murder weapons in a kitchen', 'Name 3 things that smell like shit', 'Name 3 words for poop',
    'Name 3 things you’d hide from your mom', 'Name 3 terrible baby names', 'Name 3 stupid names for a dog',
    'Name 3 things you do when you’re drunk', 'Name 3 scams', 'Name 3 bad habits of the person on your left',
    'Name 3 things the person on your right is bad at', 'Name 3 excuses for not replying',
    'Name 3 excuses to leave a party early', 'Name 3 things that make you want to scream',
    'Name 3 animals you could beat in a fight', 'Name 3 animals that would destroy you',
    'Name 3 celebrities you’d marry for the money', 'Name 3 villains you’d date',
    'Name 3 things you’d buy with stolen money', 'Name 3 crimes you’d be good at', 'Name 3 things rich people ruined',
    'Name 3 stupid things you’ve cried about', 'Name 3 things in your search history',
    'Name 3 things you wasted money on', 'Name 3 things you’d never lend a friend', 'Name 3 things to say to a ghost',
    'Name 3 ways to annoy a roommate', 'Name 3 ways to get fired today', 'Name 3 lies people put on a résumé',
    'Name 3 things to yell at a slow walker', 'Name 3 red flags in a friend',
    'Name 3 apps that are ruining your life', 'Name 3 terrible tattoo ideas', 'Name 3 things you’d miss in prison',
    'Name 3 people you’d call from jail', 'Name 3 famous last words of an idiot',
    'Name 3 things you can’t do with a hangover', 'Name 3 body parts you could live without',
    'Name 3 things you’d save from a fire before your friends', 'Name 3 weapons for a zombie apocalypse',
    'Name 3 songs for your enemy’s funeral', 'Name 3 reasons to fake your own death',
  ],
}

const quickPinoy: PromptPack = {
  id: 'quick-pinoy', name: 'Pinoy Three', emoji: '🍗', prompts: [
    'Name 3 Pinoy swear words', 'Name 3 things your mom yells at you', 'Name 3 questions titas ask to ruin a reunion',
    'Name 3 excuses for not paying utang', 'Name 3 things you smuggle out of a handaan',
    'Name 3 teleserye plot twists', 'Name 3 lines a kontrabida would say',
    'Name 3 reasons to get called to the barangay', 'Name 3 Filipino monsters',
    'Name 3 things Lola uses to cure everything', 'Name 3 things politicians put their face on',
    'Name 3 songs people murder at videoke', 'Name 3 things you’d never take out in a jeepney',
    'Name 3 nicknames like Jun-Jun', 'Name 3 things you can finish in EDSA traffic',
    'Name 3 things a drunk tito says', 'Name 3 things people do at a lamay', 'Name 3 pamahiin',
    'Name 3 things that hit you when Mama is mad', 'Name 3 Pinoy insults', 'Name 3 things to say to a holdaper',
    'Name 3 things to do in a brownout', 'Name 3 pulutan', 'Name 3 Jollibee menu items', 'Name 3 kinds of silog',
    'Name 3 things sold in a sari-sari store', 'Name 3 Filipino street foods', 'Name 3 Philippine provinces',
    'Name 3 cities in Metro Manila', 'Name 3 OPM artists or bands', 'Name 3 MRT or LRT stations',
    'Name 3 Filipino chichirya',
  ],
}

const quickFamily: PromptPack = {
  id: 'quick-classic', name: 'Family-safe Three', emoji: '🏡', offByDefault: true, prompts: [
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

const partyQuick: PromptPack = {
  id: 'quick-party', name: 'After Dark Three', emoji: '🍸', audience: 'adult', prompts: [
    'Name 3 sex positions', 'Name 3 words for penis', 'Name 3 words for boobs', 'Name 3 kinks',
    'Name 3 terrible places to have sex', 'Name 3 things not to say during sex', 'Name 3 places you’ve made out',
    'Name 3 things in a motel room', 'Name 3 things that kill the mood', 'Name 3 turn-ons', 'Name 3 turn-offs',
    'Name 3 songs for sex', 'Name 3 good safe words', 'Name 3 stripper names',
    'Name 3 things you’d find in a sex shop', 'Name 3 lies people tell on dating apps',
    'Name 3 people you’ve regretted kissing, no names needed', 'Name 3 red flags you’ve ignored',
    'Name 3 reasons to text your ex', 'Name 3 reasons not to text your ex', 'Name 3 excuses for a hickey',
    'Name 3 celebrities you’d cheat with', 'Name 3 dirty words in Tagalog', 'Name 3 foods that look dirty',
    'Name 3 noises you’d hear through a motel wall', 'Name 3 signs of bad sex', 'Name 3 terrible names to moan',
    'Name 3 body parts you like being kissed on', 'Name 3 drinks that make you horny', 'Name 3 drinking games',
    'Name 3 hangover cures', 'Name 3 excuses for coming home at 6 a.m.',
  ],
}

/** Packs for each mode. Filter `audience: 'adult'` packs by the shared 18+ preference. */
export const promptPacks: Record<WordBombMode, PromptPack[]> = {
  bomb: [general, pinoy, letters, family, partyBomb],
  quick: [quick, quickPinoy, quickFamily, partyQuick],
}

export const wordBombPacks: PromptPack[] = [...promptPacks.bomb, ...promptPacks.quick]
