import {readFile,readdir,writeFile,mkdir} from "node:fs/promises";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {normalize,isExtra} from "../src/engine.mjs";
import {matchesTheme} from "../src/catalog.mjs";
import {routes} from "../src/routes.mjs";
import {starterFor} from "../src/starters.mjs";
import {projectCard,sourceCommit} from "./audit-yaml-yugi.mjs";

const nameKey=s=>typeof s==="string"?s.normalize("NFKC").trim().replaceAll("’","'").replace(/\s+/g," ").toLowerCase():"";
const printKey=s=>nameKey(s.code);
const rarityKey=s=>nameKey(s.rarity);
const classifyType=c=>/Token/i.test(c.type)?"token":/Skill Card/i.test(c.type)?"skill":/Spell Card/i.test(c.type)?"spell":/Trap Card/i.test(c.type)?"trap":isExtra(c)?/Fusion/i.test(c.type)?"fusion":/Synchro/i.test(c.type)?"synchro":/Xyz/i.test(c.type)?"xyz":"link":/Monster/i.test(c.type)?"main-monster":"other";
const add=(m,k,v)=>{if(k){const arr=m.get(k)||[];arr.push(v);m.set(k,arr);}};
const same=(a,b)=>a===b;
export function reconcile(old,raw,formats={}){
 const prior=normalize(old.cards||old.data||old),byId=new Map(),byName=new Map(),duplicateIds=new Set();
 for(const x of raw){const p=projectCard(x);add(byName,nameKey(x?.name?.en),{p,raw:x});if(p){if(byId.has(p.id))duplicateIds.add(p.id);else byId.set(p.id,p);}}
 for(const id of duplicateIds)byId.delete(id);
 const missing=prior.filter(c=>!byId.has(c.id)),matched=prior.filter(c=>byId.has(c.id));
 const classifications={},missingTypes={},samples={},formatGaps={},typePairs={},printDiff={missingCode:0,rarityDifference:0,missingIdentity:0},typeSemantic={same:0,different:0,extraZoneDifferent:0,genesysExclusionDifferent:0};
 const count=(o,k)=>o[k]=(o[k]||0)+1;
 const aliases=new Map();
 for(const c of missing){
  const found=byName.get(nameKey(c.name))||[],valid=found.filter(x=>x.p&&byId.has(x.p.id)),noPassword=found.filter(x=>!x.p&&!Number.isSafeInteger(x.raw.password));
  const oldCodes=new Set(c.sets.map(printKey).filter(Boolean));
  const supported=valid.filter(({p})=>p.sets.some(s=>oldCodes.has(printKey(s))));
  let category=found.length===0?"no-exact-name":found.length>1?"ambiguous-exact-name":valid.length===1?(supported.length===1?"unique-name-and-print-code":"unique-name-only"):noPassword.length===1?"source-name-without-password":"source-name-not-projectable";
  count(classifications,category);count(missingTypes,classifyType(c));
  // Candidate reconciliation, NOT an alias table used for imports.
  // No reuse of old source fields as new source evidence.
  if(category==="unique-name-and-print-code")aliases.set(c.id,supported[0].p.id);
  const example={oldId:c.id,oldType:classifyType(c),candidateIds:valid.map(x=>x.p.id).slice(0,3)};
  (samples[category]??=[]);if(samples[category].length<10)samples[category].push(example);
 }
 for(const c of matched){const n=byId.get(c.id),a=classifyType(c),b=classifyType(n);if(a===b)typeSemantic.same++;else typeSemantic.different++;
  if(isExtra(c)!==isExtra(n))typeSemantic.extraZoneDifferent++;
  if(/Link|Pendulum|Token|Skill Card/i.test(c.type)!==/Link|Pendulum|Token|Skill Card/i.test(n.type))typeSemantic.genesysExclusionDifferent++;
  if(c.type!==n.type)count(typePairs,c.type+" -> "+n.type);
  const byCode=new Map();for(const p of n.sets)add(byCode,printKey(p),p);
  for(const p of c.sets){const candidates=byCode.get(printKey(p))||[];if(!candidates.length)printDiff.missingCode++;else if(!candidates.some(s=>rarityKey(s)===rarityKey(p)))printDiff.rarityDifference++;}
 }
 printDiff.missingIdentity=missing.reduce((n,c)=>n+c.sets.length,0);
 for(const [format,pool] of Object.entries(formats)){const ids=[...new Set((pool.ids||[]).map(Number))],absent=ids.filter(id=>!byId.has(id));formatGaps[format]={total:ids.length,exact:ids.length-absent.length,additionalCandidateAliases:absent.filter(id=>aliases.has(id)).length,remainingWithoutStrongAlias:absent.filter(id=>!aliases.has(id)).length};}
 // Diagnostic per-theme projection: each route selects a matching source series, not an invented global primary label.
 // TCG candidate membership is explicit English printing + released restriction status, NOT imported API pool.
 const released=new Set(["Forbidden","Limited","Semi-Limited","Unrestricted"]),candidate=[...byId.values()].filter(c=>c.sets.length&&released.has(c.ban.ban_tcg)&&!["token","skill","other"].includes(classifyType(c)));
 const data={formats:{TCG:{ids:candidate.map(c=>c.id)}}};
 const themeRows=routes.filter(r=>r.kind==="theme").map(r=>{
  const cards=candidate.map(c=>({...c,archetype:c.series.find(s=>matchesTheme({...c,archetype:s},r.scope))||""}));
  const s=starterFor(r.scope,cards,data),previous=prior.filter(c=>matchesTheme(c,r.scope)),newPool=cards.filter(c=>matchesTheme(c,r.scope));
  return {scope:r.scope,oldThemeIdentities:previous.length,candidateThemeIdentities:newPool.length,overlap:previous.filter(c=>newPool.some(n=>n.id===c.id)).length,ready:s.ready,main:s.ready?s.deck.main.length:0,extra:s.ready?s.deck.extra.length:0,themeMain:s.ready?s.themeMain:0};
 });
 return {sourceCommit,matched:matched.length,missing:missing.length,missingClassifications:classifications,missingTypes,samples,formatGaps,typeSemantic,topTypePairs:Object.entries(typePairs).sort((a,b)=>b[1]-a[1]).slice(0,20),printingDifferences:printDiff,independentCandidateTCG: candidate.length,themeReady:themeRows.filter(x=>x.ready).length,themeRows,productionSwitchApproved:false,aliasImportsEnabled:false};
}
async function main(){
 const root=process.argv[2];if(!root)throw Error("Pass pinned upstream checkout");
 const dir=join(root,"data/cards"),files=(await readdir(dir)).filter(f=>f.endsWith(".json")).sort();if(files.length<10000)throw Error("Incomplete upstream");
 const raw=[];for(const f of files)raw.push(JSON.parse(await readFile(join(dir,f),"utf8")));
 const old=JSON.parse(await readFile("data/cards.json","utf8")),formats=JSON.parse(await readFile("data/formats.json","utf8")).formats;
 formats.Edison=JSON.parse(await readFile("data/edison.json","utf8"));
 const r=reconcile(old,raw,formats);await mkdir("reports",{recursive:true});await writeFile("reports/yaml-yugi-reconciliation.json",JSON.stringify(r,null,2));console.log("YAML_YUGI_RECONCILIATION "+JSON.stringify(r));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
