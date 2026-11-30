import {slug} from "./routes.mjs";
import {cardStatNumber} from "./engine.mjs";
export const themeNote=scope=>({"buster-blader":"Buster Blader names and the Destruction Sword family.","d-d-d":"D/D and D/D/D archetype labels.","zombie":"Zombie-type monster pool, not a single archetype.","hero":"HERO family: Elemental, Destiny, Vision, Masked, Evil and Xtra HERO labels."})[scope]||"Exact API archetype label.";
export function matchesTheme(c,scope){
 const labels=[...new Set([c.archetype,...(Array.isArray(c.series)?c.series:[])].filter(x=>typeof x==="string"&&x))];
 const as=labels.map(slug),has=x=>as.includes(x);
 if(scope==="buster-blader")return has("buster-blader")||has("destruction-sword")||/\bbuster blader\b/i.test(c.name||"");
 if(scope==="d-d-d")return has("d-d")||has("d-d-d");
 if(scope==="hero")return ["hero","elemental-hero","destiny-hero","vision-hero","masked-hero","evil-hero","xtra-hero","contrast-hero"].some(has);
 if(scope==="zombie")return String(c.race).toLowerCase()==="zombie"&&/monster/i.test(c.type||"");
 return has(scope);
}
export const setKey=name=>slug(String(name).replace(/['’]/g,""));
// Exact catalog IDs reconciled against official English TCG database in run 46334869130 (2026-11-30).
// Membership does not establish printing codes, rarity, regional variants or manufacturer odds.
const officialMemberships={"alliance-insight":new Set([87640391]),"duelists-advance":new Set([76072561,12067160,49451215,75956913,2344618,74733322,48739627,37517035,1122030,74011784,483,36494597,63899196,9283801,36672909,62767644,99161253,35550352,61944066,34433770,61822419,97227123,23611122,60600821,96004535,23599634,59983249,95382988,22377092,58761791,85150300,19000848,45409943,71593652,18988396,44376395,71771004,7166709,43150717,70659412,6043161,33438265,79436874,6821579,32216688,78710386,5109321,19316241,93413793,74941992,336601,3606728,98349765])};
export function recordedSetMembership(c,scope){return c.sets.some(s=>setKey(s.name)===scope||slug(s.name)===scope);}
export function officialSetMembership(c,scope){return officialMemberships[scope]?.has(c.id)===true;}
export function matchesSet(c,scope){return recordedSetMembership(c,scope)||officialSetMembership(c,scope);}
export function deckDelta(a,b){const rows=[];for(const zone of ["main","extra","side"]){const counts=new Map();for(const id of a[zone])counts.set(id,(counts.get(id)||0)+1);for(const id of b[zone])counts.set(id,(counts.get(id)||0)-1);for(const [id,delta] of counts)if(delta)rows.push({zone,id,delta});}return rows;}
export function moveCopy(deck,from,to,id){if(from===to||!["main","extra","side"].includes(from)||!["main","extra","side"].includes(to)||!deck[from].includes(id)||deck[to].length>=500)return null;const d=structuredClone(deck);d[from].splice(d[from].indexOf(id),1);d[to].push(id);return d;}

// Numeric filters are inclusive; unknown stats are not treated as zero.
export function matchesAdvanced(c,f={}){
 const text=s=>String(s??"").trim().toLowerCase(),matches=(value,query)=>!text(query)||(String(query).startsWith("=")?String(value??"")===String(query).slice(1):text(value).includes(text(query)));
 if(!matches(c.race,f.race)||![c.archetype,...(Array.isArray(c.series)?c.series:[])].some(a=>matches(a,f.archetype)))return false;
 if(text(f.printing)&&!c.sets.some(s=>matches(s.name,f.printing)||(!String(f.printing).startsWith("=")&&matches(s.code,f.printing))))return false;
 if(text(f.rarity)&&!c.sets.some(s=>text(s.rarity)===text(f.rarity)))return false;
 if(text(f.printing)&&text(f.rarity)&&!c.sets.some(s=>(matches(s.name,f.printing)||(!String(f.printing).startsWith("=")&&matches(s.code,f.printing)))&&text(s.rarity)===text(f.rarity)))return false;
 for(const [field,min,max] of [["level",f.minLevel,f.maxLevel],["atk",f.minAtk,f.maxAtk],["def",f.minDef,f.maxDef]]){
  for(const [bound,cmp] of [[min,(n,x)=>n>=x],[max,(n,x)=>n<=x]]){if(bound===""||bound==null)continue;const x=Number(bound);if(!Number.isFinite(x)||x<0||!Number.isFinite(cardStatNumber(c,field))||!cmp(cardStatNumber(c,field),x))return false;}
 }
 return true;
}

 // Compact directory: count distinct card IDs, preserve exact catalog labels, no inferred release dates.
export function catalogDirectory(cards){
 const themes=new Map(),sets=new Map();
 const add=(map,name,id)=>{if(typeof name!=="string"||!name.trim())return;const ids=map.get(name)||new Set();ids.add(id);map.set(name,ids);};
 for(const c of cards){for(const a of new Set([c.archetype,...(Array.isArray(c.series)?c.series:[])]))add(themes,a,c.id);for(const p of c.sets||[])add(sets,p.name,c.id);}
 const rows=m=>[...m].map(([name,ids])=>({name,count:ids.size})).sort((a,b)=>a.name.localeCompare(b.name,"en"));
 return {schema:1,archetypes:rows(themes),sets:rows(sets)};
}
