import { parseRoster, type Universe } from './types'

/**
 * Ratings are this game's own opinions, at each character's strongest. They are meant to start
 * arguments, not settle them. The id is the portrait's file name on AniList.
 */
const roster = `
246-wsRRr6z1kii8.png | Goku | 98 97 34 95 98 98 | 98 | dragonball,classic | Trains, eats, breaks the universe
b913-NIFkKazWM8VO.png | Vegeta | 97 96 72 94 96 96 | 96 | dragonball,classic | Prince of all Saiyans, second place forever
b2093-kdFZhqcNSsqW.png | Gohan | 96 92 82 92 95 86 | 95 | dragonball,classic | Strongest when he stops studying
b914-KuS8AWjqBrqa.jpg | Piccolo | 88 86 86 88 88 88 | 89 | dragonball,classic | Green alien and better father than Goku
b3694-bDfOdSSdFfPv.png | Frieza | 95 95 86 95 97 74 | 97 | dragonball,villains,classic | Space tyrant who blows up planets when upset
b4945-iE59qIP7TxPu.png | Broly | 100 94 14 98 95 72 | 97 | dragonball | Rage with a man attached
b76348-pGWrznfxgPIV.png | Beerus | 99 98 70 98 100 94 | 100 | dragonball | God of Destruction, needs a nap
3908.jpg | Cell | 94 92 88 93 94 86 | 94 | dragonball,villains,classic | Perfect, and he will tell you so
1012.jpg | Majin Buu | 93 88 16 99 95 62 | 94 | dragonball,villains,classic | Turns you into chocolate and eats you
b4318-HfIy9rOIOZXM.png | Android 18 | 84 84 68 86 80 80 | 85 | dragonball,classic | Endless energy, zero patience
b2707-YKWmn4q87oF8.png | Future Trunks | 90 90 74 86 90 87 | 91 | dragonball,swords,classic | Came from the future with a sword
b2159-qtEuMYyOUkwY.jpg | Krillin | 58 62 56 48 62 72 | 58 | dragonball,classic | Dies a lot. Married way up
b4014-of2ONLvA7T8p.jpg | Yamcha | 46 52 44 30 48 58 | 36 | dragonball,classic | Famous for lying in a crater
b6167-aMPt1bHf5YbV.jpg | Master Roshi | 54 52 74 42 60 86 | 57 | dragonball,classic | Legendary teacher, terrible browser history
b17-phjcWCkRuIhu.png | Naruto | 86 88 46 90 95 86 | 93 | naruto | Loud orphan with a giant fox inside
b13-SISLEw1oAD7a.png | Sasuke | 74 88 80 70 95 90 | 92 | naruto,swords | Left the group chat for revenge
b85-mkVBh2yjxjmx.png | Kakashi | 56 74 90 56 82 88 | 79 | naruto | Always late, copied your homework
b14-9Kb1E5oel1ke.png | Itachi | 48 76 94 46 92 88 | 85 | naruto | Wiped out his family. It's complicated
b53901-HnRKSoHMG5Vg.png | Madara Uchiha | 84 88 88 92 97 95 | 95 | naruto,villains | Fought an army for the cardio
b3149-j6cl8A9yup51.png | Obito Uchiha | 70 78 78 78 93 80 | 90 | naruto,villains | Started a war over a crush
n12464-fcgqkCPZoREw.png | Hashirama | 86 82 58 92 95 90 | 93 | naruto | Grows forests to win arguments
b3180-ITMGBLWNBOgV.png | Pain | 64 66 82 72 94 74 | 88 | naruto,villains | Flattens your village, then gives a speech
b2535-Xq9WKNPJQEt3.png | Minato | 50 98 86 48 84 88 | 86 | naruto | Yellow Flash. Dead before you blink
b2423-RO5MyoXSA9OL.png | Jiraiya | 64 66 76 66 84 82 | 79 | naruto | Great ninja, worse novelist
b2767-r61Cj9v8I0wl.png | Tsunade | 88 58 88 88 66 80 | 78 | naruto | Punches mountains, loses every bet
n2455-V9tLMS3TIgJW.png | Orochimaru | 52 62 95 82 82 72 | 78 | naruto,villains | Snake man with awful lab ethics
b306-oUTOO45xInXt.png | Rock Lee | 68 84 40 60 14 90 | 63 | naruto | No magic, only leg day
b307-xieUEdhdTVwQ.png | Might Guy | 90 95 46 74 40 97 | 84 | naruto | Nearly kicked a god to death
b2007-QaesJlIZDifj.jpg | Shikamaru | 24 38 98 34 54 54 | 55 | naruto,genius | Genius who would rather be asleep
b145-IorfpI8arxeX.png | Sakura | 82 54 80 68 46 70 | 64 | naruto | Useful now, stop asking
b1662-4E5J0LX9jZKZ.png | Gaara | 40 44 70 78 86 54 | 75 | naruto | Doesn't sleep. Buries people in sand
b1555-Q41GLTV3FvYF.png | Hinata | 38 52 60 38 50 70 | 47 | naruto | Shy until you touch her boyfriend
b40-MNypXsxSRb1R.png | Luffy | 90 86 16 94 93 86 | 93 | onepiece | Rubber idiot who fights gods for meat
b62-S7oAeA9WInjV.png | Zoro | 90 80 24 92 72 96 | 89 | onepiece,swords | Three swords, no sense of direction
b305-6lisPmHtCnLT.png | Sanji | 80 88 68 82 66 90 | 84 | onepiece | Kicks like a truck, simps like one too
b723-vp5hPptgnNEC.png | Nami | 16 34 88 22 66 34 | 41 | onepiece | Controls weather and everyone's money
b724-GFGgI9AJQkfy.jpg | Usopp | 22 40 74 36 34 28 | 33 | onepiece | Liar with a slingshot
b309-H64NhbJ2ywIQ.jpg | Chopper | 54 48 88 52 40 46 | 44 | onepiece | Reindeer doctor paid in cotton candy
b61-ywXUyyocEEqt.png | Nico Robin | 44 34 95 40 70 62 | 62 | onepiece | Snaps necks politely
n64-ChX6ZzHHjXqA.png | Franky | 74 40 78 78 60 58 | 65 | onepiece | Cola-powered cyborg in a speedo
b5627-av8oD3zhKvDl.png | Brook | 42 76 58 48 62 78 | 61 | onepiece,swords | Dead musician who asks bad questions
b13767-U604OJN9dxCn.jpg | Trafalgar Law | 58 62 88 64 90 82 | 85 | onepiece,swords | Surgeon who operates without consent
b2072-Lc6jEdsueJUK.jpg | Ace | 68 70 52 66 84 74 | 80 | onepiece | On fire. Too soon
b727-wUJx7M1z5xON.png | Shanks | 86 84 78 80 88 97 | 94 | onepiece,swords | One arm, no fear
b2751-NnzW0N2vCTjX.jpg | Whitebeard | 97 56 68 95 95 88 | 94 | onepiece | Died standing up
b46109-MT7Hm4Bk93In.png | Kaido | 98 74 46 100 90 92 | 95 | onepiece,villains | Can't die, and he has tried
b3331-7ZJDc4BNv9Yp.jpg | Blackbeard | 84 40 80 78 95 60 | 90 | onepiece,villains | Betrayal with a laugh
b2754-B4gGSlNYgsyh.jpg | Doflamingo | 68 70 86 72 84 76 | 83 | onepiece,villains | Pink coat, war crimes
n2064-OpnF4nLi6bvL.png | Mihawk | 80 84 78 76 56 100 | 92 | onepiece,swords | Best swordsman alive and bored about it
b2749-e8ebEBN1SlS2.png | Crocodile | 52 54 86 62 82 64 | 73 | onepiece,villains | Sand mafia boss
n725-g04AaiaK5f9B.png | Buggy | 20 34 36 56 40 24 | 25 | onepiece,villains | Clown who keeps failing upward
b16342-kVOF6V5Q94go.png | Boa Hancock | 66 70 58 62 82 80 | 80 | onepiece | Turns admirers into stone
b5-a7bkJgjhhigE.png | Ichigo | 84 88 46 84 92 88 | 92 | bleach,swords | Orange hair, new form every month
b6-25WoBeWMZXBc.png | Rukia | 34 60 72 40 80 72 | 67 | bleach,swords | Ice sword, terrible drawings
b1086-qR9218BjZTC0.png | Aizen | 78 82 100 94 98 86 | 97 | bleach,villains,genius,swords | All of this was part of his plan
b909-slhoFBon7oiH.jpg | Kenpachi | 95 76 14 95 74 94 | 91 | bleach,swords | Handicaps himself so you last longer
b210-mw01NrQfRjzT.png | Urahara | 54 72 98 58 88 82 | 85 | bleach,genius,swords | Shopkeeper who planned your whole life
b908-JSYUkJLCw1f0.png | Yoruichi | 62 96 76 52 72 92 | 80 | bleach | Fastest cat you will ever meet
b907-kgnDKeMtEN5y.png | Byakuya | 48 84 78 56 86 88 | 83 | bleach,swords | Kills you with flower petals
b245-buy3Cfn6IFSB.jpg | Hitsugaya | 42 72 80 50 85 76 | 76 | bleach,swords | Not a child. Do not call him one
b1081-xLTqHfLL2I2W.png | Ulquiorra | 72 84 76 78 86 82 | 85 | bleach,villains | Depressed bat with a laser
b5726-mO7kc8Abka9J.jpg | Yamamoto | 80 72 84 80 98 95 | 95 | bleach,swords | Grandpa hotter than the sun
b127691-9zqh1xpIubn7.png | Gojo | 72 96 90 90 99 93 | 96 | jjk | You can't even touch him
b133701-rCQuDpHr3UZL.png | Sukuna | 86 92 86 88 98 97 | 97 | jjk,villains | King of Curses. Zero redeeming qualities
b127212-FVm2tD0erQ5B.png | Yuji Itadori | 84 76 38 78 46 88 | 74 | jjk | Fist fighter with a parasite problem
b126635-L0y3I92JSUkN.png | Megumi | 40 56 80 44 80 68 | 66 | jjk | Shadow dogs and unresolved trauma
b133700-f6sOO3TcgLV6.png | Nobara | 32 44 62 44 62 60 | 52 | jjk | Hammer, nails, no mercy
b162722-btzdghBizxKS.jpg | Toji | 88 94 72 70 14 97 | 87 | jjk,villains | No magic, no money, worst dad
b133704-8wLTGjc234q2.png | Nanami | 70 58 78 58 58 82 | 69 | jjk | Hates overtime more than monsters
b129571-GHJk7gviHOOw.jpg | Yuta | 72 82 74 72 95 87 | 91 | jjk,swords | Sad boy with a dead girlfriend on call
b133699-FCnXaISgazAi.png | Geto | 56 62 88 56 92 80 | 86 | jjk,villains | Started a cult after one bad summer
b137975-6TH7PiLWJaqy.png | Aoi Todo | 84 68 90 72 56 90 | 76 | jjk | What kind of woman is your type?
b134167-5TCytk45YByD.png | Maki | 82 88 62 68 8 93 | 78 | jjk,swords | Deleted her whole family
b157115-kdhRYQdVhH95.png | Inumaki | 24 44 54 30 72 46 | 51 | jjk | Can only talk in rice ball flavors
b126071-BTNEc1nRIv68.png | Tanjiro | 60 66 62 62 62 82 | 66 | slayer,swords | Will cry for you, then behead you
b127518-NRlq1CQ1v1ro.png | Nezuko | 68 64 28 80 62 58 | 64 | slayer | Demon sister in a box
b129131-FZrQ7lSlxmEr.png | Zenitsu | 40 86 22 40 58 66 | 56 | slayer,swords | Only competent while unconscious
n129130-SJC0Kn1DU39E.jpg | Inosuke | 60 64 10 60 44 72 | 56 | slayer,swords | Raised by boars. It shows
b129133-VlTPowwt68rJ.png | Rengoku | 70 76 66 70 72 88 | 76 | slayer,swords | UMAI! We're still not over it
b130050-qsLThJs5VIbz.png | Giyu | 62 76 64 60 70 87 | 74 | slayer,swords | Nobody hates him, he swears
b136070-MC9LLxJsHyHE.png | Shinobu | 14 80 86 26 56 72 | 60 | slayer,swords | Smiles while she poisons you
b136071-99Kexnnn2PiV.png | Tengen Uzui | 72 80 70 66 60 84 | 73 | slayer,swords | Flashy ninja with three wives
b136072-xVwyRUKdpybi.png | Mitsuri | 78 78 34 60 56 80 | 70 | slayer,swords | Muscles of steel, heart eyes
b129132-4nIZakUZ1o8W.jpg | Muzan | 82 86 78 96 90 66 | 90 | slayer,villains | Michael Jackson with anger issues
b141694-0COi0GVXPuEn.png | Akaza | 82 84 58 90 74 94 | 84 | slayer,villains | Will not shut up about getting stronger
b141918-Bfgq88XJFOPz.png | Kokushibo | 80 88 72 88 84 96 | 89 | slayer,villains,swords | Six eyes and little brother issues
b149220-OuBk7B3O6WD6.jpg | Yoriichi | 78 95 72 60 82 99 | 92 | slayer,swords | So good the villain still has nightmares
b30-lyFExKyDhefc.jpg | Gon | 56 60 34 56 58 62 | 57 | hxh | Sweet kid until he really isn't
b27-Z5O02kQUydpT.jpg | Killua | 54 90 78 60 74 86 | 73 | hxh | Child assassin who just wants a friend
b28-ivA7UGnfE40a.png | Kurapika | 44 58 84 46 82 74 | 68 | hxh | Chains, revenge, no sleep
b31-FZckOuu7L1un.png | Hisoka | 66 72 84 62 68 90 | 76 | hxh,villains | Clown you should report to the police
b29-RgzoSeKmDYzl.jpg | Leorio | 34 32 66 40 38 36 | 32 | hxh | Broke med student with a briefcase
b58-USOmsz3nursi.jpg | Chrollo | 56 72 92 56 90 86 | 82 | hxh,villains,genius | Steals your talent, reads a book
b23277-EYmIxzL64Mji.png | Meruem | 92 92 98 93 94 92 | 95 | hxh,villains,genius | Ant king who got humbled by a board game
b14489-WgGsdlQJka65.jpg | Netero | 74 96 86 60 90 98 | 90 | hxh | Prayed so hard he broke the sound barrier
b45627-CR68RyZmddGG.png | Levi | 46 88 72 40 8 98 | 72 | aot,swords | Short, clean, lethal
b40882-dsj7IP943WFF.jpg | Eren | 82 56 58 86 95 62 | 90 | aot,villains | Took the freedom thing too far
b40881-F3gr1PkreDvj.png | Mikasa | 46 78 58 42 8 94 | 64 | aot,swords | Strongest scarf in the world
b46494-g7xYYuBtYPnO.png | Armin | 72 30 95 66 86 28 | 77 | aot,genius | Smart, anxious, also a nuclear bomb
b46496-Mu86MENd5wNB.png | Erwin | 24 40 95 28 4 68 | 43 | aot,genius | Convinces you to die for him
b46484-P6A2GjNQn49F.png | Reiner | 76 44 48 88 56 66 | 69 | aot,villains | Tall, armored, needs therapy
b46490-tan274Ifc1Jf.jpg | Annie | 70 64 66 72 54 88 | 70 | aot,villains | Kicks titans, sleeps in crystal
b89028-8w1I9o1ISHMg.png | Deku | 88 86 84 66 88 78 | 85 | mha | Breaks his bones, then apologizes
b88892-bdOha3lNcaN6.png | Bakugo | 60 78 76 62 84 84 | 78 | mha | Explosions and unpaid anger management
b89220-KNBwaVFAR8FD.png | Todoroki | 46 62 72 58 88 70 | 77 | mha | Half ice, half fire, all daddy issues
b89224-K6KEuQAuYKzq.jpg | All Might | 97 94 70 78 76 88 | 91 | mha | Symbol of Peace, coughs blood
b89226-qGXqFthO4SM3.jpg | Shigaraki | 74 72 68 84 95 64 | 90 | mha,villains | Needs lotion and a hug
b126378-RFSljq5koy5U.png | Dabi | 36 48 64 34 86 56 | 69 | mha,villains | Burning himself to spite his dad
b125619-iQxQoGHJvjRJ.png | Himiko Toga | 26 56 50 32 58 70 | 50 | mha,villains | Thinks stabbing is a love language
b126158-Wix9rh7unTDQ.png | Endeavor | 76 74 68 72 90 80 | 85 | mha | Number one hero, number zero father
125956-jzhb8Z4peLb8.jpg | All For One | 82 66 94 80 97 64 | 92 | mha,villains | Collects powers like Pokémon
b130102-FO1VHNnEnLlB.png | Denji | 74 72 8 92 78 68 | 78 | chainsaw | Chainsaws for arms, very simple dreams
b137079-6yLEUYR3bmpr.png | Power | 58 60 6 64 68 50 | 58 | chainsaw | Liar, thief, doesn't flush
b137080-UHcynYNjb5ZU.png | Makima | 48 60 96 95 96 72 | 93 | chainsaw,villains | Red flag in a necktie
b137081-TSrUR3mUJL6r.png | Aki | 42 54 70 40 60 72 | 54 | chainsaw,swords | Trading his lifespan for cigarettes and swords
b148740-ceAibPxLW8rR.png | Reze | 56 74 78 80 82 86 | 77 | chainsaw,villains | Cute café girl. Literally a bomb
b73935-ON5d0mAcrItd.jpg | Saitama | 100 100 28 100 6 58 | 100 | opm | Bald. One punch. Missed the supermarket sale
b73979-tVi9maPID881.jpg | Genos | 78 82 74 72 80 70 | 78 | opm | Gets destroyed so you know it's serious
b81929-WPVp2LQoWgkc.png | Tatsumaki | 8 78 56 58 95 32 | 88 | opm | Angry, green, throws cities
b89277-xBGb4B5YISXg.png | Garou | 92 93 82 92 80 98 | 94 | opm,villains | Hero hunter who hated being picked last
b81935-NGDgB9J4MMlF.png | Mumen Rider | 14 22 48 24 2 22 | 12 | opm | Has a bicycle and the biggest heart
b129928-BCEjVaP0AQSw.png | Sung Jinwoo | 92 96 76 88 96 95 | 96 | solo,swords | Went to the gym once and became a god
b138789-AhE8m0LWjE7E.png | Cha Hae-In | 58 76 58 52 60 82 | 70 | solo,swords | S-rank hunter with a very picky nose
b4003-gWDSEGbeOAll.png | Jotaro | 86 84 82 70 88 86 | 86 | jojo | Good grief. Then a thousand punches
b4004-w0OtWuvjhftG.png | Dio | 86 84 84 88 94 72 | 90 | jojo,villains | Stops time just to throw a steamroller
b6356-RImEfUfHpC58.png | Joseph Joestar | 50 48 92 58 60 72 | 59 | jojo,genius | Already knows your next line
b10529-AloL8jjZwjsg.png | Giorno | 40 56 86 62 97 60 | 91 | jojo | Mafia boss with a dream
b13085-CkmgXL7SSLxL.jpg | Josuke | 76 68 70 60 78 72 | 74 | jojo | Don't mention the hair
b12055-eCEkIVV4qoCu.png | Yoshikage Kira | 36 40 88 40 84 42 | 68 | jojo,villains,genius | Wants a quiet life and your hands
b11-TA5Nuk7EDUZG.jpg | Edward Elric | 46 56 96 48 80 78 | 71 | fma,genius | Genius alchemist. Not short!
b12-tCKu8yK5kFL5.jpg | Alphonse | 68 44 86 82 74 72 | 69 | fma | Suit of armor full of stray cats
b68-moBLY2WO2am3.png | Roy Mustang | 32 40 86 36 90 58 | 74 | fma | Snaps his fingers and you're toast
b417-gVLmIJu9phcK.png | Lelouch | 6 14 99 8 88 6 | 62 | genius,villains | Can't do one push-up. Conquers the world
b80-26EhwSsSqQ50.png | Light Yagami | 14 18 98 10 86 12 | 52 | genius,villains | Honor student with a murder notebook
b71-1W4panC53vfs.png | L | 22 30 99 16 2 50 | 35 | genius | Sits weird, eats cake, knows it was you
b75-IkEpzO21LgFy.jpg | Ryuk | 50 62 60 96 84 20 | 71 | villains | Death god here for the apples
b124142-XUO1g7wRqkaT.png | Senku | 10 16 100 26 6 8 | 28 | genius | Ten billion percent sure of himself
b719-y984mDWyGf5n.jpg | Johan Liebert | 18 22 98 14 4 34 | 38 | genius,villains | Talks people into ruining their lives
b90107-ZULW5HlPX1uU.png | Saiki K. | 84 95 86 86 99 40 | 95 | comedy | Could end the world, wants coffee jelly
b89334-OPj1hCzvrt7X.png | Reigen | 14 20 88 16 1 18 | 10 | comedy,genius | Fraud psychic, elite life advice
b89616-dXmdOc7L6SDi.png | Mob | 14 60 28 72 97 14 | 91 | comedy | Bowl cut hiding a natural disaster
b672-cP5VPriN67xJ.png | Gintoki | 72 74 56 78 6 93 | 74 | comedy,swords | Behind on rent, great with a wooden sword
b434-Q0K9e4HukawA.png | Onizuka | 58 48 24 82 1 80 | 46 | comedy,classic | Ex-gangster, best teacher in school
b138100-4Li0tWRCa5bQ.png | Anya Forger | 2 8 16 6 46 3 | 7 | comedy | Reads minds, fails exams
b138101-7NCB0Md8zA6G.png | Loid Forger | 38 48 94 36 2 86 | 48 | comedy,genius | Master spy defeated by parenting
b138102-ZOAu9jI2d5ke.png | Yor Forger | 82 88 34 60 2 94 | 72 | comedy | Assassin mom. Do not eat her cooking
b65643-jimrOw0RGtoB.png | Koro-sensei | 58 99 95 78 82 72 | 90 | comedy,genius | Teacher at Mach 20 who grades everything
b89364-7Th8Tv1XKJtt.png | Kazuma | 16 26 78 16 28 16 | 19 | isekai,comedy | Steals underwear. Tactically
b89361-tq8PQQ4MmF0M.png | Megumin | 8 14 60 14 84 4 | 53 | isekai,comedy | One explosion a day, then falls over
b89362-ibkc0eoECaW1.png | Aqua | 24 26 3 50 74 14 | 46 | isekai,comedy | Goddess of debt and crying
b89363-mm21Ll4NegUD.png | Darkness | 62 24 38 92 6 12 | 49 | isekai,comedy | Tank who enjoys it too much
b123962-eL9yGV0NLMF7.png | Rimuru | 80 88 86 95 99 78 | 97 | isekai | Slime who founded a country
b89103-ZsnA0r77GHsR.png | Ainz | 56 58 80 88 98 40 | 95 | isekai,villains | Skeleton overlord, secretly panicking
b138595-Z6j0gP9s7avX.png | Anos | 90 92 88 98 100 88 | 99 | isekai | You thought killing him would stop him?
b121052-bQZT3nIvaryX.png | Tanya | 22 74 95 40 86 64 | 76 | isekai,genius,villains | Evil salaryman in a child soldier
b136837-3WR22FYet8Hv.jpg | Cid Kagenou | 82 92 40 86 97 95 | 95 | isekai,swords,comedy | Roleplays as a mastermind. Accidentally is one
b88817-Aku5CuN6wO2z.png | Naofumi | 26 46 68 94 72 50 | 72 | isekai | Shield, grudge, trust issues
b36765-BnLbXg0Tzzh9.png | Kirito | 52 80 74 54 56 88 | 67 | isekai,swords | Black coat, two swords, main character
b176754-PCnpqIOkjhFk.png | Frieren | 12 46 94 54 97 36 | 91 | magic,genius | Thousand-year-old mage stuck in a mimic
b183965-uGFohBjlFoTp.png | Fern | 20 66 78 34 80 40 | 70 | magic | Quiet, disappointed in you, deadly
b184313-CQl6GSt4RSny.jpg | Stark | 84 66 26 90 14 82 | 71 | magic | Terrified. Splits mountains anyway
b123285-tKijiuQErDS0.png | Asta | 88 80 6 86 78 80 | 85 | magic,swords | NO MAGIC, ONLY SCREAMING
b124440-Lpdo6y8cljV6.png | Yami Sukehiro | 82 72 62 78 84 88 | 84 | magic,swords | Surpass your limits, right now
b5187-y1OEdRu9sPN2.png | Natsu | 82 72 12 84 88 78 | 84 | magic | Eats fire, gets carsick
b5189-GR1xdok9SFsN.jpg | Erza | 76 72 66 78 80 94 | 83 | magic,swords | A hundred swords and one cheesecake
b422-XTaiTuvRohsV.png | Guts | 86 66 60 86 26 96 | 81 | swords,dark | Huge sword, worse life
b424-Jfrsf8I7zBps.png | Griffith | 60 86 92 88 97 90 | 95 | swords,villains,dark | Sold all his friends for a promotion
n601-CVySkaFQgsPW.jpg | Alucard | 90 88 76 100 95 76 | 95 | dark,villains | Vampire who lets you kill him for fun
b87275-mb13EWZBdbh3.png | Kaneki | 76 78 74 86 74 72 | 78 | dark | Bookworm who eats people now
b65239-2S3t2vSyUew9.png | Esdeath | 70 80 84 66 92 90 | 86 | dark,villains,swords | Freezes time. Terrible girlfriend
b63351-0WmsDENpiscp.png | Akame | 40 84 60 38 60 93 | 71 | dark,swords | One scratch and you're dead
b10863-DsfonbP2CATa.png | Sebastian | 80 92 92 95 80 88 | 88 | dark,villains | One hell of a butler
b10138-zOPrka0ddZOR.png | Thorfinn | 48 78 62 58 2 92 | 60 | dark,swords | Quit violence. Has no enemies
b13020-ZdiYlNmpRUNS.png | Askeladd | 50 58 94 48 1 88 | 56 | dark,genius,swords | Backstabber with excellent reasons
b162-kfdfqsX7Xjf0.png | Vash | 48 82 78 74 82 90 | 80 | classic | Sixty billion dollar bounty, wants donuts
b1-ChxaldmieFlQ.png | Spike Spiegel | 40 50 72 48 1 86 | 47 | classic | Broke bounty hunter with a cigarette
b145341-CuPldCLZMvvf.png | Mikey | 62 74 48 60 2 92 | 53 | delinquent | Tiny gang leader, nuclear kick
b145345-zyirrSsKIDCb.png | Draken | 60 46 58 62 1 78 | 45 | delinquent | The gang's only responsible adult
b310-3GLKM2I3EiRf.png | Sakuragi | 52 54 10 58 1 60 | 34 | delinquent,classic | Self-declared basketball genius
b729-V6GlADOEZv3x.png | Yusuke (Eugene) | 82 80 30 84 86 86 | 86 | classic,delinquent | Ghost Fighter. Ray Gun! Every batang 90s knows
b732-rg4H7yyv3LRo.png | Hiei (Vincent) | 58 92 70 60 84 88 | 82 | classic,swords | Three eyes, black dragon, bad attitude
n730-H6SRWfoiFjBR.jpg | Kuwabara (Alfred) | 62 48 16 68 60 64 | 57 | classic,delinquent | Spirit sword and a pure heart
7176.jpg | Toguro (Taguro) | 96 78 60 94 62 92 | 88 | classic,villains | One hundred percent muscle
b1353-xsZhvfi7IFzT.png | Inuyasha | 74 70 14 80 78 72 | 77 | classic,swords | Half dog. SIT!
b1358-oR7bIGfc5pnX.png | Sesshomaru | 82 86 80 84 88 90 | 89 | classic,swords | Gorgeous dog demon, hates everyone
b2030-GQvVYPEYkXCy.jpg | Sailor Moon | 24 48 10 70 98 26 | 90 | classic | Crybaby who can purify a galaxy
b147-miunGYp6fkzb.png | Kenshin | 44 92 72 46 4 97 | 65 | classic,swords | Retired killer doing the laundry
b2511-I5ff3jioC5Ze.jpg | Kenshiro | 86 82 60 80 62 98 | 86 | classic,dark | You are already dead
b10499-yqTyqgrkbZfO.jpg | Yujiro Hanma | 97 84 80 94 4 99 | 89 | villains,dark | Strongest creature on Earth, worst father
b1742-NiV278NBFOvZ.png | Detective Conan | 6 24 97 12 14 20 | 24 | classic,genius | Someone dies everywhere he goes
b4304-4eXX8C1O4Pda.png | Doraemon | 40 38 72 60 95 6 | 75 | classic | Robot cat with war crimes in his pocket
4303.jpg | Nobita | 2 8 2 8 1 1 | 1 | classic | Zero on every test, dead shot
b2951-Bs571jmT5Xym.png | Shin-chan | 3 28 12 20 1 8 | 5 | classic,comedy | Five years old and already a menace
b2473-JDoo3I82Km4l.png | Ash Ketchum | 34 40 20 96 30 14 | 31 | classic | Ten years old for twenty-five years
b222593-qBqUvpodooAI.png | Okarun | 58 90 58 54 74 56 | 70 | comedy | Lost his balls. Got super speed
b196522-phOzXgufOs7R.png | Sakamoto | 72 84 86 72 1 98 | 77 | comedy | Fat dad, former best hitman
b180692-rPGXuxhcKw5N.png | Kafka Hibino | 92 74 50 90 82 72 | 87 | comedy | Tired adult, secretly a giant monster
b126824-MqsCncTO1qpv.png | Maomao | 6 20 95 30 8 6 | 16 | genius,comedy | Tastes poison for fun
`

const files = 'https://s4.anilist.co/file/anilistcdn/character/'

export const anime: Universe = {
  id: 'anime',
  name: 'Anime',
  teams: {
    dragonball: 'Dragon Ball', naruto: 'Naruto', onepiece: 'One Piece', bleach: 'Bleach', jjk: 'Jujutsu Kaisen', slayer: 'Demon Slayer',
    hxh: 'Hunter x Hunter', aot: 'Attack on Titan', mha: 'My Hero Academia', chainsaw: 'Chainsaw Man', opm: 'One-Punch Man',
    solo: 'Solo Leveling', jojo: 'JoJo', fma: 'Fullmetal Alchemist', delinquent: 'Delinquents', isekai: 'Isekai', magic: 'Fantasy',
    dark: 'Dark and bloody', comedy: 'Comedy', classic: 'Childhood classics', genius: 'Geniuses', swords: 'Swords', villains: 'Villains',
  },
  characters: parseRoster(roster),
  portrait: (id, size) => files + (size === 'small' ? 'medium/' : 'large/') + id,
  credit: 'Anime characters and artwork belong to their creators and publishers. This is an unofficial fan game. Portraits load from AniList.',
}
