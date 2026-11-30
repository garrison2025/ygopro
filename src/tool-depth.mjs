import {counts,zones,atLeast} from "./engine.mjs";
import {matchesTheme} from "./catalog.mjs";
export function deckFacts(deck,cards,scope=""){
 const main=deck.main,all=zones.flatMap(z=>deck[z]),types={Monster:0,Spell:0,Trap:0,Other:0,Unknown:0};
 for(const id of main){const c=cards.get(id);const k=!c?"Unknown":/Monster/i.test(c.type)?"Monster":/Spell/i.test(c.type)?"Spell":/Trap/i.test(c.type)?"Trap":"Other";types[k]++;}
 const copies=counts(all),known=all.filter(id=>cards.has(id)).length,themeMain=scope?main.filter(id=>cards.has(id)&&matchesTheme(cards.get(id),scope)).length:null;
 return {main:main.length,extra:deck.extra.length,side:deck.side.length,unique:copies.size,known,total:all.length,types,overThree:[...copies].filter(([,n])=>n>3).length,themeMain,themeOpening:themeMain!==null&&main.length>=5?atLeast(main.length,themeMain,5):null};
}
export function referenceOverlap(deck,reference){
 const sections=Object.fromEntries(zones.map(z=>{const mine=counts(deck[z]),ref=counts(reference[z]);let shared=0;for(const [id,n] of ref)shared+=Math.min(n,mine.get(id)||0);return [z,{shared,reference:reference[z].length,current:deck[z].length}];}));
 const shared=zones.reduce((n,z)=>n+sections[z].shared,0),total=zones.reduce((n,z)=>n+sections[z].reference,0);
 return {sections,shared,total,fraction:total?shared/total:null};
}
export function lookupKey(v){return String(v??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[’‘']/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();}
export function matchesLookup(card,query,extraNames=[],localText=""){
 const raw=String(query??"").trim().toLowerCase(),q=lookupKey(raw);if(!raw)return true;
 const fields=[card.name,card.id,card.archetype,card.type,...(card.sets||[]).map(x=>x.code),...extraNames,localText];
 return fields.some(v=>String(v??"").toLowerCase().includes(raw)||(q&&lookupKey(v).includes(q)));
}
export function checkedAliases(catalog,records){const names=new Map();for(const c of catalog){const k=lookupKey(c.name);const ids=names.get(k)||new Set();ids.add(c.id);names.set(k,ids);}
 const out=new Map();for(const [official,{legacy}] of Object.entries(records)){const ids=new Set([...(names.get(lookupKey(official))||[]),...(names.get(lookupKey(legacy))||[])]);if(ids.size!==1)continue;const id=[...ids][0];out.set(id,[official,legacy]);}for(const {name,id} of printingAliasIds(catalog).values()){const current=out.get(id)||[];out.set(id,[...new Set([...current,name])]);}return out;
}
export function pageSlice(rows,requested=0,size=50){if(!Number.isSafeInteger(size)||size<1)throw Error("Invalid page size");const pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.max(0,Math.min(Number.isInteger(requested)?requested:0,pages-1));return {page,pages,total:rows.length,rows:rows.slice(page*size,(page+1)*size)};}

// English names independently cross-referenced by exact printing code, not fuzzy matching.
// https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&pid=2000001637000&request_locale=en&rp=99999
// https://www.yugiohcardguide.com/spoilers/battles-of-legend-glorious-gallery-booster-pack.html
export const printingNameAliases=Object.freeze({"Stellarnova Binding":"BLGG-EN020","Exstellarknight Constellar Ptolemy O7":"BLGG-EN018","El Shaddoll Meshachrer":"BLGG-EN022","Reeshaddoll Wendikuruhu":"BLGG-EN023","Thorns of Violet Poison":"BLGG-EN039","Empire of Endymion":"BLGG-EN043","Arrow of Regulus":"BLGG-EN044","Shadowreaver Knight 21":"BLGG-EN046","First Striker Advantage":"BLGG-EN048"});
export function printingAliasIds(cards){const result=new Map();for(const [name,code] of Object.entries(printingNameAliases)){const ids=[...new Set(cards.filter(c=>(c.sets||[]).some(s=>s.code===code)).map(c=>c.id))];if(ids.length===1)result.set(lookupKey(name),{name,id:ids[0],code});}return result;}
