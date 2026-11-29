import {rng,shuffled,packs} from "./engine.mjs";
import {setKey} from "./catalog.mjs";
export const boardZones=["pile","hand","field","grave","banished","extra"];
export function beginTest(deck,n,seed){if(!Number.isInteger(n)||n<0||n>6)throw Error("Opening hand must contain 0–6 cards.");const pile=shuffled(deck.main,rng(seed));return {pile,hand:pile.splice(0,n),field:[],grave:[],banished:[],extra:[...deck.extra]};}
export function moveCard(state,from,index,to){if(!boardZones.includes(from)||!boardZones.includes(to)||from===to||!Number.isInteger(index)||index<0||index>=state[from].length)return null;const next=structuredClone(state);next[to].push(next[from].splice(index,1)[0]);return next;}
export function shufflePile(state,seed){return {...structuredClone(state),pile:shuffled(state.pile,rng(seed))};}
export function printPool(catalog,key,rarity=""){if(!key)return catalog.map(c=>({id:c.id,rarity:"Unspecified",code:""}));const result=[],seen=new Set();for(const c of catalog)for(const s of c.sets){if(setKey(s.name)!==key||rarity&&(s.rarity||"Unspecified")!==rarity)continue;const row={id:c.id,rarity:s.rarity||"Unspecified",code:s.code||""};const k=JSON.stringify(row);if(!seen.has(k)){seen.add(k);result.push(row)}}return result;}
export function simulatePrints(pool,size,number,seed){return packs(pool,size,number,seed).map(batch=>batch.map(row=>({...row})));}
export function rarityCounts(rows){const m=new Map();for(const row of rows)m.set(row.rarity,(m.get(row.rarity)||0)+1);return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));}
