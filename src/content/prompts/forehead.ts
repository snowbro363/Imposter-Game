import type { PromptPack } from '../schema'

// Forehead Guess packs. Every card must be something a Filipino barkada can shout clues about without
// looking anything up. Keep each pack at 60+ unique entries.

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

export const foreheadPacks: PromptPack[] = [icons, actions, characters]
