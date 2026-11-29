import {slug} from "./routes.mjs";
export const themeNote=scope=>({"buster-blader":"Buster Blader names and the Destruction Sword family.","d-d-d":"D/D and D/D/D archetype labels.","zombie":"Zombie-type monster pool, not a single archetype."})[scope]||"Exact API archetype label.";
export function matchesTheme(c,scope){
 const a=slug(c.archetype||"");
 if(scope==="buster-blader")return a==="buster-blader"||a==="destruction-sword"||/\bbuster blader\b/i.test(c.name||"");
 if(scope==="d-d-d")return a==="d-d"||a==="d-d-d";
 if(scope==="zombie")return String(c.race).toLowerCase()==="zombie"&&/monster/i.test(c.type||"");
 return a===scope;
}
export const setKey=name=>slug(String(name).replace(/['’]/g,""));
export function matchesSet(c,scope){return c.sets.some(s=>setKey(s.name)===scope||slug(s.name)===scope);}
export function deckDelta(a,b){const rows=[];for(const zone of ["main","extra","side"]){const counts=new Map();for(const id of a[zone])counts.set(id,(counts.get(id)||0)+1);for(const id of b[zone])counts.set(id,(counts.get(id)||0)-1);for(const [id,delta] of counts)if(delta)rows.push({zone,id,delta});}return rows;}
export function moveCopy(deck,from,to,id){if(from===to||!["main","extra","side"].includes(from)||!["main","extra","side"].includes(to)||!deck[from].includes(id)||deck[to].length>=500)return null;const d=structuredClone(deck);d[from].splice(d[from].indexOf(id),1);d[to].push(id);return d;}

// Numeric filters are inclusive; unknown stats are not treated as zero.
export function matchesAdvanced(c,f={}){
 const text=s=>String(s??"").trim().toLowerCase(),matches=(value,query)=>!text(query)||text(value).includes(text(query));
 if(!matches(c.race,f.race)||!matches(c.archetype,f.archetype))return false;
 if(text(f.printing)&&!c.sets.some(s=>matches(s.name,f.printing)||matches(s.code,f.printing)))return false;
 if(text(f.rarity)&&!c.sets.some(s=>text(s.rarity)===text(f.rarity)))return false;
 if(text(f.printing)&&text(f.rarity)&&!c.sets.some(s=>(matches(s.name,f.printing)||matches(s.code,f.printing))&&text(s.rarity)===text(f.rarity)))return false;
 for(const [field,min,max] of [["level",f.minLevel,f.maxLevel],["atk",f.minAtk,f.maxAtk],["def",f.minDef,f.maxDef]]){
  for(const [bound,cmp] of [[min,(n,x)=>n>=x],[max,(n,x)=>n<=x]]){if(bound===""||bound==null)continue;const x=Number(bound);if(!Number.isFinite(x)||x<0||!Number.isFinite(c[field])||!cmp(c[field],x))return false;}
 }
 return true;
}
