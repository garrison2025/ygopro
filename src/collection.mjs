import {setKey,officialSetMembership} from "./catalog.mjs";
import {printPool,rarityCounts} from "./playtest.mjs";
// Verified identity-count differences; retain raw checklist rows and local ownership.
export function setReferenceComparison(key,rows){
 const ids=new Set(rows.map(x=>x.id)),notes=[];let count=ids.size;
 if(key==="legendary-modern-decks-2026"&&rows.some(x=>x.id===52340445&&x.code==="L26D-ENS36")){count--;notes.push("The English card database excludes the separately recorded Sky Striker Ace Token (L26D-ENS36). The token remains in the physical-product checklist.");}
 if(key==="retro-pack-2"&&ids.has(27911549)&&ids.has(27911550)){count--;notes.push("Parasite Paracide has two catalog identities (27911549 and 27911550), but is one card name in the official English list. Both identities remain available in the collection.");}
 return {referenceComparableCards:count,referenceNote:notes.join(" ")};
}
export function setSummary(cards,key,owned={}){
 const prints=printPool(cards,key),recorded=new Set(prints.map(x=>x.id)),membership=cards.filter(c=>officialSetMembership(c,key)&&!recorded.has(c.id)).map(c=>({id:c.id,code:"",rarity:"Unverified — official membership only",membershipOnly:true}));const rows=[...prints,...membership],ids=[...new Set(rows.map(x=>x.id))];return {...setReferenceComparison(key,rows),cards:ids.length,recordedCards:recorded.size,membershipOnly:membership.length,printings:prints.length,owned:ids.filter(id=>owned[id]===true||Number.isSafeInteger(owned[id])&&owned[id]>0).length,rarities:rarityCounts(prints),rows};
}
export function checklistCSV(rows,cards,owned={}){
 const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return [["Card ID","Name","Printing code","Rarity","Owned"],...rows.map(x=>[x.id,cards.get(x.id)?.name||"#"+x.id,x.code,x.rarity,(owned[x.id]===true||Number.isSafeInteger(owned[x.id])&&owned[x.id]>0)?"Yes":"No"])].map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n";
}
export function selectPrints(card,key=""){return card.sets.filter(s=>!key||setKey(s.name)===key);}

 // North American and European official product pages; pack shape is not a probability table.
const products=Object.freeze({
 "battles-of-legend-glorious-gallery":{kind:"booster",officialDatabaseSize:146,size:5,slots:"ultra4secret1",shape:"4 Ultra Rare cards and 1 Secret Rare card",region:"European",source:"https://www.yugioh-card.com/eu/product/battles-of-legend-glorious-gallery/"},
 "maze-of-muertos":{kind:"booster",officialDatabaseSize:126,size:7,slots:"rare6foil1",shape:"6 Rare cards and 1 foil card",region:"European",source:"https://www.yugioh-card.com/eu/product/maze-of-muertos/"},
 "retro-pack-2":{kind:"booster",size:9,setSize:101,shape:"2025 re-release: 9 cards per pack, 4 packs per box; foil rate doubled relative to 2009, absolute odds unpublished",source:"https://www.yugioh-card.com/en/products/rp02_2025/"},
 "burst-protocol":{kind:"booster",setSize:100,officialDatabaseSize:101,source:"https://www.yugioh-card.com/en/products/bpro/"},
 "chaos-origins":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/cori/"},
 "beyond-the-brave":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/betb/"},
 "alliance-insight":{kind:"booster",setSize:101,source:"https://www.yugioh-card.com/en/products/alin/"},
 "duelists-advance":{kind:"booster",setSize:100,officialDatabaseSize:101,shape:"100 base cards plus one special Starlight-only card",source:"https://www.yugioh-card.com/en/products/duad/"},
 "doom-of-dimensions":{kind:"booster",setSize:100,officialDatabaseSize:101,source:"https://www.yugioh-card.com/en/products/dood/"},
 "blazing-dominion":{kind:"booster",setSize:100,officialDatabaseSize:101,source:"https://www.yugioh-card.com/en/products/blzd/"},
 "justice-hunters":{kind:"booster",size:7,slots:"rare6foil1",setSize:60,shape:"6 Rare cards and 1 foil card",source:"https://www.yugioh-card.com/en/products/jush/"},
 "phantom-revenge":{kind:"booster",size:7,slots:"rare6foil1",setSize:60,shape:"6 Rare cards and 1 foil card",source:"https://www.yugioh-card.com/en/products/phre/"},
 "legendary-arc-v-decks":{kind:"preconstructed",officialDatabaseSize:106,shape:"Three ready-to-play decks; each has 55 base cards",source:"https://www.yugioh-card.com/en/products/lavd/"},
 "legendary-modern-decks-2026":{kind:"preconstructed",officialDatabaseSize:107,shape:"Three ready-to-play decks; each has 55 base cards plus a bonus card",source:"https://www.yugioh-card.com/en/products/l26d/"},
 "the-chronicles-deck-spirit-charmers-all-foil-edition":{kind:"preconstructed",officialDatabaseSize:50,shape:"50 base cards and one bonus foil card",source:"https://www.yugioh-card.com/en/products/ch02/"}
});
export function productInfo(key){return Object.hasOwn(products,key)?products[key]:null;}
export function canSimulateProduct(key){return productInfo(key)?.kind!=="preconstructed";}

// Official published dates; English database date is not a claim for every region.
const releases=Object.freeze({
  "alliance-insight": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-05-02",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001460000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-05-01",
      "source": "https://www.yugioh-card.com/eu/product/alliance-insight"
    }
  ],
  "battles-of-legend-glorious-gallery": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-06-05",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001637000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-06-04",
      "source": "https://www.yugioh-card.com/eu/product/battles-of-legend-glorious-gallery"
    }
  ],
  "beyond-the-brave": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-10-09",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001695000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-10-08",
      "source": "https://www.yugioh-card.com/eu/product/beyond-the-brave"
    }
  ],
  "blazing-dominion": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-05-08",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001614000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-05-07",
      "source": "https://www.yugioh-card.com/eu/product/blazing-dominion"
    }
  ],
  "burst-protocol": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-02-06",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001574000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-02-05",
      "source": "https://www.yugioh-card.com/eu/product/burst-protocol"
    }
  ],
  "chaos-origins": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-07-03",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001657000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-07-02",
      "source": "https://www.yugioh-card.com/eu/product/chaos-origins"
    }
  ],
  "doom-of-dimensions": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-09-26",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001528000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-09-25",
      "source": "https://www.yugioh-card.com/eu/product/doom-of-dimensions"
    }
  ],
  "duelists-advance": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-07-04",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001497000"
    }
  ],
  "justice-hunters": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-08-01",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001512000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-07-31",
      "source": "https://www.yugioh-card.com/eu/product/justice-hunters"
    }
  ],
  "legendary-arc-v-decks": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-08-07",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001679000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-08-06",
      "source": "https://www.yugioh-card.com/eu/product/legendary-arc-v-decks"
    }
  ],
  "legendary-modern-decks-2026": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-03-13",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001598000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-04-23",
      "source": "https://www.yugioh-card.com/eu/product/sky-strikers-x-sabers-mitsurugi"
    }
  ],
  "maze-of-muertos": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-02-20",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001596000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-02-19",
      "source": "https://www.yugioh-card.com/eu/product/maze-of-muertos"
    }
  ],
  "phantom-revenge": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-12-05",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001557000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-12-04",
      "source": "https://www.yugioh-card.com/eu/product/phantom-revenge"
    }
  ],
  "retro-pack-2": [
    {
      "region": "TCG English database",
      "edition": "2009 original",
      "date": "2009-07-28",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=11108002"
    },
    {
      "region": "European TCG product page",
      "edition": "2025 re-release",
      "date": "2025-11-27",
      "source": "https://www.yugioh-card.com/eu/product/retro-pack-2"
    }
  ],
  "the-chronicles-deck-spirit-charmers-all-foil-edition": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-01-23",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001588000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-01-22",
      "source": "https://www.yugioh-card.com/eu/product/the-chronicles-deck-spirit-charmers-all-foil-edition"
    }
  ]
});
export const productReleases=scope=>releases[scope]||[];

 // Physical product facts; bonuses and tokens are not tournament deck cards.
const l26dSource="https://yugioh.fandom.com/wiki/Set_Card_Lists:Legendary_Modern_Decks_2026_(TCG-EN)";
export const productRecipes=Object.freeze([
 {id:"l26d-mitsurugi",name:"Mitsurugi",source:l26dSource,expected:[40,15],token:0,main:[
 [1,"Manju of the Ten Thousand Hands"],[3,"Ash Blossom & Joyous Spring"],[1,"Night Sword Serpent"],[1,"Mitsurugi no Mikoto, Kusanagi"],[3,"Mitsurugi no Mikoto, Saji"],[3,"Mitsurugi no Mikoto, Aramasa"],[1,"Mitsurugi no Miko, Wousu"],[3,"Ame no Murakumo no Mitsurugi"],[1,"Futsu no Mitama no Mitsurugi"],[1,"Ame no Habakiri no Mitsurugi"],[3,"Pre-Preparation of Rites"],[3,"Pot of Extravagance"],[3,"Forbidden Droplet"],[3,"Mitsurugi Prayers"],[2,"Mitsurugi Ritual"],[1,"Mitsurugi Mirror"],[1,"Mitsurugi Magatama"],[1,"Mitsurugi Sacred Boundary"],[3,"Infinite Impermanence"],[1,"Mitsurugi Great Purification"],[1,"Mitsurugi Tempest"]],extra:[[1,"Evilswarm Exciton Knight"],[1,"Tornado Dragon"],[1,"Number 41: Bagooska the Terribly Tired Tapir"],[1,"Number 90: Galaxy-Eyes Photon Lord"],[1,"Number 60: Dugares the Timeless"],[1,"Light Dragon @Ignister"],[1,"Super Starslayer TY-PHON - Sky Crisis"],[2,"I:P Masquerena"],[2,"Dharc the Dark Charmer, Gloomy"],[2,"Dyna Mondo"],[2,"S:P Little Knight"]]},
 {id:"l26d-sky-striker",name:"Sky Striker",source:"https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=e84d2958bafe8b6a3e9bbf33bdfb86a1&dno=310&request_locale=en",expected:[40,14],token:1,main:[
 [3,"Sky Striker Ace - Raye"],[2,"Sky Striker Ace - Roze"],[1,"Sky Striker Mecha - Adil Saber"],[2,"Nibiru, the Primal Being"],[3,"Raigeki"],[1,"Harpie's Feather Duster"],[3,"Upstart Goblin"],[1,"Reinforcement of the Army"],[1,"Called by the Grave"],[1,"Sky Striker Maneuver - Jamming Waves!"],[3,"Sky Striker Mobilize - Engage!"],[2,"Sky Striker Maneuver - Afterburners!"],[1,"Sky Striker Mecha - Hornet Drones"],[3,"Sky Striker Mecha - Widow Anchor"],[1,"Sky Striker Mecha - Eagle Booster"],[1,"Sky Striker Mecha - Shark Cannon"],[1,"Sky Striker Mecharmory - Hercules Base"],[1,"Sky Striker Mecha Modules - Multirole"],[1,"Sky Striker Airspace - Area Zero"],[2,"Lightning Storm"],[1,"Triple Tactics Talent"],[1,"Triple Tactics Thrust"],[3,"Sky Striker Mobilize - Linkage!"],[1,"Sky Striker Special Maneuver - Lemnisgate!"]],extra:[[2,"Sky Striker Ace - Kagari"],[2,"Sky Striker Ace - Shizuku"],[2,"Sky Striker Ace - Hayate"],[1,"Sky Striker Ace - Kaina"],[1,"Sky Striker Ace - Zeke"],[1,"Sky Striker Ace - Azalea"],[1,"Sky Striker Ace - Camellia"],[1,"Surgical Striker - S.P.E.C.T.R.A."],[1,"Combined Maneuver - Engage Zero!"],[1,"Sky Striker Ace = Zero"],[1,"Prototype Sky Striker Ace - Amatsu"]]},
 {id:"l26d-x-saber",name:"X-Saber",source:"https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=718429a2a1093a6b01319bc2afa47b2a&dno=2&request_locale=en",expected:[40,15],token:0,main:[[2,"X-Saber Bruno"],[1,"X-Saber Airbellum"],[1,"XX-Saber Darksoul"],[2,"X-Saber Pellina"],[3,"XX-Saber Faultroll"],[2,"XX-Saber Garsem"],[1,"X-Saber Palomuro"],[1,"X-Saber Pashuul"],[1,"Mulcharmy Fuwalos"],[3,"XX-Saber Boggart Knight"],[1,"XX-Saber Fulhelmknight"],[1,"Mulcharmy Meowls"],[1,"Mulcharmy Purulia"],[1,"XX-Saber Ragigura"],[1,"XX-Saber Emmersblade"],[1,"Pot of Prosperity"],[1,"Emergency Teleport"],[3,"Gottoms' Second Call"],[1,"Saber Slash"],[1,"Saber Combination"],[3,"Fire Formation - Tenki"],[1,"Small World"],[1,"Triple Tactics Talent"],[1,"Called by the Grave"],[1,"Triple Tactics Thrust"],[2,"Gottoms' Emergency Call"],[1,"Saber Hole"],[1,"Destructive Daruma Karma Cannon"]],extra:[[1,"Mist Wurm"],[1,"Naturia Barkion"],[1,"Naturia Beast"],[1,"Black Rose Moonlight Dragon"],[1,"Ravenous Crocodragon Archethys"],[1,"X-Saber Gottoms"],[1,"Cloudcastle"],[1,"Black Rose Dragon"],[1,"Swordsoul Supreme Sovereign - Chengying"],[1,"Trishula, Dragon of the Ice Barrier"],[1,"X-Saber Urbellum"],[1,"XX-Saber Gottoms"],[1,"Commander Souza, Swordmaster"],[1,"XX-Saber Hyunlei"],[1,"X-Saber Souza"]]}
]);
export function resolveProductRecipe(record,cards){
 const deck={main:[],extra:[],side:[]},errors=[],seen=new Set();if(!record)return {ready:false,deck,errors:["Unknown product recipe"]};
 const names=new Map();for(const c of cards){const v=names.get(c.name)||[];v.push(c);names.set(c.name,v);}
 for(const [i,z] of ["main","extra"].entries()){for(const [n,name] of record[z]){
  const found=names.get(name)||[];if(!Number.isInteger(n)||n<1||n>3||found.length!==1||seen.has(found[0]?.id)){errors.push(name+" (missing, ambiguous or repeated)");continue;}
  const c=found[0];if(/Token|Skill Card/i.test(c.type)||/Fusion|Synchro|Xyz|Link/i.test(c.type)!==(z==="extra")){errors.push(name+" (wrong card zone)");continue;}seen.add(c.id);deck[z].push(...Array(n).fill(c.id));
 }if(deck[z].length!==record.expected[i])errors.push(z+" expected "+record.expected[i]+", matched "+deck[z].length);}
 if(record.expected[0]+record.expected[1]+record.token!==55)errors.push("Base product count mismatch");
 return {...record,ready:!errors.length,deck,errors};
}

// Published package formats, not a release-specific printing inventory. The catalog lacks edition tags.
export const retroPackEditions=Object.freeze([
 {id:"2025",label:"2025 re-release",date:"2025-08-29",packs:4,size:9,baseCards:101,source:"https://www.yugioh-card.com/en/products/rp02_2025/",note:"Foil frequency is twice the original release; absolute odds and edition-tagged inventory are not available."},
 {id:"2009",label:"2009 original",date:"2009-08-04",packs:3,baseCards:100,source:"https://www.yugioh-card.com/en/products/past_products/rp02/",note:"Box included a separate regional variant: Green Baboon in North America; Gorz in Europe, Latin America and Oceania. Reference only; the catalog does not identify each original printing."}
]);
export function printingLanguage(code){const m=String(code||"").match(/-([A-Z]{2})\d{2,4}$/i);return m?m[1].toUpperCase():"";}
export function filterPrintLanguage(rows,language=""){return language?rows.filter(x=>printingLanguage(x.code)===language):rows;}
