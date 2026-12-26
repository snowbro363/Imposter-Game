import type { Audience } from '../schema'

/**
 * Higher or Lower decks: things with a real number attached. Figures are rounded and were checked in
 * December 2026 against the source named on each deck. Update the numbers here when they move.
 */
export interface NumberDeck {
  id: string
  name: string
  emoji: string
  audience?: Audience
  /** Left out of a new setup until someone picks it. */
  offByDefault?: boolean
  /** Asked above every card. */
  ask: string
  /** Button labels for a bigger and a smaller number. */
  more: string
  less: string
  unit: 'people' | 'usd' | 'year' | 'metres' | 'cm' | 'kcal' | 'rating'
  /** Two items closer than this are never compared: a ratio, or a plain difference for years and ratings. */
  gap: number
  source: string
  items: NumberItem[]
}

export interface NumberItem { id: string; name: string; value: number; emoji?: string }

/** `Name | value | emoji`, one per line. */
function rows(text: string): NumberItem[] {
  return text.trim().split('\n').map(line => {
    const [name = '', value = '', emoji] = line.split('|').map(part => part.trim())
    return { id: name, name, value: Number(value), ...(emoji && { emoji }) }
  })
}

const deaths: NumberDeck = {
  id: 'deaths', name: 'Body Count', emoji: '💀', ask: 'Which kills more people a year?', more: 'More', less: 'Fewer',
  unit: 'people', gap: 1.2, source: 'WHO fact sheets, Our World in Data and other yearly estimates worldwide. Some are rough.',
  items: rows(`
    Heart disease | 9500000 | 🫀
    Cancer | 10000000 | 🎗️
    Smoking | 7000000 | 🚬
    Strokes | 6800000 | 🧠
    Air pollution | 6700000 | 🏭
    Alcohol | 2600000 | 🍺
    Diabetes | 2400000 | 🍩
    Dementia | 2100000 | 👵
    Eating contaminated food | 1520000 | 🌭
    Road crashes | 1160000 | 🚗
    Tuberculosis | 1130000 | 🫁
    Falling over | 842000 | 🍌
    Mosquitoes | 760000 | 🦟
    HIV | 570000 | 🎀
    Murder | 480000 | 🔪
    The flu | 470000 | 🤧
    Drowning | 300000 | 🏊
    Fire and burns | 163000 | 🔥
    Snakes | 100000 | 🐍
    Measles | 72000 | 🤒
    Freshwater snails | 14000 | 🐌
    Kissing bugs | 10000 | 🪲
    Terrorism | 7500 | 💣
    Scorpions | 2600 | 🦂
    Crocodiles | 1000 | 🐊
    Hippos | 500 | 🦛
    Plane crashes | 300 | ✈️
    Jellyfish | 40 | 🌊
    Taking a selfie | 28 | 🤳
    Sharks | 6 | 🦈`),
}

const sizes: NumberDeck = {
  id: 'sizes', name: 'Size Matters', emoji: '🍆', audience: 'adult', ask: 'Animal penises vs. everyday objects. Which is longer?',
  more: 'Longer', less: 'Shorter', unit: 'cm', gap: 1.15,
  source: 'Animal figures from Wikipedia’s cited averages. Objects are standard sizes.',
  items: rows(`
    Blue whale’s penis | 270 | 🐋
    Sperm whale’s penis | 160 | 🐳
    Elephant’s penis | 100 | 🐘
    Bull’s penis | 90 | 🐂
    Camel’s penis | 60 | 🐫
    Horse’s penis | 50 | 🐎
    Boar’s penis | 46 | 🐗
    Lake duck’s penis | 42 | 🦆
    Average human penis | 13.1 | 🧍
    What women picked as ideal | 16 | 💅
    Pronghorn’s penis | 13 | 🦌
    Echidna’s penis | 7 | 🦔
    Mink’s penis | 5.6 | 🦦
    Gorilla’s penis | 4.5 | 🦍
    Baseball bat | 86 | ⚾
    Baguette | 65 | 🥖
    Bowling pin | 38 | 🎳
    Oscar statuette | 34 | 🏆
    Footlong sandwich | 30.5 | 🥪
    Barbie doll | 29 | 👱
    Brand-new pencil | 19 | ✏️
    Dollar bill | 15.6 | 💵
    Soda can | 12.2 | 🥤
    Credit card | 8.6 | 💳
    AA battery | 5 | 🔋
    Paper clip | 3.2 | 📎`),
}

const films: NumberDeck = {
  id: 'box-office', name: 'Box Office', emoji: '🎬', ask: 'Which made more money in cinemas?', more: 'More', less: 'Less',
  unit: 'usd', gap: 1.08, source: 'Worldwide box office, not adjusted for inflation (Wikipedia, December 2026).',
  items: rows(`
    Avengers: Endgame | 2943000000
    Avatar | 2924000000
    Spider-Man: Brand New Day | 2541000000
    Avatar: The Way of Water | 2334000000
    Titanic | 2264000000
    Star Wars: The Force Awakens | 2068000000
    Spider-Man: No Way Home | 1923000000
    Zootopia 2 | 1870000000
    The Odyssey | 1813000000
    Inside Out 2 | 1699000000
    Jurassic World | 1672000000
    The Lion King (2019) | 1657000000
    The Avengers | 1519000000
    Furious 7 | 1515000000
    Top Gun: Maverick | 1503000000
    Frozen 2 | 1450000000
    Barbie | 1447000000
    The Super Mario Bros. Movie | 1361000000
    Black Panther | 1347000000
    Incredibles 2 | 1243000000
    Minions | 1159000000
    Aquaman | 1149000000
    Skyfall | 1109000000
    Joker | 1074000000
    Oppenheimer | 975000000
    Shrek 2 | 933000000
    Venom | 856000000
    Deadpool | 782000000
    It | 702000000
    Fifty Shades of Grey | 570000000
    The Hangover | 469000000
    Twilight | 408000000
    Parasite | 262000000
    Get Out | 255000000
    The Emoji Movie | 218000000
    Morbius | 167000000
    Mean Girls | 130000000
    White Chicks | 113000000
    Cats | 75000000`),
}

const population: NumberDeck = {
  id: 'population', name: 'Countries', emoji: '🌍', ask: 'Which country has more people?', more: 'More', less: 'Fewer',
  unit: 'people', gap: 1.1, source: 'World Bank population figures for 2024.',
  items: rows(`
    India | 1451000000
    China | 1409000000
    United States | 340000000
    Indonesia | 283500000
    Pakistan | 251300000
    Nigeria | 232700000
    Brazil | 212000000
    Bangladesh | 173600000
    Russia | 143700000
    Ethiopia | 132100000
    Mexico | 130900000
    Japan | 124000000
    Egypt | 116500000
    Philippines | 115800000
    Vietnam | 101000000
    Iran | 91600000
    Turkey | 85500000
    Germany | 83500000
    Thailand | 71700000
    United Kingdom | 69300000
    France | 68800000
    South Africa | 64000000
    Italy | 59000000
    Kenya | 56400000
    Colombia | 52900000
    South Korea | 51800000
    Spain | 48900000
    Argentina | 45700000
    Canada | 41300000
    Ukraine | 37900000
    Poland | 36600000
    Malaysia | 35600000
    Saudi Arabia | 35300000
    Peru | 34200000
    Australia | 27200000
    North Korea | 26500000
    Netherlands | 18000000
    Belgium | 11900000
    Cuba | 11000000
    Sweden | 10600000
    Greece | 10400000
    Switzerland | 9000000
    Singapore | 6000000
    Norway | 5600000
    Ireland | 5400000
    New Zealand | 5300000
    Qatar | 3100000
    Jamaica | 2800000
    Fiji | 929000
    Iceland | 387000`),
}

const ages: NumberDeck = {
  id: 'ages', name: 'Celebrity Ages', emoji: '🎂', ask: 'Who was born later?', more: 'Younger', less: 'Older',
  unit: 'year', gap: 1, source: 'Birth years from Wikidata.',
  items: rows(`
    Morgan Freeman | 1937
    Danny DeVito | 1944
    Cher | 1946
    Donald Trump | 1946
    Samuel L. Jackson | 1948
    Meryl Streep | 1949
    Jackie Chan | 1954
    Oprah Winfrey | 1954
    Bill Gates | 1955
    Tom Hanks | 1956
    Madonna | 1958
    Barack Obama | 1961
    Tom Cruise | 1962
    Brad Pitt | 1963
    Johnny Depp | 1963
    Jeff Bezos | 1964
    Keanu Reeves | 1964
    Robert Downey Jr. | 1965
    Adam Sandler | 1966
    Gordon Ramsay | 1966
    Mike Tyson | 1966
    Will Smith | 1968
    Jay-Z | 1969
    Jennifer Aniston | 1969
    Elon Musk | 1971
    Snoop Dogg | 1971
    Dwayne Johnson | 1972
    Eminem | 1972
    Leonardo DiCaprio | 1974
    Angelina Jolie | 1975
    Pedro Pascal | 1975
    Ryan Reynolds | 1976
    Kanye West | 1977
    Manny Pacquiao | 1978
    Kim Kardashian | 1980
    Beyoncé | 1981
    Paris Hilton | 1981
    Serena Williams | 1981
    LeBron James | 1984
    Mark Zuckerberg | 1984
    Scarlett Johansson | 1984
    Bruno Mars | 1985
    Cristiano Ronaldo | 1985
    Drake | 1986
    Lady Gaga | 1986
    Lionel Messi | 1987
    Snooki | 1987
    Rihanna | 1988
    PewDiePie | 1989
    Taylor Swift | 1989
    Margot Robbie | 1990
    The Weeknd | 1990
    Ed Sheeran | 1991
    Selena Gomez | 1992
    Ariana Grande | 1993
    Justin Bieber | 1994
    Timothée Chalamet | 1995
    Tom Holland | 1996
    Zendaya | 1996
    Kylie Jenner | 1997
    MrBeast | 1998
    Sabrina Carpenter | 1999
    Billie Eilish | 2001
    Jenna Ortega | 2002
    Olivia Rodrigo | 2003`),
}

const movieYears: NumberDeck = {
  id: 'movie-years', name: 'Movie Years', emoji: '🍿', ask: 'Which movie came out later?', more: 'Later', less: 'Earlier',
  unit: 'year', gap: 1, source: 'First release years from Wikidata.',
  items: rows(`
    Psycho | 1960
    The Godfather | 1972
    The Exorcist | 1973
    Jaws | 1975
    Star Wars | 1977
    Alien | 1979
    The Terminator | 1984
    Back to the Future | 1985
    Top Gun | 1986
    Home Alone | 1990
    Jurassic Park | 1993
    The Lion King | 1994
    Pulp Fiction | 1994
    Forrest Gump | 1994
    Toy Story | 1995
    Scream | 1996
    Titanic | 1997
    Rush Hour | 1998
    The Matrix | 1999
    Fight Club | 1999
    Gladiator | 2000
    Shrek | 2001
    Spirited Away | 2001
    The Fast and the Furious | 2001
    Spider-Man (Tobey Maguire) | 2002
    Finding Nemo | 2003
    Mean Girls | 2004
    White Chicks | 2004
    Napoleon Dynamite | 2004
    Saw | 2004
    Borat | 2006
    Cars | 2006
    Superbad | 2007
    Iron Man | 2008
    Twilight | 2008
    The Dark Knight | 2008
    Avatar | 2009
    The Hangover | 2009
    Up | 2009
    Inception | 2010
    The Avengers | 2012
    Frozen | 2013
    The Conjuring | 2013
    Interstellar | 2014
    Minions | 2015
    Train to Busan | 2016
    Your Name | 2016
    Get Out | 2017
    Joker | 2019
    Parasite | 2019
    Oppenheimer | 2023`),
}

const brands: NumberDeck = {
  id: 'brands', name: 'Brand Birthdays', emoji: '🏷️', ask: 'Which one started later?', more: 'Later', less: 'Earlier',
  unit: 'year', gap: 2, source: 'Founding or launch years from Wikidata.',
  items: rows(`
    Oxford University | 1096
    Harvard | 1636
    Guinness | 1759
    Louis Vuitton | 1854
    Jack Daniel’s | 1866
    Heinz | 1869
    Heineken | 1874
    Coca-Cola | 1886
    Nintendo | 1889
    Pepsi | 1893
    Harley-Davidson | 1903
    Rolex | 1905
    Oreo | 1912
    Gucci | 1921
    Disney | 1923
    BBC | 1927
    KFC | 1930
    Toyota | 1937
    Samsung | 1938
    McDonald’s | 1940
    M&M’s | 1941
    IKEA | 1943
    Sony | 1946
    Ferrari | 1947
    Playboy | 1953
    Disneyland | 1955
    Pizza Hut | 1958
    Taco Bell | 1962
    Nike | 1964
    Subway | 1965
    Pringles | 1968
    Starbucks | 1971
    Microsoft | 1975
    Apple | 1976
    MTV | 1981
    Red Bull | 1987
    Amazon | 1994
    Google | 1998
    Wikipedia | 2001
    Crocs | 2002
    Tesla | 2003
    Facebook | 2004
    YouTube | 2005
    Spotify | 2006
    Pornhub | 2007
    WhatsApp | 2009
    Instagram | 2010
    Snapchat | 2011
    Tinder | 2012
    OnlyFans | 2016`),
}

const heights: NumberDeck = {
  id: 'heights', name: 'Tall Things', emoji: '🗼', ask: 'Which is taller?', more: 'Taller', less: 'Shorter',
  unit: 'metres', gap: 1.08, source: 'Heights from Wikidata and Wikipedia, including antennas and pedestals.',
  items: rows(`
    Mount Everest | 8849 | 🏔️
    K2 | 8611 | 🏔️
    Mount Kilimanjaro | 5895 | 🌋
    Mont Blanc | 4806 | 🏔️
    Mount Fuji | 3776 | 🗻
    Mount Vesuvius | 1281 | 🌋
    Angel Falls | 979 | 💦
    Burj Khalifa | 828 | 🏙️
    Merdeka 118 | 679 | 🏙️
    Shanghai Tower | 632 | 🏙️
    Lotte World Tower | 555 | 🏙️
    Taipei 101 | 508 | 🎋
    Petronas Towers | 452 | 🏙️
    Empire State Building | 443 | 🦍
    Tokyo Tower | 333 | 🗼
    Eiffel Tower | 330 | 🗼
    The Titanic, standing up | 269 | 🚢
    Golden Gate Bridge | 227 | 🌉
    Gateway Arch | 192 | 🌈
    Space Needle | 184 | 🛸
    Statue of Unity | 182 | 🗿
    Great Pyramid of Giza | 138 | 🐫
    London Eye | 135 | 🎡
    Godzilla (2014 movie) | 108 | 🦖
    Big Ben | 96 | 🕰️
    Statue of Liberty | 93 | 🗽
    Taj Mahal | 73 | 🕌
    Colossal Titan | 60 | 🥩
    Leaning Tower of Pisa | 57 | 🍕
    Niagara Falls | 51 | 💦
    Christ the Redeemer | 38 | ⛪
    A blue whale, standing up | 27 | 🐋
    A giraffe | 5 | 🦒`),
}

const calories: NumberDeck = {
  id: 'calories', name: 'Calories', emoji: '🍔', ask: 'Which has more calories per 100 grams?', more: 'More', less: 'Fewer',
  unit: 'kcal', gap: 1.12, source: 'Typical USDA values per 100 g. Human meat is from a 2017 study on cannibalism.',
  items: rows(`
    Olive oil | 884 | 🫒
    Butter | 717 | 🧈
    Mayonnaise | 680 | 🥪
    Peanut butter | 588 | 🥜
    Bacon, cooked | 541 | 🥓
    Milk chocolate | 535 | 🍫
    Cheddar cheese | 403 | 🧀
    Popcorn | 387 | 🍿
    Marshmallows | 318 | 🔥
    French fries | 312 | 🍟
    Honey | 304 | 🍯
    Pizza | 266 | 🍕
    Vodka | 231 | 🍸
    Ice cream | 207 | 🍨
    Salmon | 208 | 🐟
    Chicken breast | 165 | 🍗
    Avocado | 160 | 🥑
    Boiled egg | 155 | 🥚
    Human meat | 130 | 🧟
    White rice | 130 | 🍚
    Banana | 89 | 🍌
    Red wine | 85 | 🍷
    Tofu | 76 | 🧊
    Milk | 61 | 🥛
    Apple | 52 | 🍎
    Beer | 43 | 🍺
    Cola | 42 | 🥤
    Strawberries | 32 | 🍓
    Watermelon | 30 | 🍉
    Cucumber | 15 | 🥒`),
}

/** Decks with their own numbers. The Marvel and anime decks are built from the Character Draft rosters. */
export const numberDecks: NumberDeck[] = [deaths, films, ages, population, calories, heights, movieYears, brands, sizes]
