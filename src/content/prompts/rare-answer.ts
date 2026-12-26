import type { Audience } from '../schema'

/**
 * Rare Answer prompts. Each is a category with many right answers, a few of which everybody thinks of
 * first. `obvious` lists those: they still count, but score less. Write "/" between spellings of the
 * same answer. Sexual prompts belong in After Dark, behind the 18+ switch.
 */
export interface RarePrompt { id: string; text: string; obvious: string[][] }

export interface RarePack {
  id: string
  name: string
  emoji: string
  audience?: Audience
  offByDefault?: boolean
  prompts: RarePrompt[]
}

/** `Prompt | obvious, answers, here`, one per line. */
function rows(text: string): RarePrompt[] {
  return text.trim().split('\n').map(line => {
    const [prompt = '', answers = ''] = line.split('|').map(part => part.trim())
    return { id: prompt, text: prompt, obvious: answers.split(',').map(a => a.trim().split('/').map(b => b.trim())) }
  })
}

export const rarePacks: RarePack[] = [
  { id: 'general', name: 'Everyday', emoji: '🌎', prompts: rows(`
    An animal with four legs | dog, cat, horse, cow, lion, tiger, elephant, pig, bear
    An animal that lives in the sea | fish, shark, whale, dolphin, octopus, crab, turtle, jellyfish, squid
    A fruit | apple, banana, orange, mango, strawberry, grape/grapes, watermelon, pineapple
    A vegetable | carrot, potato, broccoli, onion, tomato, lettuce, cabbage, corn
    A pizza topping | pepperoni, cheese, pineapple, mushroom/mushrooms, ham, bacon, sausage, olives/olive
    Something in a bathroom | toilet, shower, sink, soap, toothbrush, towel, mirror, shampoo, toilet paper
    Something in your fridge | milk, eggs/egg, water, cheese, butter, beer, juice, ketchup
    A job that needs a uniform | police/police officer/cop, nurse, doctor, firefighter/fireman, soldier, pilot, chef, security guard
    A sport with a ball | basketball, football, soccer, volleyball, tennis, baseball, golf
    A sport without a ball | swimming, boxing, running, gymnastics, badminton, wrestling, hockey, cycling
    A musical instrument | guitar, piano, drums/drum, violin, flute, trumpet, saxophone, bass
    A country in Europe | france, italy, germany, spain, england/uk/united kingdom, greece, portugal
    A country in Africa | egypt, south africa, nigeria, kenya, morocco, ethiopia
    A country that ends with a consonant | japan, iran, spain, pakistan, brazil, egypt, vietnam, philippines
    A capital city | paris, london, tokyo, washington/washington dc, rome, manila, madrid, berlin
    An ice cream flavor | chocolate, vanilla, strawberry, mango, cookies and cream, mint chocolate chip/mint, rocky road
    A car brand | toyota, honda, ford, bmw, ferrari, tesla, mercedes, audi, nissan
    Something you plug in | phone, charger, tv/television, laptop, fan, lamp, toaster, hair dryer, fridge/refrigerator
    A shade of blue | navy/navy blue, sky blue, baby blue, royal blue, light blue, dark blue, turquoise
    Something with wings | bird, plane/airplane, butterfly, bat, angel, bee, dragon, fly
    Something you buy once a year | christmas tree, birthday cake, calendar, insurance, christmas gift/christmas gifts, planner
    Something you find at the beach | sand, shell/shells, crab, water, waves, umbrella, towel
    A word that rhymes with “light” | night, fight, right, bright, sight, might, kite, bite, tight
    An app on your phone | facebook, instagram, tiktok, youtube, messenger, whatsapp, spotify, netflix
    Something people collect | stamps/stamp, coins/coin, cards/card, shoes, toys, dolls, money, pokemon cards
    A breakfast food | eggs/egg, bacon, pancakes/pancake, cereal, toast, bread, rice, oatmeal
    Something that melts | ice, ice cream, chocolate, butter, cheese, candle/wax, snow
    A bird | eagle, chicken, parrot, owl, duck, pigeon, penguin, crow, dove
    Something you do in bed that isn’t sex or sleep | read/reading, watch tv, eat/eating, scroll/use phone/phone, cry/crying, watch movies/watch netflix
    A type of cheese | cheddar, mozzarella, parmesan, cream cheese, brie, swiss, blue cheese, feta`) },
  { id: 'dark', name: 'Dark', emoji: '💀', prompts: rows(`
    A famous killer | ted bundy, jeffrey dahmer/dahmer, jack the ripper, charles manson, zodiac/zodiac killer, john wayne gacy
    A murder weapon | knife, gun, axe, poison, rope, bat/baseball bat, hammer, sword
    A crime | murder, theft/stealing/robbery, arson, kidnapping, fraud, assault, tax evasion, drug dealing
    A way to die in a horror movie | stabbed/getting stabbed, chainsaw, drowned/drowning, hanged/hanging, eaten, beheaded/decapitated
    A deadly disease | cancer, covid/covid-19, aids/hiv, ebola, malaria, rabies, tuberculosis/tb, black plague/the plague/plague
    Something you’d find at a crime scene | blood, body/dead body, knife, gun, police tape/yellow tape, fingerprints/fingerprint, police/cops
    An illegal drug | cocaine, meth, heroin, weed/marijuana/cannabis, ecstasy/mdma/molly, lsd/acid, shrooms/magic mushrooms
    A dead celebrity | michael jackson, whitney houston, marilyn monroe, elvis/elvis presley, robin williams, kobe bryant/kobe, princess diana/diana, paul walker
    A villain who was kind of right | thanos, magneto, joker, killmonger, pain, light yagami/light
    A cult or secret society | illuminati, freemasons/masons, scientology, manson family, jonestown/peoples temple, heavens gate
    A bad place to fart | elevator, church, car, funeral, plane/airplane, classroom, meeting, date
    A place to hide a body | river, basement, forest/woods, freezer, backyard, ocean/sea, lake, trunk
    A swear word | fuck, shit, bitch, asshole, damn, bastard, dick, cunt
    An animal that could kill you | lion, tiger, shark, bear, snake, crocodile, wolf, hippo
    A dictator | hitler/adolf hitler, stalin, mussolini, kim jong un, mao/mao zedong, putin, saddam hussein
    A natural disaster | earthquake, typhoon/hurricane, tsunami, flood, tornado, volcano/volcanic eruption, landslide
    A reason to get fired | stealing, being late/late, sleeping, fighting, drunk/being drunk, laziness/being lazy
    A reason to get divorced | cheating, money, abuse, fighting, falling out of love, boredom
    A torture method | waterboarding, pulling nails/pulling fingernails, electric shock/electrocution, tickling, whipping, iron maiden
    A horror movie | the conjuring, annabelle, scream, it, saw, insidious, the exorcist, the ring
    Something in a coffin | body/dead body/corpse, pillow, flowers, bones, clothes, vampire, jewelry
    A famous ghost, monster or creature | dracula, frankenstein, zombie, vampire, werewolf, bigfoot, casper, godzilla
    A bad thing to say at a funeral | congratulations, happy birthday, he deserved it, finally, whos next, is there food
    A lie everyone has told | im fine, im on my way/on my way, i love you, i read the terms, im sick, im five minutes away
    Something you’d eat only if you were starving | insects/bugs, human/people, dog, rat, dirt, grass, cat
    A war | world war 2/ww2/world war ii, world war 1/ww1/world war i, vietnam war/vietnam, civil war, korean war, cold war
    Something you shouldn’t Google at work | porn, how to hide a body, how to make a bomb, new job, sex, boobs
    A last meal | steak, pizza, fried chicken, burger/cheeseburger, sushi, ice cream, lobster
    Something that smells terrible | poop/shit, garbage/trash, fart, feet, rotten eggs/rotten egg, durian, sewage/sewer, armpit
    Something you’d steal if nobody was looking | money, food, car, phone, jewelry, clothes, candy`) },
  { id: 'pop', name: 'Pop Culture', emoji: '🎬', prompts: rows(`
    A Marvel hero | iron man, spider-man, captain america, thor, hulk, black widow, black panther, wolverine
    An anime character | naruto, goku, luffy, sasuke, zoro, pikachu, levi, gojo
    A Pokémon | pikachu, charizard, bulbasaur, squirtle, charmander, eevee, snorlax, mewtwo
    A Disney movie | frozen, the lion king/lion king, moana, aladdin, cinderella, mulan, the little mermaid/little mermaid, snow white
    A Disney villain | maleficent, ursula, scar, jafar, cruella/cruella de vil, captain hook, evil queen, hades
    A superhero who isn’t from Marvel | batman, superman, wonder woman, flash/the flash, aquaman, green lantern, robin, mr incredible
    A Taylor Swift song | love story, shake it off, blank space, cruel summer, anti-hero, you belong with me, all too well, fearless
    A boy band | bts, one direction/1d, backstreet boys, nsync, westlife, exo, the beatles/beatles, seventeen
    A girl group | blackpink, spice girls, twice, little mix, destinys child, pussycat dolls, new jeans/newjeans, tlc
    A rapper | eminem, drake, kanye/kanye west, jay-z, snoop dogg, 50 cent, tupac/2pac, kendrick lamar/kendrick
    A video game | minecraft, mario/super mario, call of duty, fortnite, gta/grand theft auto, mobile legends, roblox, tetris
    A movie with a sequel | shrek, toy story, avengers, avatar, frozen, fast and furious, harry potter, john wick
    A movie that makes people cry | titanic, the notebook, up, coco, inside out, hachi/hachiko, marley and me, the lion king
    A Leonardo DiCaprio movie | titanic, inception, the wolf of wall street/wolf of wall street, the revenant, the great gatsby, shutter island, romeo and juliet
    A cartoon | spongebob/spongebob squarepants, tom and jerry, dora/dora the explorer, scooby-doo, ben 10, looney tunes, adventure time
    A cartoon character with no pants | donald duck, winnie the pooh/pooh, porky pig, daisy duck, tom, jerry, daffy duck
    A Harry Potter character | harry potter/harry, hermione/hermione granger, ron/ron weasley, voldemort, dumbledore, snape, draco/draco malfoy, hagrid
    A TV show everyone tells you to watch | breaking bad, game of thrones, stranger things, the office, friends, squid game, money heist
    A Netflix show | stranger things, squid game, wednesday, money heist, bridgerton, you, black mirror
    A celebrity known by one name | beyonce, rihanna, madonna, adele, cher, drake, zendaya, eminem
    A celebrity with a scandal | will smith, chris brown, kanye west/kanye, johnny depp, diddy/p diddy, justin bieber, britney spears
    A meme | doge, distracted boyfriend, pepe/pepe the frog, rickroll, grumpy cat, this is fine, woman yelling at cat
    A song everyone knows the chorus to | bohemian rhapsody, let it go, baby, dancing queen, im a believer, my heart will go on, despacito
    A karaoke song | my way, bohemian rhapsody, dancing queen, i want it that way, dont stop believin, i will survive, total eclipse of the heart
    A K-drama | crash landing on you, goblin, squid game, itaewon class, boys over flowers, descendants of the sun, true beauty
    A Batman villain | joker/the joker, bane, penguin/the penguin, riddler/the riddler, harley quinn, catwoman, two-face, scarecrow
    A famous duo | batman and robin, tom and jerry, bonnie and clyde, romeo and juliet, mario and luigi, sherlock and watson
    A famous fictional dog | scooby-doo/scooby, snoopy, pluto, goofy, lassie, courage, clifford, hachiko
    An athlete | michael jordan/jordan, lebron james/lebron, kobe bryant/kobe, messi/lionel messi, ronaldo/cristiano ronaldo, manny pacquiao/pacquiao, serena williams, usain bolt
    A YouTuber | mrbeast, pewdiepie, logan paul, ksi, markiplier, dude perfect, ishowspeed/speed`) },
  { id: 'after-dark', name: 'After Dark', emoji: '🌙', audience: 'adult', prompts: rows(`
    A sex position | missionary, doggy/doggy style, cowgirl, reverse cowgirl, 69, spooning
    Another word for penis | dick, cock, willy, wiener, schlong, pecker, member, johnson
    Another word for boobs | tits, breasts, melons, jugs, boobies, rack, titties, knockers
    A kink | feet/foot fetish, bondage/bdsm, spanking, choking, role-play/roleplay, handcuffs, voyeurism, daddy
    A place people have sex that isn’t a bed | car, shower, couch/sofa, beach, kitchen, floor, elevator, pool
    A sex toy | dildo, vibrator, butt plug, handcuffs, whip, cock ring, anal beads
    Something you’d hear through a motel wall | moaning, screaming, bed squeaking/bed, spanking, oh god, crying
    A bad thing to say during sex | is it in, wrong name/the wrong name, are you done, i love you, mom, im bored
    A reason to swipe left | fish/holding a fish, no bio, ugly, group photo/group photos, smoker, shirtless/shirtless selfie, married
    A red flag on a first date | talks about ex/talking about their ex, rude to waiter/rude to the waiter, late/being late, no job, on their phone, married
    A turn-off | bad breath, body odor/smells bad/bo, dirty nails, smoking, rude, bad teeth, small penis
    A turn-on | nice smell/smells good, muscles, kissing, voice/deep voice, eye contact, abs, nice butt/ass, confidence
    A body part you like being kissed on | neck, lips, ear/ears, cheek, forehead, chest, thigh/thighs
    An STD | hiv/aids, herpes, gonorrhea, chlamydia, syphilis, hpv, crabs
    A type of underwear | thong, boxers, briefs, g-string, boxer briefs, panties, lace/lingerie, granny panties
    A stripper name | candy, destiny, cinnamon, crystal, diamond, bambi, angel, cherry
    Something you’d use as lube | spit/saliva, oil/coconut oil, lotion, vaseline, butter, baby oil, soap
    A porn category | milf, lesbian, amateur, anal, threesome, stepmom/step mom, hentai, massage
    A cocktail | margarita, mojito, martini, cosmopolitan/cosmo, long island/long island iced tea, sex on the beach, pina colada
    Something that ruins the mood | farting/fart, phone ringing/phone, kids, parents, bad breath, crying, burp/burping
    A celebrity hall pass | brad pitt, ryan reynolds, chris hemsworth, margot robbie, scarlett johansson, zendaya, angelina jolie, henry cavill
    A food people use in bed | whipped cream, chocolate/chocolate syrup, strawberry/strawberries, ice/ice cubes, honey, banana, ice cream
    An excuse for not having sex | headache, tired/im tired, period, not in the mood, busy, early morning/work tomorrow
    A dating app | tinder, bumble, hinge, grindr, okcupid, facebook dating
    A fictional character people find weirdly hot | jessica rabbit, shego, batman, gojo, robin hood, nala, tarzan, catwoman
    Something people do the morning after | leave/sneak out, shower, breakfast/eat breakfast, regret, coffee, cuddle, plan b
    A costume for role-play | nurse, maid, police/cop, teacher, firefighter/fireman, doctor, secretary, bunny
    Something in a motel room | bed, condom/condoms, tv/television, towel/towels, mirror, soap, bible, stains
    Something people lie about in bed | orgasm/orgasms/finishing, size, body count, protection/condoms, loving it/enjoying it, age
    A song to have sex to | careless whisper, earned it, pony, lets get it on, sexual healing, pillowtalk, or nah`) },
]
