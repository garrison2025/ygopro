import {applyPrintingCorrections} from "../src/printing-corrections.mjs";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {load} from "cheerio";
import {routes} from "../src/routes.mjs";
import {productInfo,productReleases,setSummary} from "../src/collection.mjs";
import {lookupKey,printingAliasIds} from "../src/tool-depth.mjs";
import {constructionKey} from "../src/engine.mjs";
const {cards}=JSON.parse(await readFile("data/cards.json","utf8"));
applyPrintingCorrections(cards,{strict:true});
const names=new Map();for(const c of cards){const k=lookupKey(c.name),ids=names.get(k)||new Set();ids.add(c.id);names.set(k,ids);}
const aliases=printingAliasIds(cards),byId=new Map(cards.map(c=>[c.id,c]));
const reports=[];
for(const route of routes.filter(r=>r.kind==="set")){
 const scope=route.scope,p=productInfo(scope),existing=setSummary(cards,scope),source=productReleases(scope).find(x=>x.region==="TCG English database")?.source;
 const report={scope,source:source??null,publishedSize:p?.setSize??null,officialDatabaseSize:p?.officialDatabaseSize??null,recordedCards:existing.recordedCards,checklistCards:existing.cards,recordedPrintings:existing.printings,checkedAt:new Date().toISOString(),published:false};
 try{
  if(!source)throw Error("No exact English TCG database reference");
  const url=new URL(source);if(url.hostname!=="www.db.yugioh-card.com")throw Error("Unexpected source host");url.searchParams.set("rp","99999");
  const res=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{"User-Agent":"CardWorkshop-source-review/1.0"}});if(!res.ok)throw Error("HTTP "+res.status);
  const $=load(await res.text()),found=new Map();
  // Keep only names, not effects or images. A changed HTML structure must not silently produce a new catalog.
  for(const node of $("#card_list .card_name, #card_list .t_row .cardname, #card_list .t_row .card_name").get()){
   const name=$(node).text().replace(/\s+/g," ").trim();if(name&&name.length<=160)found.set(lookupKey(name),name);
  }
  if(found.size<10)throw Error("Card-list selector returned too few unique names: "+found.size);
  const recorded=new Set(existing.rows.filter(x=>!x.membershipOnly).map(x=>x.id)),missing=[],unmatched=[],ambiguous=[],variants=[],matched=new Set();
  for(const [key,name] of found){const aliasId=key===lookupKey('Layer 19 "Sudden Incursion! Super Quantum Black!!"')?98349765:scope==="battles-of-legend-glorious-gallery"?aliases.get(key)?.id:null;let ids=[...(names.get(key)||[])];if(!ids.length&&aliasId&&byId.has(aliasId))ids.push(aliasId);if(ids.length>1){const candidates=ids.filter(id=>recorded.has(id));if(candidates.length&&new Set(candidates.map(id=>constructionKey(byId.get(id),id))).size===1){variants.push({name,ids:candidates,otherCatalogIds:ids.filter(id=>!recorded.has(id))});ids=candidates;}else if(candidates.length===1)ids=candidates;}if(!ids.length){unmatched.push({name,ids});continue;}if(ids.length>1&&!variants.some(v=>v.name===name)){ambiguous.push({name,ids});continue;}for(const id of ids){matched.add(id);if(!recorded.has(id))missing.push({name,id});}}
  Object.assign(report,{officialNames:found.size,matchedIdentities:matched.size,missingMembership:missing,unmatched,ambiguous,variants,recordedOutsideOfficial:[...recorded].filter(id=>!matched.has(id)),countMatchesPublished:p?.setSize==null?null:found.size===p.setSize,countMatchesReference:(p?.officialDatabaseSize??p?.setSize)==null?null:found.size===(p.officialDatabaseSize??p.setSize),readyForManualReview:!unmatched.length&&!ambiguous.length&&(p?.officialDatabaseSize??p?.setSize)!=null&&found.size===(p.officialDatabaseSize??p.setSize)});
 }catch(error){report.error=String(error.message||error);}
 if(["legendary-modern-decks-2026","retro-pack-2"].includes(scope))console.log("SET_DISCREPANCY_IDENTITIES",JSON.stringify({scope,variants:report.variants,unmatched:report.unmatched,ambiguous:report.ambiguous,extra:(report.recordedOutsideOfficial||[]).map(id=>({id,name:byId.get(id)?.name,prints:existing.rows.filter(x=>x.id===id)}))}));
 reports.push(report);console.log("SET_SOURCE_AUDIT",JSON.stringify({scope,recorded:existing.cards,officialNames:report.officialNames??null,missingMembership:report.missingMembership?.length??null,unmatched:report.unmatched?.length??null,ambiguous:report.ambiguous?.length??null,sameNameVariants:report.variants?.length??null,recordedOutsideOfficial:report.recordedOutsideOfficial?.length??null,error:report.error??null}));
}
await mkdir("reports",{recursive:true});await writeFile("reports/official-set-audit.json",JSON.stringify(reports,null,2));
if(reports.some(x=>x.error))process.exitCode=1;
