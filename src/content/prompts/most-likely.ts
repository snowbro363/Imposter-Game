import type { PromptPack } from '../schema'

// Turo-Turo (Most Likely To) prompts. Each one finishes the sentence "Who's most likely to…", so it
// starts with a lowercase verb and has no closing punctuation: "cry at a teleserye finale" reads as
// "Who's most likely to… cry at a teleserye finale?" and, on the awards screen, as
// "Most likely to: cry at a teleserye finale".
//
// Keep them playful, never mean. Nothing about looks, weight, health, sexuality or other personal
// traits: every prompt should be something a player would laugh about being picked for.

const barkada: PromptPack = {
  id: 'barkada', name: 'Barkada', emoji: '🤙', prompts: [
    'cry at a teleserye finale', 'forget the pasalubong', 'be late to their own birthday party',
    'reply “on the way” while still in the shower', 'fall asleep first at a sleepover', 'start a group chat and then mute it',
    'leave the group chat on “seen” for a week', 'bring a speaker to the beach', 'miss the high note at videoke and keep going',
    'get the highest videoke score', 'cancel plans at the last minute', 'plan the whole barkada trip',
    'lose their phone during the trip', 'forget to pay back a ₱20 loan', 'order for the whole table without asking',
    'take 100 photos to post just one', 'eat the last piece without asking', 'say “I’m full” and then order dessert',
    'get lost even with Waze on', 'start a business with the barkada', 'become famous on TikTok',
    'win the lottery and still ride the jeep', 'show up to a party with no gift', 'forget someone’s name right after meeting them',
    'adopt five cats', 'talk to their dog more than to people', 'cry while watching a proposal video',
    'binge a whole K-drama in one weekend', 'spoil the ending of a movie', 'reply to a group chat message from three days ago',
    'guard the lechon skin at a party', 'fall asleep in the cinema', 'still remember their Friendster password',
    'send a voice message instead of typing', 'accidentally like a three-year-old post', 'sleep through three alarms',
    'laugh at their own joke before finishing it', 'go viral for the wrong reason', 'survive a zombie apocalypse',
    'be the first to leave the party', 'be the last one standing at the party', 'bring snacks for everyone',
    'keep a secret for ten years', 'accidentally spill a surprise party plan', 'be the barkada’s photographer',
    'always have a powerbank to share', 'sing a duet with a stranger at videoke', 'make big plans and never book anything',
    'handle the barkada’s ambagan', 'forget to collect the ambagan', 'write an essay as a birthday greeting',
    'bring an umbrella on a sunny day', 'get the barkada shushed in a café', 'own the most pairs of tsinelas',
    'do a dance challenge in public', 'still be texting at 3 in the morning', 'be the one everyone calls in an emergency',
    'fall in love on a trip', 'forget their own anniversary', 'start a vlog and post only once',
    'change their profile picture every week', 'make everyone wait “five more minutes”', 'bring a jacket to the mall for the aircon',
    'win a game show', 'give the best love advice', 'join a fun run just for the freebies',
    'turn a quick coffee into a five-hour chika', 'know the plot of every series without watching it', 'find the best food spot in any city',
    'mispronounce a menu item with full confidence', 'lose at every board game and ask for a rematch', 'become the ninong or ninang of the whole barkada',
    'plan a surprise and tell the celebrant', 'forget their wallet and offer to pay next time',
  ],
}

const family: PromptPack = {
  id: 'family', name: 'Family-safe', emoji: '🏡', prompts: [
    'bring the most food to a family reunion', 'ask “kailan ka mag-aasawa?” at a reunion', 'fall asleep watching the news',
    'volunteer to wash the dishes', 'hide the remote control', 'know every neighbor’s name',
    'lead the longest prayer before meals', 'win the Christmas raffle', 'dance at every family party',
    'teach the kids an old dance craze', 'forward chain messages to the family group chat', 'send a good-morning picture every day',
    'take a selfie with the cake before cutting it', 'organize the Christmas exchange gift', 'give socks as a Christmas gift',
    're-gift a present', 'keep plastic bags inside another plastic bag', 'reuse ice cream tubs for leftovers',
    'save the gift wrapper to use again', 'win a bargain at the palengke', 'grow a garden full of plants',
    'give every plant a name', 'fix anything with packing tape', 'read the instructions before building something',
    'build furniture without reading the instructions', 'get lost in the mall', 'finish a 1,000-piece puzzle',
    'win at Scrabble', 'make up their own Monopoly rules', 'open a carinderia',
    'know the lyrics to every old love song', 'sing at a wedding reception', 'cry at a wedding',
    'tell the same story at every reunion', 'remember everyone’s birthday', 'bake for the whole neighborhood',
    'adopt a stray pet', 'wake up before the rooster', 'sleep in until lunch',
    'ask for one more round of games', 'become a TikTok-famous lolo or lola', 'travel the world after retiring',
    'collect a ref magnet from every trip', 'bring a jacket “just in case”', 'start a family band',
    'know how to fix the Wi-Fi', 'ask the kids to fix the Wi-Fi', 'turn off a light someone is still using',
    'say “ang mahal!” at every price tag', 'eat merienda five times a day', 'give the biggest aguinaldo',
    'hide money in a book and forget about it', 'answer a call on speaker in public', 'type every message in ALL CAPS',
    'use way too many emojis', 'keep the house spotless', 'organize the family photo album',
    'take forever to say goodbye at the door', 'say “let’s go” and leave an hour later', 'win the parlor games at a reunion',
    'have a snack hidden in every bag', 'cook enough food for an army', 'know where everything in the house is',
    'save the bread bag twist ties', 'turn every road trip into a food trip', 'fall asleep in the car before leaving the driveway',
  ],
}

const work: PromptPack = {
  id: 'work', name: 'Work & Org', emoji: '💼', prompts: [
    'reply-all by accident', 'send a meeting invite at 11 p.m. on a Friday', 'say “let’s take this offline”',
    'bring baon every day', 'finish the project the night before the deadline', 'finish the project a week early',
    'become the boss someday', 'start their own company', 'forget they are not on mute',
    'schedule a meeting that could have been an email', 'keep the office plants alive', 'organize the team building',
    'be the life of the office party', 'bring the best potluck dish', 'have 47 browser tabs open',
    'have 1,000 unread emails', 'reach inbox zero', 'color-code their whole calendar',
    'run for org president', 'volunteer for every committee', 'finish the org pubmats way past midnight',
    'chase everyone for org dues', 'give a speech without notes', 'ask a question at the end of a long meeting',
    'say “quick question” and talk for 20 minutes', 'know all the office chismis', 'befriend everyone in the building',
    'bring a laptop on vacation', 'answer work chats on a holiday', 'quit to travel the world',
    'go viral on LinkedIn', 'use the most corporate buzzwords', 'print something that could have been a PDF',
    'jam the printer', 'fix the printer', 'volunteer to take the minutes',
    'nod off in a seminar', 'win employee of the month', 'make everyone laugh during a serious meeting',
    'forget their ID at home', 'order milk tea for the whole team', 'make a spreadsheet for everything',
    'decorate their desk for every holiday', 'be first in line for free food', 'log off at exactly 5:00',
    'be the last one to log off', 'keep a drawer full of snacks', 'start the office Secret Santa',
    'lead the org cheer', 'make the most creative org video', 'go to every org event just for the food',
    'stay in the org group chat years after graduating', 'send a “per my last email” email', 'bring a whole presentation to a casual lunch',
    'rename every file “final_final_v3”', 'host the office videoke night',
  ],
}

const pinoy: PromptPack = {
  id: 'pinoy', name: 'Pinoy life', emoji: '🍚', prompts: [
    'shout for Mama before looking for something themselves', 'eat with their hands at a fancy restaurant', 'buy pasalubong for the whole office',
    'bring a whole lechon to a party', 'know the best ihaw-ihaw spot in town', 'smile through EDSA traffic',
    'pay the jeepney fare for the whole barkada', 'shout “para!” one block too late', 'miss their stop after dozing on the bus',
    'haggle at Divisoria like a pro', 'join a barangay basketball league', 'start playing Christmas songs in September',
    'put up the Christmas tree in September', 'buy a new outfit for Noche Buena', 'eat balut on a dare',
    'order extra rice every meal', 'bring rice to a pasta party', 'insist that spaghetti should be sweet',
    'dip their fries in a sundae', 'always have crackers in their bag', 'carry a giant tumbler everywhere',
    'play basketball in tsinelas', 'win the sack race at the fiesta', 'climb the palo sebo',
    'sing a power ballad at videoke', 'pick the saddest song at videoke', 'hog the videoke mic',
    'know every Eraserheads song', 'cry over an OPM hugot song', 'become a reality show housemate',
    'join a noontime show contest', 'become every sari-sari store’s suki', 'buy load ten pesos at a time',
    'have a pamahiin for everything', 'go back home because they forgot something', 'refuse to sweep the floor at night',
    'fill their plate first at a kiddie party', 'take home all the party giveaways', 'ask for balot at every handaan',
    'hear the barangay chismis first', 'become a famous artista', 'become a talk show host',
    'run for mayor', 'go home to the province every holiday', 'survive a brownout without complaining',
    'use a pamaypay in an air-conditioned room', 'wear a jacket in Baguio in summer', 'order the ube flavor of everything',
    'bring a rice cooker abroad', 'pack a whole balikbayan box', 'start their Christmas ipon in January',
    'find the cheapest seat sale', 'go to Simbang Gabi just for the bibingka', 'complete all nine Simbang Gabi masses',
    'know every shortcut in their city', 'hang the laundry the minute the sun comes out', 'save the laundry when it starts to rain',
    'aim the electric fan only at themselves', 'put patis on everything', 'buy taho every morning',
    'say “charot” right after something serious', 'watch every MMFF movie', 'point with their lips',
    'answer “diyan lang” when asked where they’re going', 'say “malapit lang” about a two-hour drive', 'go to the mall just for the aircon',
    'line up for hours for a new food stall', 'bring a pot of food to a new neighbor', 'turn a Sunday lunch into a whole-day handaan',
    'keep the plastic on the new sofa', 'use the good plates only when there are guests',
  ],
}

const afterDark: PromptPack = {
  id: 'after-dark', name: 'After Dark', emoji: '🌙', audience: 'adult', prompts: [
    'slide into a crush’s DMs after midnight', 'text an ex after two drinks', 'fall in love at a bar',
    'order a round of shots for strangers', 'be the last one awake at the inuman', 'become the tanggero at every inuman',
    'forget how they got home', 'wake up with a receipt they don’t remember', 'go on three dates in one weekend',
    'have a secret dating app account', 'swipe right on everyone', 'get set up on a blind date by their tita',
    'fall for the bartender', 'make the first move', 'call a date at Jollibee romantic',
    'flirt with the waiter for free dessert', 'marry someone they met on a trip', 'stay friends with all their exes',
    'get back with an ex', 'get caught kissing at a party', 'write a love poem after two drinks',
    'confess their feelings at an inuman', 'cry about an ex at the inuman', 'dance on a table',
    'lose their shoes at a party', 'invent a new cocktail', 'call “one last shot” three times',
    'say “I’m not drunk” with full confidence', 'stay at the club until closing time', 'blame a hickey on mosquitoes',
    'sneak out to see a crush', 'have a secret relationship', 'elope after a month of dating',
    'send a flirty text to the family group chat by accident', 'kiss on the first date', 'have a celebrity hall pass list ready',
    'fall asleep on a date', 'bring a date to a family reunion way too early', 'have a playlist just for making out',
    'come back from a beach trip with a new jowa', 'play matchmaker for the whole barkada', 'end up at a 24-hour silogan after a party',
    'rate their dates in a spreadsheet', 'say “it’s complicated” about their love life', 'leave a party with someone they just met',
    'meet their future spouse on a dating app', 'start a long-distance relationship after one night of chatting', 'host the wildest despedida',
  ],
}

/** Every Turo-Turo pack, in setup order. The 18+ pack is last. */
export const mostLikelyPacks: PromptPack[] = [barkada, family, work, pinoy, afterDark]
