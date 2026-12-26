import type { PromptPack } from '../schema'

// Forehead Guess packs. Every card must be something a Filipino barkada can shout clues about without
// looking anything up. Keep each pack at 60+ unique entries.
// Sexual cards belong in After Dark, behind the 18+ switch.

const icons: PromptPack = {
  id: 'forehead-icons', name: 'Pinoy Celebrities & Icons', emoji: '🌟', prompts: [
    'Alden Richards', 'Alyssa Valdez', 'Andres Bonifacio', 'Angel Locsin', 'Anne Curtis', 'apl.de.ap',
    'Apolinario Mabini', 'Arnel Pineda', 'Bea Alonzo', 'Ben&Ben', 'BINI', 'Boy Abunda',
    'Carlos Yulo', 'Catriona Gray', 'Coco Martin', 'Cong TV', 'Cory Aquino', 'Daniel Padilla',
    'Dingdong Dantes', 'Dolphy', 'Efren “Bata” Reyes', 'EJ Obiena', 'Emilio Aguinaldo', 'Enrique Gil',
    'Eraserheads', 'Fernando Poe Jr.', 'Freddie Aguilar', 'Gabriela Silang', 'Gary Valenciano', 'Heart Evangelista',
    'Hidilyn Diaz', 'Ivana Alawi', 'James Reid', 'Jessica Soho', 'Joey de Leon', 'John Lloyd Cruz',
    'Jordan Clarkson', 'Jose Mari Chan', 'Jose Rizal', 'Juan Luna', 'Judy Ann Santos', 'June Mar Fajardo',
    'Kai Sotto', 'Kathryn Bernardo', 'Kim Chiu', 'Kris Aquino', 'Lapu-Lapu', 'Lea Salonga',
    'Liza Soberano', 'Maine Mendoza', 'Manny Pacquiao', 'Marian Rivera', 'Martin Nievera', 'Melai Cantiveros',
    'Michael V.', 'Moira Dela Torre', 'Morissette Amon', 'Nadine Lustre', 'Ninoy Aquino', 'Nora Aunor',
    'Ogie Alcasid', 'Pia Wurtzbach', 'Piolo Pascual', 'Regine Velasquez', 'Sarah Geronimo', 'SB19',
    'Sharon Cuneta', 'Tandang Sora', 'Toni Gonzaga', 'Vic Sotto', 'Vice Ganda', 'Vilma Santos',
    'Willie Revillame', 'Yeng Constantino',
  ],
}

const actions: PromptPack = {
  id: 'forehead-actions', name: 'Actions to Act Out', emoji: '🕺', prompts: [
    'Accidentally liking an old photo', 'Answering the door naked', 'Bathing with a tabo in cold water',
    'Begging your ex to come back', 'Being possessed', 'Being seasick', 'Bribing a cop',
    'Changing a very dirty diaper', 'Cheating on an exam', 'Chickening out of a fight', 'Clogging the toilet',
    'Committing a robbery', 'Crying at a wedding', 'Crying in the shower', 'Cutting your own bangs', 'Dancing budots',
    'Dancing the tinikling badly', 'Digging a grave', 'Doing karaoke while drunk', 'Drowning',
    'Drunk-texting your ex', 'Eating balut', 'Escaping from prison', 'Faking a heart attack',
    'Falling down the stairs', 'Falling in love at first sight', 'Farting in an elevator', 'Fighting a flying ipis',
    'Getting a tattoo', 'Getting arrested', 'Getting dumped', 'Getting electrocuted', 'Getting hit by a tsinelas',
    'Getting robbed', 'Getting slapped by a kontrabida', 'Getting stuck in traffic while needing to pee',
    'Getting waxed', 'Giving birth', 'Going to confession', 'Haggling at the palengke', 'Hiding a body',
    'Hiding from a debt collector', 'Holding in a sneeze', 'Losing your phone', 'Milking a cow',
    'Missing the last trip home', 'Murdering a mosquito', 'Opening a coffin', 'Peeing in the pool',
    'Picking your nose', 'Picking a wedgie', 'Pole dancing', 'Pooping', 'Pretending to be sober',
    'Proposing marriage', 'Pushing a stalled jeepney', 'Riding a habal-habal', 'Running from a zombie',
    'Running from the police', 'Sacrificing a goat', 'Shaving your legs', 'Singing “My Way”', 'Sleeping in class',
    'Slipping in the bathroom', 'Smelling your own armpit', 'Sneaking home at 4 a.m.', 'Snoring',
    'Squeezing into tight jeans', 'Stabbing someone', 'Stealing a chicken', 'Stepping in dog poop',
    'Stepping on a Lego', 'Taking a mugshot', 'Taking a thirst trap', 'Throwing up', 'Twerking',
    'Waking up with a hangover', 'Walking in broken heels',
  ],
}

const characters: PromptPack = {
  id: 'forehead-characters', name: 'Famous Characters', emoji: '🦸', prompts: [
    'Aladdin', 'Ang Panday', 'Ariel', 'Barbie', 'Batman', 'Black Panther',
    'Buzz Lightyear', 'Captain America', 'Captain Barbell', 'Cinderella', 'Darna', 'Darth Vader',
    'Donald Duck', 'Doraemon', 'Dora the Explorer', 'Dracula', 'Elsa', 'Garfield',
    'Genie', 'Goku', 'Goofy', 'Harry Potter', 'Hello Kitty', 'Hermione Granger',
    'Hulk', 'Iron Man', 'Jack Sparrow', 'Jollibee', 'Joker', 'Juan Tamad',
    'Kung Fu Panda', 'Lastikman', 'Luffy', 'Luigi', 'Mario', 'Mickey Mouse',
    'Minions', 'Moana', 'Mr. Bean', 'Mulan', 'Naruto', 'Olaf',
    'Pac-Man', 'Patrick Star', 'Pedro Penduko', 'Peter Pan', 'Pikachu', 'Pinocchio',
    'Rapunzel', 'Santa Claus', 'Scooby-Doo', 'Sherlock Holmes', 'Shrek', 'Simba',
    'Snoopy', 'Snow White', 'Sonic the Hedgehog', 'Spider-Man', 'SpongeBob SquarePants', 'Squidward',
    'Superman', 'Thanos', 'Thor', 'Tinker Bell', 'Valentina', 'Voldemort',
    'Wednesday Addams', 'Winnie the Pooh', 'Wonder Woman', 'Woody', 'Yoda',
  ],
}

const familyActions: PromptPack = {
  id: 'forehead-family', name: 'Family-safe Actions', emoji: '🏡', offByDefault: true, prompts: [
    'Answering a phone call', 'Bathing with a tabo', 'Blowing bubbles', 'Blowing out birthday candles', 'Bowling', 'Boxing',
    'Brushing your teeth', 'Building a sandcastle', 'Carrying a sack of rice', 'Changing a diaper', 'Changing a flat tire', 'Climbing a coconut tree',
    'Combing your hair', 'Conducting an orchestra', 'Crying', 'Dancing the tinikling', 'Doing jumping jacks', 'Doing push-ups',
    'Driving a car', 'Eating balut', 'Eating with your hands', 'Fanning yourself in the heat', 'Feeding a baby', 'Fishing',
    'Flying a kite', 'Frying an egg', 'Haggling at the palengke', 'Hailing a jeepney', 'Hammering a nail', 'Hanging laundry',
    'Ironing clothes', 'Jogging', 'Laughing out loud', 'Lifting weights', 'Making the bed', 'Milking a cow',
    'Mopping the floor', 'Opening a gift', 'Painting a wall', 'Paying the jeepney fare', 'Peeling a mango', 'Planting rice',
    'Playing billiards', 'Playing the drums', 'Playing the guitar', 'Pushing a stalled jeepney', 'Putting on a tie', 'Putting on makeup',
    'Riding a bicycle', 'Riding a horse', 'Riding a tricycle', 'Riding an escalator', 'Rowing a boat', 'Sawing wood',
    'Serving a volleyball', 'Shaving', 'Shooting a three-pointer', 'Singing karaoke', 'Skateboarding', 'Skipping rope',
    'Sleepwalking', 'Slurping noodles', 'Sneezing', 'Surfing', 'Sweeping the floor', 'Swimming',
    'Taking a selfie', 'Taking a shower', 'Texting on a phone', 'Tying your shoelaces', 'Typing on a keyboard', 'Walking a dog',
    'Washing clothes by hand', 'Washing the dishes', 'Wrapping a gift', 'Yawning',
  ],
}

const afterDark: PromptPack = {
  id: 'forehead-after-dark', name: 'After Dark', emoji: '🌙', audience: 'adult', prompts: [
    '69', 'Bachelor party', 'Blowjob', 'Body count', 'Body shots', 'Bondage', 'Boob job', 'Booty call', 'Boxers',
    'Bra', 'Brazilian wax', 'Car sex', 'Commando', 'Condom', 'Cougar', 'Dildo', 'Dirty talk', 'Doggy style',
    'Dominatrix', 'Edible underwear', 'Faking an orgasm', 'Foot fetish', 'Foreplay', 'Friends with benefits',
    'G-string', 'Getting caught in the act', 'Handcuffs', 'Hickey', 'Horny', 'Kama Sutra', 'Lap dance', 'Lube',
    'Massage with extra service', 'Masturbation', 'Mile-high club', 'Missionary', 'Moaning', 'Morning wood', 'Motel',
    'Nipples', 'Nude beach', 'Nudes', 'One-night stand', 'OnlyFans', 'Orgasm', 'Orgy', 'Pole dancer', 'Porn',
    'Quickie', 'Role-play', 'Safe word', 'Sex on the beach', 'Sex toy', 'Sexting', 'Skinny-dipping', 'Spanking',
    'Stripper', 'Sugar daddy', 'Threesome', 'Tinder hookup', 'Vasectomy', 'Viagra', 'Vibrator', 'Walk of shame',
    'Whipped cream',
  ],
}

export const foreheadPacks: PromptPack[] = [icons, actions, characters, familyActions, afterDark]
