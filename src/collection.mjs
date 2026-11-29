import {setKey} from "./catalog.mjs";
import {printPool,rarityCounts} from "./playtest.mjs";
export function setSummary(cards,key,owned={}){
 const rows=printPool(cards,key),ids=[...new Set(rows.map(x=>x.id))];return {cards:ids.length,printings:rows.length,owned:ids.filter(id=>owned[id]===true).length,rarities:rarityCounts(rows),rows};
}
export function checklistCSV(rows,cards,owned={}){
 const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return [["Card ID","Name","Printing code","Rarity","Owned"],...rows.map(x=>[x.id,cards.get(x.id)?.name||"#"+x.id,x.code,x.rarity,owned[x.id]===true?"Yes":"No"])].map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n";
}
export function selectPrints(card,key=""){return card.sets.filter(s=>!key||setKey(s.name)===key);}
