import {rng,shuffled,packs} from "./engine.mjs";
import {setKey} from "./catalog.mjs";
export const boardZones=["pile","hand","field","grave","banished","extra"];
export function beginTest(deck,n,seed){if(!Number.isInteger(n)||n<0||n>6)throw Error("Opening hand must contain 0–6 cards.");const pile=shuffled(deck.main,rng(seed));return {pile,hand:pile.splice(0,n),field:[],grave:[],banished:[],extra:[...deck.extra]};}
export function moveCard(state,from,index,to){if(!boardZones.includes(from)||!boardZones.includes(to)||from===to||!Number.isInteger(index)||index<0||index>=state[from].length)return null;const next=structuredClone(state);next[to].push(next[from].splice(index,1)[0]);return next;}
export function shufflePile(state,seed){return {...structuredClone(state),pile:shuffled(state.pile,rng(seed))};}
export function printPool(catalog,key,rarity=""){if(!key)return catalog.map(c=>({id:c.id,rarity:"Unspecified",code:""}));const result=[],seen=new Set();for(const c of catalog)for(const s of c.sets){if(setKey(s.name)!==key||rarity&&(s.rarity||"Unspecified")!==rarity)continue;const row={id:c.id,rarity:s.rarity||"Unspecified",code:s.code||""};const k=JSON.stringify(row);if(!seen.has(k)){seen.add(k);result.push(row)}}return result;}
// Only the verified Retro Pack 2 duplicate name/code/rarity pair is collapsed.
export function trainingPrintPool(catalog,key,rarity=""){
 const rows=printPool(catalog,key,rarity);
 if(key!=="retro-pack-2")return rows;
 const canonical=new Map(),out=[];
 for(const row of rows){if(![27911549,27911550].includes(row.id)||!row.code||row.code.toUpperCase()!=="RP02-EN002"){out.push(row);continue;}
  const signature=row.code.toUpperCase()+"|"+row.rarity;
  const previous=canonical.get(signature);
  if(!previous){const copy={...row,variantIds:[row.id]};canonical.set(signature,copy);out.push(copy);}
  else{previous.variantIds.push(row.id);previous.id=Math.min(previous.id,row.id);}
 }
 return out;
}
export function simulatePrints(pool,size,number,seed){return packs(pool,size,number,seed).map(batch=>batch.map(row=>({...row})));}
export function rarityCounts(rows){const m=new Map();for(const row of rows)m.set(row.rarity,(m.get(row.rarity)||0)+1);return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));}

// Official slot counts; equal weights within each slot are a training assumption.
const foilRarities=new Set(["super rare","ultra rare","secret rare","collector's rare","collectors rare","starlight rare"]);
export function splitRareFoil(pool){const rarity=x=>String(x.rarity).trim().toLowerCase().replaceAll("’","'");return {rare:pool.filter(x=>rarity(x)==="rare"),foil:pool.filter(x=>foilRarities.has(rarity(x)))};}
export function simulateRareFoil(pool,number,seed){const {rare,foil}=splitRareFoil(pool);if(!Number.isInteger(number)||number<1||number>100)throw Error("Choose 1–100 packs.");if(!rare.length||!foil.length)throw Error("Rare or foil printing records are missing; slot simulation unavailable.");const random=rng(seed),pick=rows=>({...rows[Math.floor(random()*rows.length)]});return Array.from({length:number},()=>[...Array.from({length:6},()=>pick(rare)),pick(foil)]);}

export function slotGroups(pool,model){if(model==="rare6foil1"){const {rare,foil}=splitRareFoil(pool);return [{label:"Rare",count:6,rows:rare},{label:"foil",count:1,rows:foil}];}if(model==="ultra4secret1"){const key=x=>String(x.rarity).trim().toLowerCase();return [{label:"Ultra Rare",count:4,rows:pool.filter(x=>key(x)==="ultra rare")},{label:"Secret Rare",count:1,rows:pool.filter(x=>key(x)==="secret rare")}];}throw Error("Unknown slot model.");}
export function simulateSlots(pool,model,number,seed){const groups=slotGroups(pool,model);if(!Number.isInteger(number)||number<1||number>100)throw Error("Choose 1–100 packs.");if(groups.some(g=>!g.rows.length))throw Error("Required printing records missing; slot simulation unavailable.");const random=rng(seed);return Array.from({length:number},()=>groups.flatMap(g=>Array.from({length:g.count},()=>({...g.rows[Math.floor(random()*g.rows.length)]}))));}

export function customSlotGroups(pool,slots){
 if(!Array.isArray(slots)||slots.length<1||slots.length>8)throw Error("Choose 1–8 rarity groups.");
 const seen=new Set();let size=0;const groups=slots.map(({rarity,count})=>{if(typeof rarity!=="string"||!rarity||seen.has(rarity)||!Number.isInteger(count)||count<1||count>20)throw Error("Invalid or duplicate rarity slot.");seen.add(rarity);size+=count;const rows=pool.filter(x=>x.rarity===rarity);if(!rows.length)throw Error("No printing records for "+rarity);return {label:rarity,count,rows};});
 if(size>20)throw Error("Custom pack may contain at most 20 cards.");return groups;
}
export function simulateGroups(groups,number,seed){if(!Number.isInteger(number)||number<1||number>100||!groups.length||groups.some(g=>!g.rows.length||!Number.isInteger(g.count)||g.count<1)||groups.reduce((n,g)=>n+g.count,0)>20)throw Error("Invalid pack count or slots.");const random=rng(seed);return Array.from({length:number},()=>groups.flatMap(g=>Array.from({length:g.count},()=>({...g.rows[Math.floor(random()*g.rows.length)]}))));}
export function modelOdds(groups,number,targetId,rarity=""){if(!Number.isInteger(number)||number<1||number>100||!Number.isSafeInteger(targetId)||targetId<=0||!groups.length||groups.some(g=>!g.rows.length||!Number.isInteger(g.count)||g.count<1))throw Error("Invalid probability inputs.");let logMiss=0,expected=0;for(const g of groups){const p=g.rows.filter(x=>x.id===targetId&&(!rarity||x.rarity===rarity)).length/g.rows.length;logMiss+=g.count*Math.log1p(-p);expected+=g.count*p;}return {perPack:Math.max(0,-Math.expm1(logMiss)),perBatch:Math.max(0,-Math.expm1(logMiss*number)),expectedPerPack:expected,expectedBatch:expected*number};}

export const manualZones=["pile","hand","field","spelltrap","grave","banished","extra"];
export function beginManualTest(deck,n,seed,life=8000){
 const basic=beginTest(deck,n,seed);let uid=0;const zones=Object.fromEntries(manualZones.map(z=>[z,(basic[z]||[]).map(id=>({id,uid:++uid,faceDown:false,defense:false,counters:0}))]));
 return {zones,life,nextUid:uid+1};
}
export function manualMove(state,from,index,to,top=false){
 if(!manualZones.includes(from)||!manualZones.includes(to)||!Number.isInteger(index)||index<0||index>=state.zones[from].length||from===to&&to!=="pile")return null;
 const next=structuredClone(state),card=next.zones[from].splice(index,1)[0];
 // Tokens cease to exist outside the field. Never add a token to a deck or hand.
 if(card.id===null&&!["field","spelltrap"].includes(to))return next;
 card.faceDown=false;card.defense=false;card.counters=0;
 if(to==="pile"&&top)next.zones[to].unshift(card);else next.zones[to].push(card);
 return next;
}
export function manualModify(state,zone,index,action){
 if(!["field","spelltrap"].includes(zone)||!state.zones[zone]?.[index])return null;
 const next=structuredClone(state),c=next.zones[zone][index];
 if(action==="flip"){if(c.id===null)return null;c.faceDown=!c.faceDown;}
 else if(action==="position"){if(zone!=="field")return null;c.defense=!c.defense;}
 else if(action==="counter+")c.counters=Math.min(999,c.counters+1);
 else if(action==="counter-")c.counters=Math.max(0,c.counters-1);
 else return null;return next;
}
export function manualToken(state){const next=structuredClone(state);if(next.zones.field.length>=100)return null;next.zones.field.push({id:null,uid:next.nextUid++,faceDown:false,defense:false,counters:0});return next;}
export function manualShuffle(state,seed){const next=structuredClone(state);next.zones.pile=shuffled(next.zones.pile,rng(seed));return next;}
