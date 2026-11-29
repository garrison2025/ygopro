import {parseNamedDeck,structuralCheck,counts} from "./engine.mjs";
const source="https://yugiohblog.konami.com/2026/ycs/ycs-orlando-advanced-main-event-top-32-deck-lists/";
export const eventDecks=[
{scope:"radiant-typhoon",event:"YCS Orlando Advanced",date:"2026-11-08",placement:7,source,expected:[40,15,15],list:`Main Deck:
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
{scope:"sky-striker",event:"YCS Orlando Advanced",date:"2026-11-08",placement:12,source,expected:[41,15,15],list:`Main Deck:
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
3 Pot of Sloth`}
];
export function resolveEventDeck(record,catalog){
 const p=parseNamedDeck(record.list,catalog);const sizes=["main","extra","side"].map(z=>p.deck[z].length);
 const map=new Map(catalog.map(c=>[c.id,c]));const check=structuralCheck(p.deck,map,"TCG");
 const errors=[...p.invalid,...check.issues,...check.unknown.map(id=>"Unknown "+id)];if(sizes.some((n,i)=>n!==record.expected[i]))errors.push("Published counts differ from resolved counts: "+sizes.join("/"));
 return {...record,deck:p.deck,ready:errors.length===0,errors};
}
