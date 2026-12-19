import type { PromptPack } from '../schema'

// Charades owns its prompt lists so word-bank edits for Imposter never change these decks.

const solo: PromptPack = {
  id: 'solo', name: 'Solo stunts', emoji: '🎭', prompts: [
    'Walking a tightrope', 'Juggling oranges', 'Escaping handcuffs', 'Spinning a plate', 'Riding a unicycle',
    'Pulling a rabbit from a hat', 'Climbing a rope', 'Balancing a book on your head', 'Moonwalking', 'Swallowing a sword',
    'Playing air guitar', 'Conducting a choir', 'Tap dancing', 'Blowing up a balloon', 'Doing a handstand',
    'Riding a mechanical bull', 'Jumping rope', 'Catching a butterfly', 'Throwing a lasso', 'Doing the limbo',
    'Surfing a giant wave', 'Doing a magic trick', 'Walking in flippers', 'Spinning a hula hoop', 'Marching like a soldier',
    'Playing invisible drums', 'Dodging laser beams', 'Skiing downhill', 'Lifting a heavy trophy', 'Flying like a bird',
    'Stomping like a giant', 'Pretending to faint', 'Crawling through a tunnel', 'Rowing a boat', 'Tiptoeing past a guard',
    'Playing a violin', 'Swinging on a vine', 'Dancing like a robot', 'Walking down imaginary stairs', 'Riding a broomstick',
    'Taking a bow', 'Opening a parachute', 'Playing a flute', 'Balancing on one leg', 'Blowing bubbles',
    'Climbing a ladder', 'Riding a pogo stick', 'Throwing a boomerang', 'Striking a superhero pose', 'Playing a piano',
  ],
}

const packs: PromptPack[] = [
  {
    id: 'actions', name: 'Daily actions', emoji: '🏠', prompts: [
      'Brushing your teeth', 'Making a sandwich', 'Missing the bus', 'Opening a stuck jar', 'Hailing a taxi',
      'Vacuuming the carpet', 'Packing a suitcase', 'Washing the car', 'Taking a selfie', 'Peeling a banana',
      'Hanging up laundry', 'Painting a wall', 'Frying an egg', 'Wrapping a gift', 'Walking the dog',
      'Getting a haircut', 'Changing a light bulb', 'Folding a blanket', 'Making the bed', 'Tying shoelaces',
      'Ironing a shirt', 'Baking a cake', 'Riding an elevator', 'Putting up a tent', 'Mowing the lawn',
      'Swatting a mosquito', 'Cleaning a window', 'Waiting in line', 'Looking for keys', 'Catching a train',
      'Feeding a baby', 'Lighting a candle', 'Knitting a scarf', 'Trying on shoes', 'Watering flowers',
      'Taking a shower', 'Eating noodles', 'Scooping ice cream', 'Popping a balloon', 'Washing dishes',
      'Taking out the trash', 'Putting on makeup', 'Drinking hot coffee', 'Carrying groceries', 'Flossing teeth',
      'Bouncing a ball', 'Cracking an egg', 'Building a sandcastle', 'Flying a kite', 'Opening an umbrella',
    ],
  },
  {
    id: 'scenes', name: 'Team scenes', emoji: '🎬', prompts: [
      'A wedding proposal', 'An orchestra', 'A roller coaster', 'A crowded elevator', 'A pirate ship',
      'A family photo', 'A surprise party', 'A traffic jam', 'A runway show', 'A tug of war',
      'A marching band', 'A cooking contest', 'A magic show', 'A car wash', 'A snowball fight',
      'A haunted house', 'A bicycle race', 'A birthday party', 'A bank robbery', 'A game of tag',
      'A relay race', 'A cheerleading squad', 'A conga line', 'A dinosaur museum', 'A talent show',
      'A bumpy flight', 'A pillow fight', 'A penalty kick', 'A wedding dance', 'A space launch',
      'A game of hide-and-seek', 'A dance battle', 'A tennis match', 'A train station', 'A rock concert',
      'A basketball game', 'A circus parade', 'A busy restaurant', 'A fashion shoot', 'A graduation ceremony',
      'A pit stop', 'A rowing team', 'A busy hair salon', 'A campfire', 'A school of fish',
      'A movie theater', 'A puppet show', 'A photo booth', 'A giant wave', 'A zoo escape',
    ],
  },
  {
    id: 'silly', name: 'Silly situations', emoji: '🤪', prompts: [
      'Walking on the moon', 'A robot running low', 'Slipping on a peel', 'Eating sour candy', 'A zombie invasion',
      'A penguin parade', 'Chasing your tail', 'A chicken crossing the road', 'Losing a wig', 'Hiccups',
      'A slow-motion race', 'An invisible wall', 'A melting snowman', 'An itchy back', 'Brain freeze',
      'A superhero landing', 'A runaway shopping cart', 'Getting stuck in mud', 'A cat chasing a laser', 'A bouncing jelly',
      'Eating a giant burger', 'A fish out of water', 'Fighting the wind', 'A sneezing fit', 'A dancing dinosaur',
      'A dog chasing a car', 'A baby learning to walk', 'An exploding popcorn maker', 'A leaky roof', 'Walking on hot sand',
      'A mosquito in the room', 'Sleepwalking', 'An invisible dog', 'A broken escalator', 'A very heavy backpack',
      'Getting tangled in tape', 'A shrinking room', 'A flying carpet', 'A banana phone', 'An alien landing',
      'A cowboy on a horse', 'A squirrel hiding nuts', 'A wobbly chair', 'A sleeping giant', 'A stuck zipper',
      'A ninja in training', 'A lost tourist', 'A balloon losing air', 'A cranky toddler', 'A spicy pepper',
    ],
  },
  {
    id: 'animals', name: 'Animals', emoji: '🐾', prompts: [
      'Alligator', 'Ant', 'Bat', 'Beaver', 'Bee',
      'Butterfly', 'Camel', 'Capybara', 'Cat', 'Chameleon',
      'Cheetah', 'Clownfish', 'Crab', 'Crocodile', 'Dog',
      'Dolphin', 'Eagle', 'Elephant', 'Flamingo', 'Fox',
      'Frog', 'Giraffe', 'Goose', 'Gorilla', 'Hedgehog',
      'Horse', 'Jellyfish', 'Kangaroo', 'Koala', 'Lion',
      'Octopus', 'Otter', 'Owl', 'Panda', 'Parrot',
      'Peacock', 'Penguin', 'Polar bear', 'Rabbit', 'Raccoon',
      'Seahorse', 'Shark', 'Sloth', 'Snail', 'Snake',
      'Tiger', 'Turtle', 'Whale', 'Wolf', 'Zebra',
    ],
  },
  {
    id: 'jobs', name: 'Occupations', emoji: '💼', prompts: [
      'Accountant', 'Actor', 'Architect', 'Artist', 'Astronaut',
      'Baker', 'Barber', 'Bus driver', 'Carpenter', 'Cashier',
      'Chef', 'Coach', 'Courier', 'Dancer', 'Dentist',
      'Designer', 'Detective', 'Doctor', 'Electrician', 'Engineer',
      'Farmer', 'Firefighter', 'Flight attendant', 'Florist', 'Journalist',
      'Judge', 'Lawyer', 'Librarian', 'Lifeguard', 'Mail carrier',
      'Mechanic', 'Musician', 'Nurse', 'Optometrist', 'Photographer',
      'Pilot', 'Plumber', 'Police officer', 'Programmer', 'Receptionist',
      'Scientist', 'Security guard', 'Singer', 'Tailor', 'Teacher',
      'Tour guide', 'Translator', 'Veterinarian', 'Waiter', 'Zookeeper',
    ],
  },
  {
    id: 'sports', name: 'Sports', emoji: '🏀', prompts: [
      'American football', 'Archery', 'Arm wrestling', 'Badminton', 'Baseball',
      'Basketball', 'Beach volleyball', 'Billiards', 'Bowling', 'Boxing',
      'Chess', 'Cricket', 'Cycling', 'Darts', 'Discus throw',
      'Diving', 'Dodgeball', 'Equestrian', 'Fencing', 'Figure skating',
      'Formula One', 'Golf', 'Gymnastics', 'Handball', 'High jump',
      'Ice hockey', 'Javelin throw', 'Karate', 'Kickboxing', 'Long jump',
      'Marathon', 'Polo', 'Rock climbing', 'Rowing', 'Rugby',
      'Sailing', 'Skateboarding', 'Skiing', 'Snowboarding', 'Soccer',
      'Squash', 'Surfing', 'Swimming', 'Table tennis', 'Taekwondo',
      'Tennis', 'Volleyball', 'Water polo', 'Weightlifting', 'Wrestling',
    ],
  },
]

export type CharadesVariant = 'classic' | 'reverse'
export const promptPacks = {
  classic: packs.map(pack => pack.id === 'scenes' ? solo : pack),
  reverse: packs,
}
