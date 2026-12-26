import { parseRoster, type Universe } from './types'

/**
 * Ratings are this game's own opinions, blending the comics and the films. They are meant to start
 * arguments, not settle them. The id is the portrait's file name in the public Superhero API data set.
 */
const roster = `
346-iron-man | Iron Man | 82 82 96 84 86 66 | 85 | avengers | Genius in a flying armored suit
149-captain-america | Captain America | 44 42 74 58 24 96 | 69 | avengers | Super-soldier with an unbreakable shield
659-thor | Thor | 97 88 60 95 96 90 | 95 | avengers,asgard | God of Thunder with a magic hammer
332-hulk | Hulk | 100 60 42 99 62 72 | 93 | avengers | The madder he gets, the stronger he gets
107-black-widow | Black Widow | 18 32 78 26 16 92 | 43 | avengers | Master spy and assassin
313-hawkeye | Hawkeye | 20 28 62 24 30 85 | 41 | avengers | Archer who never misses
251-falcon | Falcon | 22 64 60 32 38 72 | 46 | avengers | Winged soldier with a drone partner
714-winter-soldier | Winter Soldier | 50 42 60 56 30 90 | 60 | avengers | Assassin with a metal arm
703-war-machine | War Machine | 80 76 64 82 80 70 | 76 | avengers | Flying armor loaded with guns
697-vision | Vision | 84 78 94 90 90 62 | 89 | avengers | Android who walks through walls
579-scarlet-witch | Scarlet Witch | 14 40 70 48 99 42 | 96 | avengers,mystic | Chaos magic that rewrites reality
536-quicksilver | Quicksilver | 30 97 54 46 40 52 | 66 | avengers,xmen | Runs faster than sound
31-ant-man-ii | Ant-Man | 62 36 72 44 58 56 | 58 | avengers | Shrinks, grows and talks to ants
708-wasp | Wasp | 30 62 74 36 56 62 | 55 | avengers | Shrinks, flies and stings
726-yellowjacket | Yellowjacket | 28 36 90 30 46 36 | 45 | avengers | Size-changing scientist
719-wonder-man | Wonder Man | 90 66 56 90 78 62 | 82 | avengers | Movie star made of pure energy
462-mockingbird | Mockingbird | 24 32 78 28 14 86 | 40 | avengers | Spy with battle staves
157-captain-marvel | Captain Marvel | 93 95 66 92 94 80 | 93 | avengers,cosmic | Flies through space and fires photon blasts
589-she-hulk | She-Hulk | 94 48 82 93 40 70 | 83 | avengers | Lawyer with Hulk strength
325-hercules | Hercules | 96 50 40 92 56 88 | 86 | avengers | Demigod who loves a brawl
583-sentry | Sentry | 99 96 54 97 96 54 | 97 | avengers | The power of a million exploding suns
43-ares | Ares | 86 46 62 84 38 97 | 81 | avengers | God of War
226-doctor-strange | Doctor Strange | 16 46 92 46 97 58 | 92 | avengers,mystic | Sorcerer Supreme
106-black-panther | Black Panther | 46 52 89 66 40 93 | 73 | avengers | King of Wakanda in a vibranium suit
587-shang-chi | Shang-Chi | 38 52 64 48 54 100 | 73 | avengers,street | Greatest martial artist alive
620-spider-man | Spider-Man | 72 76 91 62 50 82 | 79 | avengers,spider | Wall-crawler with a sense for danger
470-moon-knight | Moon Knight | 40 38 56 58 40 88 | 61 | street,mystic | Fist of the Egyptian moon god
416-luke-cage | Luke Cage | 74 34 54 88 26 74 | 66 | street | Bulletproof Hero of Harlem
345-iron-fist | Iron Fist | 58 48 56 52 70 97 | 70 | street,mystic | Kung fu master with a glowing punch
201-daredevil | Daredevil | 24 42 74 34 34 94 | 56 | street | Blind lawyer with radar senses
361-jessica-jones | Jessica Jones | 70 38 64 62 22 54 | 54 | street | Super-strong private eye
530-punisher | Punisher | 26 26 68 38 16 93 | 48 | street | One-man army
238-elektra | Elektra | 24 42 60 32 26 95 | 50 | street | Ninja assassin with twin sai
112-blade | Blade | 56 54 62 64 40 93 | 69 | street,mystic | Half-vampire vampire hunter
280-ghost-rider | Ghost Rider | 76 64 42 90 92 68 | 88 | street,mystic | Flaming spirit of vengeance
180-cloak | Cloak | 14 56 42 40 74 36 | 54 | street | Teleports people through darkness
198-dagger | Dagger | 14 38 48 26 66 54 | 47 | street | Throws knives made of light
489-nick-fury | Nick Fury | 18 24 88 26 14 84 | 42 | avengers | Spymaster who runs S.H.I.E.L.D.
630-star-lord | Star-Lord | 24 38 56 32 42 70 | 44 | guardians,cosmic | Outlaw with jet boots and a mixtape
275-gamora | Gamora | 66 52 70 66 30 95 | 72 | guardians,cosmic | Deadliest woman in the galaxy
234-drax-the-destroyer | Drax | 78 36 24 78 28 85 | 68 | guardians,cosmic | Takes everything literally, hits hard
303-groot | Groot | 82 26 36 84 54 52 | 70 | guardians,cosmic | I am Groot
566-rocket-raccoon | Rocket Raccoon | 12 34 91 20 52 62 | 49 | guardians,cosmic | Builds bombs out of scrap
431-mantis | Mantis | 22 36 58 36 66 72 | 47 | guardians,cosmic | Feels and controls emotions
487-nebula | Nebula | 58 46 72 70 36 86 | 66 | guardians,cosmic | Rebuilt cyborg daughter of Thanos
705-warlock | Adam Warlock | 82 84 78 86 97 66 | 93 | guardians,cosmic | Artificial being with cosmic power
496-nova | Nova | 84 95 58 86 90 60 | 87 | cosmic | Human Rocket of the Nova Corps
598-silver-surfer | Silver Surfer | 94 100 78 95 98 56 | 98 | cosmic | Herald who surfs faster than light
273-galactus | Galactus | 99 86 98 100 100 44 | 100 | cosmic,villains | Eats planets
709-watcher | The Watcher | 72 80 100 90 98 14 | 96 | cosmic | Sees everything, swore not to interfere
285-gladiator | Gladiator | 98 95 48 96 82 72 | 94 | cosmic | As strong as he is confident
79-beta-ray-bill | Beta Ray Bill | 95 84 62 94 92 88 | 92 | asgard,cosmic | Alien worthy of Thor's power
717-wolverine | Wolverine | 52 46 58 97 34 97 | 80 | xmen,avengers | Metal claws and instant healing
196-cyclops | Cyclops | 22 26 78 30 82 76 | 67 | xmen | Laser eyes and a battle plan
356-jean-grey | Jean Grey | 16 40 78 40 96 44 | 91 | xmen | Telepath who moves things with her mind
517-phoenix | Phoenix | 88 97 84 95 100 56 | 99 | xmen,cosmic | Cosmic fire of life and death
638-storm | Storm | 20 66 70 40 94 70 | 86 | xmen | Controls the weather
567-rogue | Rogue | 78 64 56 74 88 68 | 84 | xmen,avengers | Steals powers with a touch
274-gambit | Gambit | 24 42 62 34 66 80 | 62 | xmen | Throws exploding cards
75-beast | Beast | 64 54 97 54 20 74 | 62 | xmen,avengers | Acrobatic blue scientist
490-nightcrawler | Nightcrawler | 22 88 56 32 60 80 | 61 | xmen | Teleporting swordsman with a tail
185-colossus | Colossus | 90 34 54 92 30 64 | 77 | xmen | Turns his body to steel
339-iceman | Iceman | 40 64 52 74 93 52 | 85 | xmen | Freezes anything
586-shadowcat | Kitty Pryde | 14 34 83 64 56 64 | 57 | xmen | Walks through solid walls
527-professor-x | Professor X | 8 10 98 12 98 20 | 90 | xmen | World's strongest telepath
480-mystique | Mystique | 28 38 82 44 48 84 | 58 | xmen,villains | Looks like anyone she wants
372-jubilee | Jubilee | 14 32 50 24 58 48 | 38 | xmen | Shoots fireworks from her hands
529-psylocke | Psylocke | 28 46 64 36 76 91 | 67 | xmen | Ninja with a psychic blade
92-bishop | Bishop | 32 34 62 48 82 80 | 67 | xmen | Absorbs energy and fires it back
145-cable | Cable | 54 36 80 60 84 87 | 78 | xmen | Time-traveling soldier
213-deadpool | Deadpool | 42 46 40 98 22 91 | 70 | xmen | Can't die, won't shut up
227-domino | Domino | 22 38 62 28 60 79 | 53 | xmen | Luck is her superpower
488-negasonic-teenage-warhead | Negasonic | 12 34 50 42 80 34 | 53 | xmen | Living explosion with an attitude
241-emma-frost | Emma Frost | 56 20 88 82 88 40 | 80 | xmen,villains | Telepath who turns to diamond
311-havok | Havok | 20 26 58 34 85 56 | 65 | xmen | Cyclops's brother, fires plasma rings
523-polaris | Polaris | 18 50 58 44 88 42 | 74 | xmen | Mistress of magnetism
24-angel | Angel | 26 68 56 34 22 52 | 39 | xmen | Rich, handsome and has wings
40-archangel | Archangel | 34 76 56 56 46 68 | 59 | xmen | Razor-sharp metal wings
61-banshee | Banshee | 18 60 56 26 62 56 | 46 | xmen | Flies on his own scream
723-x-23 | X-23 | 40 48 66 91 24 95 | 71 | xmen | Wolverine's deadly clone daughter
115-blink | Blink | 14 80 50 26 68 52 | 56 | xmen | Opens portals anywhere
478-multiple-man | Multiple Man | 22 26 58 28 52 60 | 45 | xmen | Copies himself on impact
403-legion | Legion | 20 50 44 36 98 28 | 94 | xmen | A different power for every personality
423-magneto | Magneto | 22 58 91 58 97 56 | 94 | xmen,villains | Controls all metal
570-sabretooth | Sabretooth | 58 46 42 90 20 86 | 66 | xmen,villains | Wolverine's savage rival
374-juggernaut | Juggernaut | 98 42 18 98 46 50 | 87 | xmen,villains | Can't be stopped once he's moving
670-toad | Toad | 36 54 46 34 24 44 | 30 | xmen,villains | Super tongue, super hops
532-pyro | Pyro | 16 24 42 24 66 34 | 40 | xmen,villains | Controls fire but can't make it
119-blob | Blob | 80 10 18 92 14 46 | 56 | xmen,villains | Nothing can move him
400-lady-deathstrike | Lady Deathstrike | 46 46 62 82 24 91 | 64 | xmen,villains | Cyborg with claws for fingers
35-apocalypse | Apocalypse | 92 68 94 96 95 74 | 97 | xmen,villains | The first and oldest mutant
460-mister-sinister | Mister Sinister | 58 40 99 85 82 42 | 87 | xmen,villains | Immortal mad geneticist
456-mister-fantastic | Mister Fantastic | 30 36 100 72 50 44 | 76 | fantastic | Stretchy smartest man alive
344-invisible-woman | Invisible Woman | 14 30 74 72 92 48 | 85 | fantastic | Force fields and invisibility
333-human-torch | Human Torch | 22 85 46 44 85 50 | 75 | fantastic | Flame on!
658-thing | The Thing | 92 32 54 94 20 78 | 80 | fantastic | It's clobberin' time
222-doctor-doom | Doctor Doom | 62 46 99 84 95 76 | 95 | fantastic,villains,mystic | Armored king, scientist and sorcerer
481-namor | Namor | 94 74 58 85 42 82 | 82 | fantastic | Short-tempered King of Atlantis
687-venom | Venom | 82 68 46 82 44 74 | 78 | spider,villains | Hungry alien symbiote
162-carnage | Carnage | 85 74 32 84 56 78 | 80 | spider,villains | Serial killer with a symbiote
299-green-goblin | Green Goblin | 66 52 88 56 56 64 | 68 | spider,villains | Glider, pumpkin bombs, maniac laugh
225-doctor-octopus | Doctor Octopus | 66 42 95 42 40 58 | 62 | spider,villains | Four robot arms and a huge ego
237-electro | Electro | 22 83 32 44 86 36 | 69 | spider,villains | Living lightning
572-sandman | Sandman | 85 36 28 89 62 48 | 72 | spider,villains | A man made of sand
412-lizard | Lizard | 74 56 76 70 18 56 | 63 | spider,villains | Scientist turned giant reptile
556-rhino | Rhino | 86 46 12 86 12 50 | 61 | spider,villains | Charges through buildings
479-mysterio | Mysterio | 16 24 83 22 54 34 | 42 | spider,villains | Special effects and lies
395-kraven-the-hunter | Kraven | 50 52 58 48 14 87 | 55 | spider,villains | World's greatest hunter
581-scorpion | Scorpion | 74 54 36 70 28 64 | 60 | spider,villains | Armored tail with a sting
701-vulture | Vulture | 38 58 80 36 28 44 | 44 | spider,villains | Old man, deadly wings
99-black-cat | Black Cat | 22 44 62 26 36 74 | 42 | spider,street | Cat burglar who brings bad luck
619-spider-gwen | Ghost-Spider | 68 76 74 56 44 74 | 71 | spider | Gwen Stacy, drummer and spider hero
595-silk | Silk | 64 82 60 54 46 68 | 68 | spider | Fastest of the spider heroes
623-spider-woman | Spider-Woman | 64 58 60 54 58 83 | 67 | spider,avengers | Spy with venom blasts
577-scarlet-spider | Scarlet Spider | 70 74 66 64 42 84 | 72 | spider | Spider-Man's clone
391-kingpin | Kingpin | 46 26 89 44 8 83 | 53 | street,villains | Crime boss made of muscle
141-bullseye | Bullseye | 22 34 48 36 38 89 | 48 | street,villains | Turns anything into a weapon
655-thanos | Thanos | 97 62 96 97 92 89 | 98 | cosmic,villains | The Mad Titan. One snap is enough
414-loki | Loki | 66 54 91 74 88 62 | 86 | asgard,villains,mystic | God of Mischief
321-hela | Hela | 90 64 78 92 95 83 | 94 | asgard,villains | Goddess of Death
498-odin | Odin | 94 66 93 94 99 84 | 98 | asgard | All-Father of Asgard
594-sif | Sif | 76 48 52 74 28 92 | 71 | asgard | Asgard's finest warrior
680-ultron | Ultron | 90 82 97 96 84 62 | 92 | villains | A.I. that wants us all gone
550-red-skull | Red Skull | 34 30 89 38 22 74 | 50 | villains | Captain America's oldest enemy
547-red-hulk | Red Hulk | 97 52 60 95 66 70 | 90 | villains,avengers | A general who became a Hulk
4-abomination | Abomination | 96 46 34 95 24 64 | 81 | villains | Uglier and just as strong as Hulk
653-taskmaster | Taskmaster | 26 36 70 32 24 99 | 59 | villains,street | Copies any fighting move he sees
232-dormammu | Dormammu | 88 70 84 97 99 38 | 99 | villains,mystic | Ruler of the Dark Dimension
463-modok | M.O.D.O.K. | 14 22 98 32 78 10 | 57 | villains | Giant floating head, bigger brain
347-iron-monger | Iron Monger | 85 42 85 80 60 36 | 65 | villains | Oversized rival to Iron Man
6-absorbing-man | Absorbing Man | 86 30 26 90 56 56 | 74 | villains | Becomes whatever he touches
430-mandarin | The Mandarin | 34 40 90 42 89 87 | 79 | villains,mystic | Ten rings, ten powers
256-fin-fang-foom | Fin Fang Foom | 94 52 66 93 70 40 | 85 | villains,cosmic | Space dragon in purple shorts
10-agent-bob | Bob, Agent of Hydra | 16 18 18 14 4 16 | 8 | villains | Deadpool's terrified sidekick
96-black-bolt | Black Bolt | 72 70 66 74 98 62 | 91 | inhumans | One whisper levels a city
441-medusa | Medusa | 54 34 64 42 46 60 | 52 | inhumans | Queen with super-strong hair
151-captain-britain | Captain Britain | 85 72 72 82 56 74 | 79 | avengers,mystic | Britain's magical champion
`

const files = 'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api/images/'

export const marvel: Universe = {
  id: 'marvel',
  name: 'Marvel',
  teams: {
    avengers: 'Avengers', xmen: 'X-Men', guardians: 'Guardians', fantastic: 'Fantastic Four', spider: 'Spider-Verse',
    street: 'Street heroes', asgard: 'Asgard', cosmic: 'Cosmic', mystic: 'Magic', inhumans: 'Inhumans', villains: 'Villains',
  },
  characters: parseRoster(roster),
  portrait: (id, size) => files + (size === 'small' ? 'sm/' : 'md/') + id + '.jpg',
  credit: 'Marvel characters and artwork belong to Marvel. This is an unofficial fan game. Portraits load from the public Superhero API data set.',
}
