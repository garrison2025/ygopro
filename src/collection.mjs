import {setKey} from "./catalog.mjs";
import {printPool,rarityCounts} from "./playtest.mjs";
export function setSummary(cards,key,owned={}){
 const rows=printPool(cards,key),ids=[...new Set(rows.map(x=>x.id))];return {cards:ids.length,printings:rows.length,owned:ids.filter(id=>owned[id]===true||Number.isSafeInteger(owned[id])&&owned[id]>0).length,rarities:rarityCounts(rows),rows};
}
export function checklistCSV(rows,cards,owned={}){
 const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return [["Card ID","Name","Printing code","Rarity","Owned"],...rows.map(x=>[x.id,cards.get(x.id)?.name||"#"+x.id,x.code,x.rarity,(owned[x.id]===true||Number.isSafeInteger(owned[x.id])&&owned[x.id]>0)?"Yes":"No"])].map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n";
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

// Official published dates; English database date is not a claim for every region.
const releases=Object.freeze({
  "alliance-insight": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-05-02",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001460000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-05-01",
      "source": "https://www.yugioh-card.com/eu/product/alliance-insight"
    }
  ],
  "battles-of-legend-glorious-gallery": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-06-05",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001637000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-06-04",
      "source": "https://www.yugioh-card.com/eu/product/battles-of-legend-glorious-gallery"
    }
  ],
  "beyond-the-brave": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-10-09",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001695000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-10-08",
      "source": "https://www.yugioh-card.com/eu/product/beyond-the-brave"
    }
  ],
  "blazing-dominion": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-05-08",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001614000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-05-07",
      "source": "https://www.yugioh-card.com/eu/product/blazing-dominion"
    }
  ],
  "burst-protocol": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-02-06",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001574000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-02-05",
      "source": "https://www.yugioh-card.com/eu/product/burst-protocol"
    }
  ],
  "chaos-origins": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-07-03",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001657000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-07-02",
      "source": "https://www.yugioh-card.com/eu/product/chaos-origins"
    }
  ],
  "doom-of-dimensions": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-09-26",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001528000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-09-25",
      "source": "https://www.yugioh-card.com/eu/product/doom-of-dimensions"
    }
  ],
  "duelists-advance": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-07-04",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001497000"
    }
  ],
  "justice-hunters": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-08-01",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001512000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-07-31",
      "source": "https://www.yugioh-card.com/eu/product/justice-hunters"
    }
  ],
  "legendary-arc-v-decks": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-08-07",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001679000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-08-06",
      "source": "https://www.yugioh-card.com/eu/product/legendary-arc-v-decks"
    }
  ],
  "legendary-modern-decks-2026": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-03-13",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001598000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-04-23",
      "source": "https://www.yugioh-card.com/eu/product/sky-strikers-x-sabers-mitsurugi"
    }
  ],
  "maze-of-muertos": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-02-20",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001596000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-02-19",
      "source": "https://www.yugioh-card.com/eu/product/maze-of-muertos"
    }
  ],
  "phantom-revenge": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2025-12-05",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001557000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2025-12-04",
      "source": "https://www.yugioh-card.com/eu/product/phantom-revenge"
    }
  ],
  "retro-pack-2": [
    {
      "region": "TCG English database",
      "edition": "2009 original",
      "date": "2009-07-28",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=11108002"
    },
    {
      "region": "European TCG product page",
      "edition": "2025 re-release",
      "date": "2025-11-27",
      "source": "https://www.yugioh-card.com/eu/product/retro-pack-2"
    }
  ],
  "the-chronicles-deck-spirit-charmers-all-foil-edition": [
    {
      "region": "TCG English database",
      "edition": "Base product",
      "date": "2026-01-23",
      "source": "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=1&request_locale=en&pid=2000001588000"
    },
    {
      "region": "European TCG product page",
      "edition": "Base product",
      "date": "2026-01-22",
      "source": "https://www.yugioh-card.com/eu/product/the-chronicles-deck-spirit-charmers-all-foil-edition"
    }
  ]
});
export const productReleases=scope=>releases[scope]||[];
