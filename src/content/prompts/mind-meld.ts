import type { PromptPack } from '../schema'

// Mind Meld starter words. On a pair's first try the phone can show one of these, and both players
// say the first word it brings to mind. Keep them short, concrete and rich in associations, so
// two people have a fair chance of landing on the same word. Loaded words (Funeral, Debt) start better chains
// than neutral ones (Library). Sexual words belong in After Dark.

const general: PromptPack = {
  id: 'general', name: 'General', emoji: '🌎', prompts: [
    'Funeral', 'Beach', 'Jail', 'Wedding', 'Divorce', 'Murder', 'Coffee', 'Money', 'Toilet', 'Hospital', 'Monday',
    'Vomit', 'Snake', 'Cockroach', 'Coffin', 'Cult', 'Ghost', 'Revenge', 'Scam', 'Birthday', 'Airport', 'Fire',
    'Knife', 'Mafia', 'Heartbreak', 'Gym', 'Therapy', 'Payday', 'Lawyer', 'Devil', 'Fart', 'Secret', 'Volcano',
    'Alibi', 'Robbery', 'Poison', 'Vampire', 'Boss', 'Traffic', 'Diarrhea', 'Karma', 'Tattoo', 'Casino', 'Clown',
    'Mother-in-law', 'Kidney', 'Witness', 'Chocolate', 'Dog', 'Moon',
    'Debt', 'Gossip', 'Mugging', 'Curse', 'Beer', 'Politician', 'Grandma', 'Affair', 'Evil twin', 'Inheritance', 'Karaoke',
    'Roommate', 'Hostage', 'Butcher', 'Graveyard', 'Shark', 'Lottery', 'Rat', 'Taxi', 'Blood', 'Church', 'Spider', 'Lie',
    'Knockout', 'Refund', 'Garbage', 'Nightmare', 'Bribe', 'Explosion', 'Slap',
  ],
}

const pop: PromptPack = {
  id: 'pop', name: 'Pop culture', emoji: '🎬', prompts: [
    'Netflix', 'TikTok', 'K-drama', 'Spider-Man', 'Taylor Swift', 'Barbie', 'Harry Potter', 'Pokémon', 'Minecraft', 'Disney',
    'Star Wars', 'Marvel', 'Anime', 'Selfie', 'Meme', 'Concert', 'Influencer', 'Zombie', 'Dinosaur', 'Princess',
    'Batman', 'BTS', 'Olympics', 'World Cup', 'Grammy', 'Emoji', 'Podcast', 'Mario', 'Hashtag', 'Vlog',
    'Shrek', 'Frozen', 'Titanic', 'Avengers', 'Wi-Fi',
  ],
}

const afterDark: PromptPack = {
  id: 'after-dark', name: 'After Dark', emoji: '🍹', audience: 'adult', prompts: [
    'First date', 'Hangover', 'Tequila', 'Ex', 'Kiss', 'Tinder', 'Honeymoon', 'Beer goggles', 'Red flag', 'Motel',
    'Walk of shame', 'Body shot', 'Situationship', 'Flirt', 'Massage', 'Pickup line', 'Bed', 'Condom', 'Handcuffs',
    'Threesome', 'Nudes', 'Orgasm', 'Moan', 'Stripper', 'Lube', 'Hickey', 'Banana', 'Viagra', 'Kink', 'Shower',
    'Underwear', 'Quickie', 'Cheating', 'Porn', 'Back seat', 'Lap dance',
  ],
}

export const starterPacks: PromptPack[] = [general, pop, afterDark]
