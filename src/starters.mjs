import {matchesTheme} from "./catalog.mjs";
import {counts,isExtra,exportYDK,rng,shuffled,constructionKey} from "./engine.mjs";
import {inspectDeck} from "./rules.mjs";
import {routes} from "./routes.mjs";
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
 const byName=new Map(cards.map(c=>[c.name,c]));
 const support=order(supportNames.map(n=>byName.get(n)).filter(c=>c&&!isExtra(c)&&!matchesTheme(c,scope)));
 const deck={main:[],extra:[],side:[]},used=new Map(),usedNames=new Map();
 function add(c,z){if(!c||used.get(c.id)>=cap(c)||deck[z].length>=(z==="main"?size:15))return false;const key=constructionKey(c,c.id);if((usedNames.get(key)||0)>=3)return false;deck[z].push(c.id);usedNames.set(key,(usedNames.get(key)||0)+1);used.set(c.id,(used.get(c.id)||0)+1);return true;}
 // Honor the requested theme-copy target before filling with generic support. Do not infer combo synergy.
 for(let round=0;round<3;round++)for(const c of mainTheme)if(deck.main.length<target)add(c,"main");
 for(const c of support)if(deck.main.length<size)add(c,"main");
 for(let round=0;round<3;round++)for(const c of [...mainTheme,...support])if(deck.main.length<size)add(c,"main");
 for(const c of extraTheme)add(c,"extra");
 const check=inspectDeck(deck,map,"TCG",formatData);
 const themed=deck.main.filter(id=>matchesTheme(map.get(id),scope)).length+deck.extra.filter(id=>matchesTheme(map.get(id),scope)).length;
 if(deck.main.length!==size||!themed||check.issues.length||check.unknown.length)return {scope,ready:false,reason:"Insufficient eligible copies or failed snapshot checks; reduce size, adjust theme or disable owned-only mode.",mainTheme:mainTheme.length,extraTheme:extraTheme.length};
 return {scope,ready:true,kind:"generated-practice",format:"TCG",deck,themeCopies:themed,themeMain:deck.main.filter(id=>matchesTheme(map.get(id),scope)).length,themePool:theme.length,themeTarget:target,themeTargetMet:deck.main.filter(id=>matchesTheme(map.get(id),scope)).length>=target,checkedAgainst:local?"TCG pool and selected local restrictions":"bundled API TCG pool and restriction snapshot",competitiveReviewed:false,...(seed!==null?{seed}:{})};
}
export function generateStarters(catalog,data){return routes.filter(r=>r.kind==="theme").map(r=>starterFor(r.scope,catalog,data));}
export function namedDeck(deck,cards){return Object.fromEntries(["main","extra","side"].map(z=>[z,[...counts(deck[z])].map(([id,n])=>({id,n,name:cards.get(id)?.name||"#"+id}))]));}
