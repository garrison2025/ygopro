import {matchesTheme} from "./catalog.mjs";
import {counts,isExtra,exportYDK,rng,shuffled,constructionKey} from "./engine.mjs";
import {inspectDeck} from "./rules.mjs";
import {routes} from "./routes.mjs";
// Original editable practice priorities, not copied tournament lists or a win-rate model.
export const coreNames=Object.freeze({
 "artmage":["Medius the Pure","Artmage Academic Arcane Arts Acropolis","Artmage Movement -Pedigree-","Artmage Graflare","Artmage Power Patron"],
 "buster-blader":["Buster Blader","Buster Whelp of the Destruction Swordsman","Destruction Sword Memories","Prologue of the Destruction Swordsman","Dragon Buster Destruction Sword"],
 "chaos":["Chaos Space","Black Dragon Collapserpent","White Dragon Wyverburster","Chaos Dragon Levianeer","The Chaos Creator"],
 "d-d-d":["D/D Savant Kepler","D/D Savant Copernicus","D/D Swirl Slime","D/D Gryphon","Dark Contract with the Gate"],
 "darklord":["Darklord Ixchel","Darklord Nasten","Darklord Superbia","Banishment of the Darklords","Darklord Contact"],
 "doomz":["DoomZ VII Seven - Elara","DoomZ XII Twelve - Drastrius","DoomZ Destruction"],
 "dracotail":["Dracotail Faimena","Dracotail Lukias","Dracotail Mululu","Dracotail Urgula","Dracotail Sting","Dracotail Flame"],
 "enneacraft":["Enneacraft - Reverth","Enneacraft - Release","Enneacraft - Rebirth"],
 "exodia":["Exodia the Forbidden One","Right Arm of the Forbidden One","Left Arm of the Forbidden One","Right Leg of the Forbidden One","Left Leg of the Forbidden One","Sangan"],
 "gagaga":["Gagaga Magician","Gagaga Girl","Gagaga Sister","Gagaga Revenge","Onomatopaira"],
 "gladiator-beast":["Gladiator Beast Augustus","Gladiator Beast Bestiari","Gladiator Beast Andal","Gladiator Beast Attorix","Gladiator Beast United","Test Tiger"],
 "hecahands":["Hecahands Ibel","Hecahands Yadel","Hecahands Xeno"],
 "infernity":["Infernity Archfiend","Infernity Necromancer","Infernity Launcher","Infernity Mirage","Infernity Barrier"],
 "kewl-tune":["Kewl Tune Cue","Kewl Tune Clip","Kewl Tune Mix","Kewl Tune Synchro"],
 "magnet-warrior":["Alpha The Electromagnet Warrior","Beta The Electromagnet Warrior","Gamma The Electromagnet Warrior","Delta The Magnet Warrior","Magnet Induction"],
 "mitsurugi":["Mitsurugi no Mikoto, Saji","Mitsurugi no Mikoto, Kusanagi","Mitsurugi no Mikoto, Aramasa","Mitsurugi Ritual","Mitsurugi Prayers"],
 "predaplant":["Predaplant Ophrys Scorpio","Predaplant Darlingtonia Cobra","Predaplant Byblisp","Predaplant Bufolicula","Predapractice"],
 "radiant-typhoon":["Radiant Typhoon Chant","Radiant Typhoon Vision","Mystical Space Typhoon"],
 "shining-sarcophagus":["Shining Sarcophagus","Gandora-G the Dragon of Destruction","Silent Magician Zero","Silent Swordsman Zero","Tricolore Gadget"],
 "six-samurai":["Legendary Six Samurai - Kageki","Legendary Six Samurai - Kizan","Kagemusha of the Six Samurai","Shien's Smoke Signal","Six Samurai United"],
 "yummy":["Cupsy ☆ Yummy","Cooky ☆ Yummy","Lollipo ☆ Yummy","Yummy☆Surprise"],
 "blue-eyes":["Sage with Eyes of Blue","Blue-Eyes White Dragon","The White Stone of Ancients","Bingo Machine, Go!!!","Melody of Awakening Dragon"],
 "dark-magician":["Magician's Rod","Dark Magician","Magicians' Souls","Illusion of Chaos","Soul Servant","Dark Magical Circle","Eternal Soul"],
 "ancient-gear":["Ancient Gear Wyvern","Ancient Gear Fortress","Ancient Gear Catapult","Ancient Gear Fusion"],
 "branded":["Aluber the Jester of Despia","Fallen of Albaz","Branded Fusion","Branded Opening","Branded in Red"],
 "cyber-dragon":["Cyber Dragon Core","Cyber Dragon","Cyber Dragon Herz","Cyber Emergency","Cyber Repair Plant"],
 "crystal-beast":["Crystal Beast Sapphire Pegasus","Rainbow Bridge","Crystal Bond","Awakening of the Crystal Ultimates"],
 "dragonmaid":["Parlor Dragonmaid","Kitchen Dragonmaid","Chamber Dragonmaid","Dragonmaid Hospitality","Dragonmaid Changeover"],
 "exosister":["Exosister Martha","Exosister Elis","Exosister Stella","Exosister Pax","Exosister Returnia"],
 "hero":["Elemental HERO Stratos","Vision HERO Faris","Vision HERO Increase","Vision HERO Vyon","Elemental HERO Shadow Mist","Destiny HERO - Malicious","A Hero Lives","E - Emergency Call","Mask Change"],
 "lightsworn":["Raiden, Hand of the Lightsworn","Lumina, Lightsworn Summoner","Charge of the Light Brigade","Solar Recharge"],
 "lunalight":["Lunalight Kaleido Chick","Lunalight Tiger","Lunalight Yellow Marten","Lunalight Perfume"],
 "purrely":["Purrely","Purrelyly","My Friend Purrely","Purrely Pretty Memory","Purrely Delicious Memory","Purrely Happy Memory","Purrely Sleepy Memory"],
 "raidraptor":["Raidraptor - Tribute Lanius","Raidraptor - Vanishing Lanius","Raidraptor - Mimicry Lanius","Raidraptor - Fuzzy Lanius","Raidraptor - Bloom Vulture"],
 "sky-striker":["Sky Striker Ace - Raye","Sky Striker Ace - Roze","Sky Striker Mobilize - Engage!","Sky Striker Mecha - Widow Anchor","Sky Striker Mecha - Shark Cannon"],
 "traptrix":["Traptrix Myrmeleo","Traptrix Mantis","Traptrix Pudica","Traptrix Arachnocampa","Traptrip Garden","Holeutea"],
 "toon":["Toon Kingdom","Toon Bookmark","Toon Table of Contents","Toon Page-Flip","Toon Black Luster Soldier"],
 "witchcrafter":["Witchcrafter Schmietta","Witchcrafter Pittore","Witchcrafter Genni","Witchcrafter Creation","Witchcrafter Holiday"],
 "yubel":["Spirit of Yubel","Samsara D Lotus","Gruesome Grave Squirmer","Nightmare Throne","Nightmare Pain","Yubel"],
 "zombie":["Uni-Zombie","Shiranui Solitaire","Mezuki","Gozuki","Zombie World","Necroworld Banshee","Doomking Balerdroch"]
});
const supportNames=["Ash Blossom & Joyous Spring","Effect Veiler","Ghost Belle & Haunted Mansion","Ghost Ogre & Snow Rabbit","Droll & Lock Bird","Nibiru, the Primal Being","D.D. Crow","Skull Meister","Battle Fader","Swift Scarecrow","Book of Moon","Mystical Space Typhoon","Cosmic Cyclone","Twin Twisters","Raigeki","Dark Hole","Harpie's Feather Duster","Monster Reborn","Foolish Burial","Upstart Goblin","Enemy Controller","Forbidden Chalice","Forbidden Droplet","Infinite Impermanence","Solemn Judgment","Solemn Strike","Torrential Tribute","Compulsory Evacuation Device","Bottomless Trap Hole","Lost Wind","Breakthrough Skill","Threatening Roar","Mirror Force","Dimensional Prison"];
function limit(c,local){const ban=local?local[c.id]:c.ban?.ban_tcg;return ({Forbidden:0,Limited:1,"Semi-Limited":2})[ban]??(!ban||ban==="Unlimited"||ban==="Unrestricted"?3:0);}
const eligible=(c,local)=>Number.isSafeInteger(c.id)&&c.id>0&&c.id<=99999999&&/Monster|Spell Card|Trap Card/i.test(c.type)&&!/Token|Skill Card/i.test(c.type)&&limit(c,local)>0;
export function starterFor(scope,catalog,formatData,seed=null,options={}){
 const size=options.size??40,target=options.themeTarget??30,owned=options.owned??null,local=formatData?.formats?.TCG?.localRestrictions;
 if(!Number.isInteger(size)||size<40||size>60||!Number.isInteger(target)||target<1||target>size)throw Error("Choose 40–60 Main Deck cards and a theme target within that size.");
 const cap=c=>Math.min(limit(c,local),owned===null?3:owned[c.id]===true?1:Number.isSafeInteger(owned[c.id])?Math.max(0,owned[c.id]):0);
 if(seed!==null&&(!Number.isSafeInteger(seed)||seed<0||seed>4294967295))throw Error("Use a seed from 0 to 4294967295.");
 const random=seed===null?null:rng(seed),order=rows=>random?shuffled(rows,random):rows;
 const pool=new Set(formatData?.formats?.TCG?.ids||[]),cards=catalog.filter(c=>pool.has(c.id)&&eligible(c,local)&&cap(c)>0),map=new Map(cards.map(c=>[c.id,c]));
 const theme=cards.filter(c=>matchesTheme(c,scope)).sort((a,b)=>a.name.localeCompare(b.name,"en")||a.id-b.id);
 const mainTheme=order(theme.filter(c=>!isExtra(c))),extraTheme=order(theme.filter(isExtra));
 const priorities=(coreNames[scope]||[]).map(n=>cards.find(c=>c.name===n)).filter(c=>c&&!isExtra(c));
 // Exact-name candidates that do not exist in the active snapshot are omitted, never invented.
 const namedPriorityCount=priorities.length;
 if(!priorities.length){for(const c of mainTheme.filter(c=>/Spell Card/i.test(c.type)).slice(0,3))priorities.push(c);if(!priorities.length&&mainTheme.length)priorities.push(mainTheme[0]);}
 const byName=new Map(cards.map(c=>[c.name,c]));
 const support=order(supportNames.map(n=>byName.get(n)).filter(c=>c&&!isExtra(c)&&!matchesTheme(c,scope)));
 const deck={main:[],extra:[],side:[]},used=new Map(),usedNames=new Map();
 function add(c,z){if(!c||used.get(c.id)>=cap(c)||deck[z].length>=(z==="main"?size:15))return false;const key=constructionKey(c,c.id);if((usedNames.get(key)||0)>=3)return false;deck[z].push(c.id);usedNames.set(key,(usedNames.get(key)||0)+1);used.set(c.id,(used.get(c.id)||0)+1);return true;}
 // Prioritize available named core cards in the unseeded editable template, while preserving strict copy and collection limits.
 if(seed===null)for(let round=0;round<2;round++)for(const c of priorities)if(deck.main.length<Math.min(target,18))add(c,"main");
 // Honor the requested theme-copy target before filling with generic support. Do not infer combo synergy.
 for(let round=0;round<3;round++)for(const c of mainTheme)if(deck.main.filter(id=>matchesTheme(map.get(id),scope)).length<target)add(c,"main");
 for(const c of support)if(deck.main.length<size)add(c,"main");
 for(let round=0;round<3;round++)for(const c of [...mainTheme,...support])if(deck.main.length<size)add(c,"main");
 for(const c of extraTheme)add(c,"extra");
 const check=inspectDeck(deck,map,"TCG",formatData);
 const themed=deck.main.filter(id=>matchesTheme(map.get(id),scope)).length+deck.extra.filter(id=>matchesTheme(map.get(id),scope)).length;
 if(deck.main.length!==size||!themed||check.issues.length||check.unknown.length)return {scope,ready:false,reason:"Insufficient eligible copies or failed snapshot checks; reduce size, adjust theme or disable owned-only mode.",mainTheme:mainTheme.length,extraTheme:extraTheme.length};
 return {scope,ready:true,kind:"generated-practice",format:"TCG",deck,themeCopies:themed,themeMain:deck.main.filter(id=>matchesTheme(map.get(id),scope)).length,themePool:theme.length,priorityBasis:namedPriorityCount?"named-candidates":"theme-fallback",priorityCore:priorities.filter(c=>deck.main.includes(c.id)).map(c=>c.id),themeTarget:target,themeTargetMet:deck.main.filter(id=>matchesTheme(map.get(id),scope)).length>=target,checkedAgainst:local?"TCG pool and selected local restrictions":"bundled API TCG pool and restriction snapshot",competitiveReviewed:false,...(seed!==null?{seed}:{})};
}
export function generateStarters(catalog,data){return routes.filter(r=>r.kind==="theme").map(r=>starterFor(r.scope,catalog,data));}
export function namedDeck(deck,cards){return Object.fromEntries(["main","extra","side"].map(z=>[z,[...counts(deck[z])].map(([id,n])=>({id,n,name:cards.get(id)?.name||"#"+id}))]));}
