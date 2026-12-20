import type { PromptPack } from '../schema'

// Mind Meld starter words. On a pair's first try the phone can show one of these, and both players
// say the first word it brings to mind. Keep them short, concrete and rich in associations, so
// two people have a fair chance of landing on the same word.

const general: PromptPack = {
  id: 'general', name: 'General', emoji: '🌎', prompts: [
    'Beach', 'Rain', 'Birthday', 'Coffee', 'School', 'Pizza', 'Moon', 'Dog', 'Cat', 'Ocean',
    'Hospital', 'Winter', 'Airport', 'Wedding', 'Money', 'Music', 'Fire', 'Garden', 'Library', 'Kitchen',
    'Chocolate', 'Monday', 'Sunrise', 'Camera', 'Doctor', 'Phone', 'Bicycle', 'Rainbow', 'Pillow', 'Snake',
    'Treasure', 'Castle', 'Robot', 'Volcano', 'Circus', 'Picnic', 'Ghost', 'Honey', 'Mirror', 'Party',
    'Breakfast', 'Gym', 'Clock', 'Island', 'Superhero',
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
    'First date', 'Hangover', 'Tequila', 'Crush', 'Ex', 'Kiss', 'Tinder', 'Honeymoon', 'Bachelorette', 'Inuman',
    'Pulutan', 'Red flag', 'Jowa', 'Lipstick', 'Motel', 'Walk of shame', 'Slow dance', 'Body shot', 'Situationship', 'Landi',
    'Massage', 'Bubble bath', 'Pickup line', 'Bed', 'Valentine’s',
  ],
}

export const starterPacks: PromptPack[] = [general, pinoy, pop, afterDark]
