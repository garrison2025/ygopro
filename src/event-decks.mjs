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
{"scope":"witchcrafter","format":"Genesys","event":"YCS Orlando Genesys","date":"2026-11-08","placement":28,"source":"https://yugiohblog.konami.com/2026/ycs/ycs-orlando-genesys-main-event-top-32-deck-lists/","expected":[41,15,15],"list":"Main Deck:\n2 Genni, the Maid of Endymion\n1 Rilliona, the Magistus of Verre\n3 Ghost Ogre & Snow Rabbit\n1 Verre, the Maid of Endymion\n1 Witchcrafter Schmietta\n1 Witchcrafter Genni\n3 Skull Meister\n1 Crowley, the Gifted Magistus\n3 Fairy Tail - Luna\n1 Fairy Tail - Snow\n3 Regulus, the Prince of Endymion\n1 Fairy Tail - Matchgiru\n1 Genia of the Ring\n1 Zoroa, the Magistus of Flame\n1 Witchcrafter Haine\n1 Fairy Tail Ball\n3 Witchcrafter Creation\n1 Tails of the Fairy Tails\n1 Hey, Space Trunade!\n3 Verre Magic - Lacrima of Light\n1 Arrow of Regulus\n3 Empire of Endymion\n2 Spell Power Mastery\n1 Once Upon a Fairy Tail\n1 Magistus Invocation\nExtra Deck:\n1 Evilswarm Exciton Knight\n1 Castel, the Skyblaster Musketeer\n1 Magistus Chorozo\n1 Fairy Tail - Wiccat\n1 Teller of Fairy Tails\n1 Weaver of Fairy Tails\n1 Eclipse Twins\n1 Galaxy-Eyes Antimatter Dragon\n1 Zoroa, the Magistus Verethragna\n1 Witchcrafter Vice-Madame\n1 Rilliona, the Wondrous Magistus Witch Wardrobe\n1 Tornado Dragon\n1 Dark Ceruvim Irisfil\n1 Aiwass, the Magistus Spell Spirit\n1 Ninaruru, the Magistus Glass Goddess\nSide Deck:\n1 Witchcrafter Draping\n3 Forbidden Dress\n2 Final Bringer of the End Times\n3 Santa Claws\n3 Cosmic Cyclone\n3 Veidos the Eruption Dragon of Extinction"}
];
// Verified official English names versus legacy YGOPRODeck names.
// Apply only to dated tournament references, never fuzzy-match user input.
export const eventNameAliases=Object.freeze({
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
