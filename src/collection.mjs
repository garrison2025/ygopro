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

 // North American and European official product pages; pack shape is not a probability table.
const products=Object.freeze({
 "battles-of-legend-glorious-gallery":{kind:"booster",size:5,slots:"ultra4secret1",shape:"4 Ultra Rare cards and 1 Secret Rare card",region:"European",source:"https://www.yugioh-card.com/eu/product/battles-of-legend-glorious-gallery/"},
 "maze-of-muertos":{kind:"booster",size:7,slots:"rare6foil1",shape:"6 Rare cards and 1 foil card",region:"European",source:"https://www.yugioh-card.com/eu/product/maze-of-muertos/"},
 "retro-pack-2":{kind:"booster",size:9,setSize:101,shape:"2025 re-release: 9 cards per pack, 4 packs per box; foil rate doubled relative to 2009, absolute odds unpublished",source:"https://www.yugioh-card.com/en/products/rp02_2025/"},
 "burst-protocol":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/bpro/"},
 "chaos-origins":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/cori/"},
 "beyond-the-brave":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/betb/"},
 "alliance-insight":{kind:"booster",setSize:101,source:"https://www.yugioh-card.com/en/products/alin/"},
 "duelists-advance":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/duad/"},
 "doom-of-dimensions":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/dood/"},
 "blazing-dominion":{kind:"booster",setSize:100,source:"https://www.yugioh-card.com/en/products/blzd/"},
 "justice-hunters":{kind:"booster",size:7,slots:"rare6foil1",setSize:60,shape:"6 Rare cards and 1 foil card",source:"https://www.yugioh-card.com/en/products/jush/"},
 "phantom-revenge":{kind:"booster",size:7,slots:"rare6foil1",setSize:60,shape:"6 Rare cards and 1 foil card",source:"https://www.yugioh-card.com/en/products/phre/"},
 "legendary-arc-v-decks":{kind:"preconstructed",shape:"Three ready-to-play decks; each has 55 base cards",source:"https://www.yugioh-card.com/en/products/lavd/"},
 "legendary-modern-decks-2026":{kind:"preconstructed",shape:"Three ready-to-play decks; each has 55 base cards plus a bonus card",source:"https://www.yugioh-card.com/en/products/l26d/"},
 "the-chronicles-deck-spirit-charmers-all-foil-edition":{kind:"preconstructed",shape:"50 base cards and one bonus foil card",source:"https://www.yugioh-card.com/en/products/ch02/"}
});
export function productInfo(key){return Object.hasOwn(products,key)?products[key]:null;}
export function canSimulateProduct(key){return productInfo(key)?.kind!=="preconstructed";}
