import type { PromptPack } from '../schema'

// Mind Meld starter words. On a pair's first try the phone can show one of these, and both players
// say the first word it brings to mind. Keep them short, concrete and rich in associations, so
// two people have a fair chance of landing on the same word. Loaded words (Funeral, Utang) start better chains
// than neutral ones (Library). Sexual words belong in After Dark.

const general: PromptPack = {
  id: 'general', name: 'General', emoji: '🌎', prompts: [
    'Funeral', 'Beach', 'Jail', 'Wedding', 'Divorce', 'Murder', 'Coffee', 'Money', 'Toilet', 'Hospital', 'Monday',
    'Vomit', 'Snake', 'Cockroach', 'Coffin', 'Cult', 'Ghost', 'Revenge', 'Scam', 'Birthday', 'Airport', 'Fire',
    'Knife', 'Mafia', 'Heartbreak', 'Gym', 'Therapy', 'Payday', 'Lawyer', 'Devil', 'Fart', 'Secret', 'Volcano',
    'Alibi', 'Robbery', 'Poison', 'Vampire', 'Boss', 'Traffic', 'Diarrhea', 'Karma', 'Tattoo', 'Casino', 'Clown',
    'Mother-in-law', 'Kidney', 'Witness', 'Chocolate', 'Dog', 'Moon',
  ],
}

const pinoy: PromptPack = {
  id: 'pinoy', name: 'Pinoy', emoji: '🥭', prompts: [
    // Pagkain
    'Adobo', 'Sinigang', 'Lechon', 'Halo-halo', 'Balut', 'Pandesal', 'Sisig', 'Kare-kare', 'Taho', 'Turon',
    'Lumpia', 'Bibingka', 'Silog', 'Chickenjoy', 'Mangga', 'Kwek-kwek', 'Ensaymada', 'Isaw',
    // Lugar
    'Boracay', 'Baguio', 'Divisoria', 'EDSA', 'Intramuros', 'Palawan', 'Tagaytay', 'Cebu', 'Siargao', 'Sari-sari store',
    'Jeepney', 'Videoke', 'Fiesta', 'Simbang Gabi', 'Barangay', 'Tricycle',
    // Teleserye vibes
    'Sampalan', 'Kontrabida', 'Amnesia', 'Long-lost twin', 'Mana', 'Kabit', 'Hacienda', 'Love team',
    // Kanto
    'Utang', 'Chismis', 'Lamay', 'Holdap', 'Aswang', 'Tsinelas', 'Tanod', 'Budots', 'Sabong', 'Red Horse', 'Kulam', 'Politiko',
    'Tita', 'Lola', 'Balikbayan box', 'Pasalubong',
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
    'First date', 'Hangover', 'Tequila', 'Ex', 'Kiss', 'Tinder', 'Honeymoon', 'Inuman', 'Red flag', 'Motel',
    'Walk of shame', 'Body shot', 'Situationship', 'Landi', 'Massage', 'Pickup line', 'Bed', 'Condom', 'Handcuffs',
    'Threesome', 'Nudes', 'Orgasm', 'Moan', 'Stripper', 'Lube', 'Hickey', 'Banana', 'Viagra', 'Kink', 'Shower',
    'Underwear', 'Quickie', 'Cheating', 'Porn', 'Back seat', 'Lap dance',
  ],
}

export const starterPacks: PromptPack[] = [general, pinoy, pop, afterDark]
