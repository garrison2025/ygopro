import {parseNamedDeck,structuralCheck,counts} from "./engine.mjs";
const source="https://yugiohblog.konami.com/2026/ycs/ycs-orlando-advanced-main-event-top-32-deck-lists/";
export const eventDecks=[
{scope:"radiant-typhoon",format:"TCG",event:"YCS Orlando Advanced",date:"2026-11-08",placement:7,source,expected:[40,15,15],list:`Main Deck:
1 Noble Knight's Shield-Bearer
3 Mulcharmy Fuwalos
3 Radiant Typhoon Eldam
1 Radiant Typhoon Fonix, the Great Flame
2 Radiant Typhoon Meghala
3 Radiant Typhoon Swen
1 Droll & Lock Bird
3 Shiina, Twin Tempests of Celestial Thunder
1 Radiant Typhoon Varuroon, the Vibrant Vortex
3 Ash Blossom & Joyous Spring
3 Radiant Typhoon Krosea
3 Radiant Typhoon Vision
2 Pot of Extravagance
1 Fire Formation - Tenki
3 Super Polymerization
2 Radiant Typhoon Ascendance
1 Radiant Typhoon Chant
3 Mystical Space Typhoon
1 Radiant Typhoon Mandate
Extra Deck:
1 S:P Little Knight
1 Ritual Beast Ulti-Reirautari
1 Greatfly
1 Garura, Wings of Resonant Life
1 Wynn the Wind Charmer, Verdant
1 Number 75: Bamboozling Gossip Shadow
1 Hraesvelgr, the Desperate Doom Eagle
1 Mudragon of the Swamp
1 Totem Bird
3 Radiant Typhoon Varuroon, the Marine Eidolon
1 Favorite HERO Flame Wingman
1 Elder Entity Norden
1 Super Starslayer TY-PHON - Sky Crisis
Side Deck:
3 Mulcharmy Purulia
3 Pot of Sloth
3 Hey, Space Trunade!
3 Ghost Ogre & Snow Rabbit
3 The Great Gallant Bandit`},
{scope:"sky-striker",format:"TCG",event:"YCS Orlando Advanced",date:"2026-11-08",placement:12,source,expected:[41,15,15],list:`Main Deck:
3 Ghost Ogre & Snow Rabbit
3 Ash Blossom & Joyous Spring
1 Droll & Lock Bird
2 Sky Striker Ace - Roze
3 Sky Striker Ace - Raye
1 Reinforcement of the Army
3 Super Polymerization
3 Sky Striker Mecha - Widow Anchor
2 Forbidden Droplet
2 Triple Tactics Thrust
2 Sky Striker Mobilize - Engage!
1 Sky Striker Mecha - Hornet Drones
3 Upstart Goblin
3 Sky Striker Mobilize - Linkage!
1 Mystical Space Typhoon
3 Pot of Desires
1 Sky Striker Special Maneuver - Lemnisgate!
3 Radiant Typhoon Vision
1 Dominus Impulse
Extra Deck:
1 Sky Striker Ace - Azalea
2 Sky Striker Ace = Zero
1 Sky Striker Ace - Zeke
1 Sky Striker Ace - Shizuku
3 Sky Striker Ace - Kagari
1 S:P Little Knight
1 Sky Striker Ace - Camellia
1 Elder Entity Norden
1 Garura, Wings of Resonant Life
1 Prototype Sky Striker Ace - Amatsu
1 Sky Striker Ace - Hayate
1 Mudragon of the Swamp
Side Deck:
3 Mulcharmy Fuwalos
3 Typhoon
2 Dominus Impulse
1 Illusion Gate
1 Solemn Accusation
1 Sky Striker Mecha - Shark Cannon
1 Hey, Space Trunade!
3 Pot of Sloth`},
{"scope":"darklord","format":"Genesys","event":"YCS Orlando Genesys","date":"2026-11-08","placement":13,"source":"https://yugiohblog.konami.com/2026/ycs/ycs-orlando-genesys-main-event-top-32-deck-lists/","expected":[40,15,15],"list":"Main Deck:\n3 Herald of Green Light\n3 Darklord Djehuty\n2 Darklord Morningstar\n3 Darklord Ixchel\n1 Darklord Nasten\n3 Indulged Darklord\n3 Darklord Gulgolet\n3 Ghost Ogre & Snow Rabbit\n3 Herald of Orange Light\n2 Darklord Dance\n1 Darklord Contact\n3 Banishment of the Darklords\n3 Super Duper Polymerization\n1 Forbidden Crown\n2 Forbidden Droplet\n2 Prohibited Power Patron Portal - Terminus\n1 Darklord Rebellion\n1 The Sanctified Darklord\nExtra Deck:\n1 Angelechy Seneschal\n1 Thousand Dragon\n3 Darklord Eveningstar\n1 Saint Azamina\n1 Azamina\n1 Fairy Cheer Girl\n1 Predaplant Dragostapelia\n1 Mixousia the Confounder\n1 Jupiter the Power Patron of Destruction\n3 The First Darklord\n1 Minerva, the Exalted Lightsworn\nSide Deck:\n3 Cosmic Cyclone\n2 Gadarla, the Mystery Dust Kaiju\n3 Typhoon\n2 Interrupted Kaiju Slumber\n1 Fallen Angel in Darkness\n3 Dark Hole\n1 Kumongous, the Sticky String Kaiju"},
{"scope":"witchcrafter","format":"Genesys","event":"YCS Orlando Genesys","date":"2026-11-08","placement":28,"source":"https://yugiohblog.konami.com/2026/ycs/ycs-orlando-genesys-main-event-top-32-deck-lists/","expected":[41,15,15],"list":"Main Deck:\n2 Genni, the Maid of Endymion\n1 Rilliona, the Magistus of Verre\n3 Ghost Ogre & Snow Rabbit\n1 Verre, the Maid of Endymion\n1 Witchcrafter Schmietta\n1 Witchcrafter Genni\n3 Skull Meister\n1 Crowley, the Gifted Magistus\n3 Fairy Tail - Luna\n1 Fairy Tail - Snow\n3 Regulus, the Prince of Endymion\n1 Fairy Tail - Matchgiru\n1 Genia of the Ring\n1 Zoroa, the Magistus of Flame\n1 Witchcrafter Haine\n1 Fairy Tail Ball\n3 Witchcrafter Creation\n1 Tails of the Fairy Tails\n1 Hey, Space Trunade!\n3 Verre Magic - Lacrima of Light\n1 Arrow of Regulus\n3 Empire of Endymion\n2 Spell Power Mastery\n1 Once Upon a Fairy Tail\n1 Magistus Invocation\nExtra Deck:\n1 Evilswarm Exciton Knight\n1 Castel, the Skyblaster Musketeer\n1 Magistus Chorozo\n1 Fairy Tail - Wiccat\n1 Teller of Fairy Tails\n1 Weaver of Fairy Tails\n1 Eclipse Twins\n1 Galaxy-Eyes Antimatter Dragon\n1 Zoroa, the Magistus Verethragna\n1 Witchcrafter Vice-Madame\n1 Rilliona, the Wondrous Magistus Witch Wardrobe\n1 Tornado Dragon\n1 Dark Ceruvim Irisfil\n1 Aiwass, the Magistus Spell Spirit\n1 Ninaruru, the Magistus Glass Goddess\nSide Deck:\n1 Witchcrafter Draping\n3 Forbidden Dress\n2 Final Bringer of the End Times\n3 Santa Claws\n3 Cosmic Cyclone\n3 Veidos the Eruption Dragon of Extinction"},
{"scope":"hero","format":"Genesys","event":"North America Genesys Championship","date":"2026-07-12","placement":14,"source":"https://yugiohblog.konami.com/2026/championships/genesys-championship-top-32-deck-lists/","expected":[40,15,15],"list":"Main Deck:\n1 Elemental HERO Neos\n1 Miracle Ejector\n2 Droll & Lock Bird\n1 Masked HERO Dusk Crow\n1 Neo-Spacian Grand Mole\n2 Mulcharmy Fuwalos\n1 Elemental HERO Shadow Mist\n3 Elemental HERO Stratos\n1 Masked HERO Furnace\n1 Neo-Spacian Aqua Dolphin\n1 Neo-Spacian Dark Panther\n2 Elemental HERO Spirit of Neos\n2 EN Shuffle\n3 A Hero Lives\n2 Polymerization\n3 EN - Engage Neo Space\n3 E - Emergency Call\n3 Forbidden Chalice\n1 Instant Contact\n3 Book of Eclipse\n1 Miracle Fusion\n1 EN Wave\n1 Favorite Contact\nExtra Deck:\n1 Elemental HERO Grand Neos\n1 Elemental HERO Cosmo Neos\n1 Elemental HERO Absolute Zero\n1 Elemental HERO Flame Wingman - Infernal Rage\n1 Vision HERO Trinity\n1 Contrast HERO Chaos\n1 Vallon, the Super Psy Skyblaster\n1 Elemental HERO Aqua Neos\n1 Elemental HERO Dark Neos\n1 Elemental HERO Brave Neos\n1 Elemental HERO Shining Neos Wingman\n1 Elemental HERO Sunrise\n1 Enigmaster Packbit\n2 Elemental HERO Thunder Giant - Voltic Thunder\nSide Deck:\n3 Skull Meister\n3 Veidos the Eruption Dragon of Extinction\n3 Chaos Hunter\n3 Ultimate Slayer\n3 Twin Twisters"},
{"scope":"hecahands","format":"Genesys","event":"North America Genesys Championship","date":"2026-07-12","placement":15,"source":"https://yugiohblog.konami.com/2026/championships/genesys-championship-top-32-deck-lists/","expected":[41,15,15],"list":"Main Deck:\n3 Hecahands Godos\n1 Radian, the Multidimensional Kaiju\n1 Hecahands Gaigas\n2 Hecahands Mankibuel\n1 Big-Winged Berfomet\n1 Skull Meister\n3 Mirror Swordknight\n3 Hecahands Ibtel\n1 Hecahands Breus\n2 Mulcharmy Fuwalos\n3 Gazelle the King of Mythical Claws\n3 Hecahands Yadel\n1 Nightmare Apprentice\n3 Change of Heart\n3 The Hidden Hecahands\n2 Chimera Fusion\n2 Snatch Steal\n3 Illusion Gate\n1 Hecahands Tartaros\n1 Yad'al-Hecahands\n1 Ib'al-Hecahands\nExtra Deck:\n1 Hecahands Xeno\n1 El Shaddoll Meshachrer\n3 Hecahands Jauzah\n1 Hecahands Dandalos\n1 Chimera the Illusion Beast\n2 Chimera the King of Phantom Beasts\n1 Guardian Chimera\n1 Jinzo - Layered\n2 Berfomet the Mythical King of Phantom Beasts\n1 Dhampir Vampire Sheridan\n1 Predaplant Dragostapelia\nSide Deck:\n1 King Tiger Wanghu\n1 Shaddoll Beast\n1 Diabellze the Original Sinkeeper\n3 Shaddoll Fusion\n2 Radian, the Multidimensional Kaiju\n1 Artifact Lancea\n1 Pair Bear Scare!!\n2 Chaos Hunter\n1 Shaddoll Dragon\n2 Skull Meister"},
{"scope":"branded","format":"TCG","event":"YCS Houston Advanced","date":"2026-10-18","placement":21,"source":"https://yugiohblog.konami.com/2026/ycs/ycs-houston-advanced-main-event-top-32-deck-lists/","expected":[41,15,15],"list":"Main Deck:\n2 Celtic Mystic\n2 Skull Archfiend of Chaos\n2 Droll & Lock Bird\n3 Nibiru, the Primal Being\n2 Fallen of the White Dragon\n1 Bystial Magnamhut\n3 Griffoh\n1 Fallen of Albaz\n1 Magician of Dark Chaos - Black Chaos\n3 Fydraulis Harmonia\n1 Incredible Ecclesia, the Virtuous\n1 Dogmatika Ecclesia, the Virtuous\n3 Black Chaos\n1 Black Luster Soldier - Soldier of Light and Darkness\n3 Mulcharmy Fuwalos\n1 Blazing Cartesia, the Virtuous\n3 Ragged Records of Rites\n2 The Fallen & The Virtuous\n1 Nadir Servant\n2 Branded in High Spirits\n1 Light and Darkness Ritual\n2 Mind Shuffle\nExtra Deck:\n1 The Dragon that Devours the Dogma\n1 Rindbrumm the Striking Dragon\n1 Ecclesia and the Dark Dragon\n2 Stardust Dragon - Victim Sanctuary\n2 Granguignol the Dusk Dragon\n1 Albion the Branded Dragon\n1 Mirrorjade the Iceblade Dragon\n1 Despian Quaeritis\n1 The Three Champions of Swordsoul\n1 Golden Cloud Beast - Malong\n1 Chaos Angel\n1 Despian Luluwalilith\n1 Titaniklad the Ash Dragon\nSide Deck:\n3 Ash Blossom & Joyous Spring\n1 The Great Gallant Bandit\n1 Spell Shattering Sword\n3 Ghost Ogre & Snow Rabbit\n2 Mulcharmy Purulia\n2 Nadir Servant\n3 Typhoon"},
{"scope":"dracotail","format":"TCG","event":"YCS Columbus Advanced","date":"2026-05-24","placement":1,"source":"https://yugiohblog.konami.com/2026/ycs/advanced-format-main-event-top-32-deck-lists/","expected":[40,15,15],"list":"Main Deck:\n3 Mulcharmy Fuwalos\n1 Bystial Magnamhut\n1 Dracotail Urgula\n2 Dracotail Lukias\n1 Dracotail Mululu\n3 Dracotail Faimena\n1 Dracotail Pan\n1 Aluber the Jester of Despia\n2 Blazing Cartesia, the Virtuous\n1 Dracotail Phryxul\n1 Guiding Quem, the Virtuous\n1 Fallen of Albaz\n2 Fallen of the White Dragon\n1 Incredible Ecclesia, the Virtuous\n1 Triple Tactics Talent\n3 Super Polymerization\n2 The Fallen & The Virtuous\n2 Forbidden Droplet\n1 Ketu Dracotail\n3 Branded in High Spirits\n2 Branded Opening\n1 Called by the Grave\n1 Rahu Dracotail\n1 Branded Fusion\n1 Dracotail Flame\n1 Dracotail Sting\nExtra Deck:\n1 Mirrorjade the Iceblade Dragon\n1 Secreterion Dragon\n1 Khaos Starsource Dragon\n1 Mudragon of the Swamp\n1 Sea Monster of Theseus\n1 Alba-Lenatus the Abyss Dragon\n1 The Dragon that Devours the Dogma\n2 Albion the Branded Dragon\n1 Ecclesia and the Dark Dragon\n1 Rindbrumm the Striking Dragon\n1 Granguignol the Dusk Dragon\n1 Titaniklad the Ash Dragon\n2 Dracotail Arthalion\nSide Deck:\n2 Lightning Storm\n1 Harpie's Feather Duster\n1 Forbidden Droplet\n2 Triple Tactics Thrust\n3 Ash Blossom & Joyous Spring\n2 Illusion Gate\n1 Dracotail Horn\n3 Mulcharmy Purulia"},
{"scope":"artmage","format":"TCG","event":"YCS Columbus Advanced","date":"2026-05-24","placement":7,"source":"https://yugiohblog.konami.com/2026/ycs/advanced-format-main-event-top-32-deck-lists/","expected":[42,15,15],"list":"Main Deck:\n2 Shade the Obscure\n3 Vidolium the Unstable Power Patron of Unity\n1 Artmage Finmel\n1 Artmage Graflare\n3 Medius the Pure\n3 Mulcharmy Fuwalos\n1 Artmage Litera\n3 Nervedo the Shadebeast Power Patron\n2 Artmage Power Patron\n1 Jupredo the Shademachine Power Patron\n2 Artmage Academic Arcane Arts Acropolis\n3 Super Polymerization\n3 Prohibited Power Patron Portal - Terminus\n1 Triple Tactics Talent\n1 Artmage Vandalism -Assault-\n3 Dark Ruler No More\n3 Forbidden Crown\n3 Book of Eclipse\n1 Artmage Varnish -Alteration-\n1 Artmage Impasto -Recapture-\n1 Artmage Pact -Awakening-\nExtra Deck:\n1 Exceed the Pendulum\n1 Beyond the Pendulum\n1 Garura, Wings of Resonant Life\n1 Artmage Diactorus\n1 Azamina Ilia Silvia\n1 Charmer Quartet in Bloom\n1 Nerva the Power Patron of Creation\n1 Varudras, the Final Bringer of the End Times\n1 Predaplant Dragostapelia\n1 Chaos Angel\n1 S:P Little Knight\n1 Mudragon of the Swamp\n2 Artmage Non-Finito\n1 Sea Monster of Theseus\nSide Deck:\n3 Ash Blossom & Joyous Spring\n3 Solemn Accusation\n1 Bystial Baldrake\n2 Droll & Lock Bird\n1 Bystial Druiswurm\n1 Called by the Grave\n1 Bystial Magnamhut\n3 Mulcharmy Purulia"},
{"scope":"doomz","format":"TCG","event":"YCS Columbus Advanced","date":"2026-05-24","placement":27,"source":"https://yugiohblog.konami.com/2026/ycs/advanced-format-main-event-top-32-deck-lists/","expected":[40,15,15],"list":"Main Deck:\n1 Medius the Pure\n1 Vidolium the Unstable Power Patron of Unity\n1 Power Patron DoomZ\n3 DoomZ XII Zero - Drastea\n3 DoomZ VII Seven - Elara\n3 Mulcharmy Fuwalos\n1 Therion \"King\" Regulus\n2 DoomZ V Five - Amalthe\n1 Bystial Magnamhut\n3 Jupredo the Shademachine Power Patron\n3 DoomZ Change\n3 DoomZ Raiders\n1 DoomZ Command \"D.O.O.M.D.U.R.G.\"\n3 The Fallen & The Virtuous\n3 Forbidden Crown\n1 Called by the Grave\n3 Prohibited Power Patron Portal - Terminus\n1 Plundered Power Patron Plane - Vidolia\n1 Triple Tactics Talent\n1 DoomZ Command \"A.D.R.A.S.T.E.I.A.\"\n1 DoomZ Destruction\nExtra Deck:\n1 Gigantic \"Champion\" Sargas\n2 DoomZ Break - Diactorus\n1 Varudras, the Final Bringer of the End Times\n2 Jupiter the Power Patron of Destruction\n1 Ecclesia and the Dark Dragon\n2 DoomZ XIII Over - Graflareio\n1 Albion the Branded Dragon\n1 Number F0: Utopic Future Zexal\n1 Clockwork Knight\n2 DoomZ XII End - Drastrius\n1 Springans Merrymaker\nSide Deck:\n1 Solemn Judgment\n3 Gameciel, the Sea Turtle Kaiju\n2 Solemn Accusation\n2 Lightning Storm\n2 Droll & Lock Bird\n3 The Winged Dragon of Ra - Sphere Mode\n1 Harpie's Feather Duster\n1 Anti-Spell Fragrance"}
];
// Verified official English names versus legacy YGOPRODeck names.
// Apply only to dated tournament references, never fuzzy-match user input.
export const eventNameAliases=Object.freeze({
 "El Shaddoll Meshachrer":{legacy:"El Shaddoll Meshahrail",official:"https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=22207&ope=2&request_locale=en",catalog:"https://ygoprodeck.com/card/el-shaddoll-meshahrail-15398/"},
 "Arrow of Regulus":{legacy:"Regulus' Arrow",official:"https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=22322&ope=2&request_locale=en",catalog:"https://ygoprodeck.com/card/regulus-arrow-15414/"},
 "Empire of Endymion":{legacy:"Endymion Empire",official:"https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=22321&ope=2&request_locale=en",catalog:"https://ygoprodeck.com/card/endymion-empire-15416"}
});
export function resolveEventDeck(record,catalog){
 const names=new Set(catalog.map(c=>c.name));const aliasesUsed=[];
 const resolvedList=record.list.split("\n").map(line=>{const m=line.match(/^(\d+\s+)(.+)$/);if(!m||names.has(m[2])||!Object.hasOwn(eventNameAliases,m[2]))return line;const alias=eventNameAliases[m[2]];if(!names.has(alias.legacy))return line;aliasesUsed.push({official:m[2],catalog:alias.legacy});return m[1]+alias.legacy;}).join("\n");
 const p=parseNamedDeck(resolvedList,catalog);const sizes=["main","extra","side"].map(z=>p.deck[z].length);
 const map=new Map(catalog.map(c=>[c.id,c]));const check=structuralCheck(p.deck,map,record.format||"TCG");
 const errors=[...p.invalid,...check.issues,...check.unknown.map(id=>"Unknown "+id)];if(sizes.some((n,i)=>n!==record.expected[i]))errors.push("Published counts differ from resolved counts: "+sizes.join("/"));
 return {...record,deck:p.deck,ready:errors.length===0,errors,aliasesUsed};
}

export function eventKey(r){return [r.format,r.date,r.placement,r.scope].join(":");}
export function eventLink(r){return ({Genesys:"/genesys-deck-builder/",GOAT:"/goat-deck-builder/",Edison:"/edison-format/"}[r.format]||"/deck-builder/")+"?event="+encodeURIComponent(eventKey(r));}
export function selectedEvent(format,key){return [...eventDecks,...historicalDecks].find(r=>r.format===format&&eventKey(r)===key)||null;}

// Separate source-attributed historical references; original modern tournament list remains unchanged.
export const historicalDecks=[
  {
    "scope": "chaos-turbo",
    "format": "GOAT",
    "event": "LCQ 2026.3 — Joker88",
    "date": "2026-10-11",
    "placement": 1,
    "source": "https://beta.goatformat.com/decks/a7cbd3d5-2c1f-4103-b343-084fb8acbb83",
    "sourceLabel": "Goat Format tournament record",
    "expected": [
      40,
      15,
      15
    ],
    "list": "Main Deck:\n1 Black Luster Soldier - Envoy of the Beginning\n1 Breaker the Magical Warrior\n2 Chaos Sorcerer\n2 Dekoichi the Battlechanted Locomotive\n3 Gravekeeper's Spy\n2 Magician of Faith\n2 Night Assailant\n1 Sangan\n1 Sinister Serpent\n3 Thunder Dragon\n1 Tribe-Infecting Virus\n1 Tsukuyomi\n1 Book of Moon\n1 Card Destruction\n1 Delinquent Duo\n1 Graceful Charity\n1 Heavy Storm\n1 Mystical Space Typhoon\n2 Nobleman of Crossout\n1 Pot of Greed\n1 Snatch Steal\n3 Jar of Greed\n1 Mirror Force\n2 Raigeki Break\n1 Ring of Destruction\n1 Torrential Tribute\n2 Trap Dustshoot\nExtra Deck:\n2 Dark Balter the Terrible\n1 Dark Blade the Dragon Knight\n1 Dark Flare Knight\n1 Dragoness the Wicked Knight\n1 Fiend Skull Dragon\n1 King Dragun\n1 Ojama King\n1 Reaper on the Nightmare\n2 Ryu Senshi\n1 The Last Warrior from Another Planet\n3 Thousand-Eyes Restrict\nSide Deck:\n1 Tsukuyomi\n1 Zombyra the Dark\n2 Metamorphosis\n2 Mind Control\n2 Mystik Wok\n2 Scapegoat\n1 Raigeki Break\n2 Sakuretsu Armor\n2 Solemn Judgment"
  },
  {
    "scope": "quickdraw-dandywarrior",
    "format": "Edison",
    "event": "SJC Edison 2010 — Jeff Jones (community transcription)",
    "date": "2010-04-25",
    "placement": 1,
    "source": "https://yugioh.fandom.com/wiki/Shonen_Jump_Championship_Edison_2010",
    "sourceLabel": "Community decklist transcription",
    "sourceNote": "This particular community transcription has three Ryko and a 40/15/15 list; other records differ. Original registration has not been independently verified.",
    "expected": [
      40,
      15,
      15
    ],
    "list": "Main Deck:\n2 Caius the Shadow Monarch\n1 Card Trooper\n2 Dandylion\n1 Light and Darkness Dragon\n2 Lonefire Blossom\n1 Morphing Jar\n1 Night Assailant\n3 Ryko, Lightsworn Hunter\n1 Sangan\n2 Super-Nimble Mega Hamster\n1 Tytannial, Princess of Camellias\n2 Debris Dragon\n2 Quickdraw Synchron\n2 Book of Moon\n1 Brain Control\n1 Foolish Burial\n1 Heavy Storm\n1 Mystical Space Typhoon\n3 Pot of Avarice\n1 Bottomless Trap Hole\n1 Call of the Haunted\n2 Dimensional Prison\n2 Dust Tornado\n1 Mirror Force\n1 Solemn Judgment\n1 Starlight Road\n1 Torrential Tribute\nExtra Deck:\n1 Ally of Justice Catastor\n1 Ancient Fairy Dragon\n1 Black Rose Dragon\n1 Brionac, Dragon of the Ice Barrier\n2 Drill Warrior\n2 Iron Chain Dragon\n1 Junk Archer\n1 Nitro Warrior\n1 Red Dragon Archfiend\n3 Stardust Dragon\n1 Turbo Warrior\nSide Deck:\n2 Consecrated Light\n2 D.D. Crow\n2 Gottoms' Emergency Call\n2 My Body as a Shield\n2 Pulling the Rug\n2 Swallow Flip\n2 System Down\n1 Trap Hole"
  }
];
