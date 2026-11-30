import {setKey} from "./catalog.mjs";
// Factual English TCG set-code and rarity corrections, 2026-11-30.
// Identity: official database audit 46334869130 and 46335510860.
// Code/rarity cross-reference: https://yugipwn.com/sets/duelists-advance/
// Official rarity reference: https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&pid=2000001497000&rp=99999
// ALIN-EN099: https://ftp.yugipedia.com/wiki/ALIN-EN099 and https://tcg.directory/card/629491/migratory-zereort
// No prices, prose, images, odds, or blanket rights claim.
const duadIds=[76072561,12067160,49451215,75956913,2344618,74733322,48739627,37517035,1122030,74011784,483,36494597,63899196,9283801,36672909,62767644,99161253,35550352,61944066,98349765,34433770,61822419,97227123,23611122,60600821,96004535,23599634,59983249,95382988,22377092,58761791,85150300,19000848,45409943,71593652,18988396,44376395,71771004,7166709,43150717,70659412,6043161,33438265,79436874,6821579,32216688,78710386,5109321,19316241,93413793,74941992,336601,3606728];
const duadRarities=["SE+STAR","SE+STAR","C","SR","C","SE+STAR","C","C","C","UR+STAR","SR","C","C","SR","C","C","SR","C","C","C","UR+STAR","SR","C","C","C","C","C","SR","C","UR+STAR","C","C","C","SR","C","C","C","SR","C","C","C","SR","SR","SR","UR+STAR","UR+STAR","SR","SE+STAR","SR","C","C","C","STAR"];
const labels={C:"Common",SR:"Super Rare",UR:"Ultra Rare",SE:"Secret Rare",STAR:"Starlight Rare"};
export const printingCorrections=Object.freeze([...duadIds.flatMap((id,i)=>duadRarities[i].split("+").map(r=>({id,name:"Duelist's Advance",code:"DUAD-EN"+String(i+49).padStart(3,"0"),rarity:labels[r]}))),{id:87640391,name:"Alliance Insight",code:"ALIN-EN099",rarity:"Common"}]);
export function applyPrintingCorrections(cards,{strict=false}={}){
 const byId=new Map(cards.map(c=>[c.id,c])),names=new Map();for(const c of cards)for(const p of c.sets||[])if(!names.has(setKey(p.name)))names.set(setKey(p.name),p.name);
 let added=0;const missing=[];
 for(const {id,name,code,rarity} of printingCorrections){const c=byId.get(id);if(!c){missing.push(id);continue;}const key=setKey(name),label=names.get(key)||name;if(!Array.isArray(c.sets))throw Error("Invalid printing catalog "+id);
  if(c.sets.some(p=>setKey(p.name)===key&&p.code===code&&p.rarity===rarity))continue;
  c.sets.push({name:label,code,rarity});added++;
 }
 if(strict&&missing.length)throw Error("Missing verified printing IDs: "+[...new Set(missing)].join(", "));
 return {added,missing:[...new Set(missing)]};
}
