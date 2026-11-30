import {readFile,writeFile,mkdir} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {canonicalCatalog,reviewCatalog} from "./review-data-refresh.mjs";
import {reconcileRarityAddition} from "./maintenance-rarity.mjs";
import {apiFormats} from "../src/rules.mjs";
import {targets} from "./review-rule-refresh.mjs";
import {stageRegionalReferences,vectorSource,preferredMasterDuelReference} from "./stage-regional-references.mjs";
export const catalogSource="https://db.ygoprodeck.com/api/v7/cardinfo.php";
const allowed=Object.keys(apiFormats);
const validId=id=>Number.isSafeInteger(id)&&id>0;
export function planMaintenance({release,policy,oldCatalog,oldFormats,candidate,report,rules,oldRarity=null}){
 const reasons=[],changes={catalog:{added:0,removed:0,changed:0},pools:[],regional:[]};
 if(!report||!rules||!Array.isArray(rules.formatPools)||!Array.isArray(rules.regional))return {action:"review",reasons:["Missing or incomplete upstream reports"],changes};
 const delta=report;for(const k of ["added","removed","changed"]){if(!Array.isArray(delta[k]))return {action:"review",reasons:["Malformed catalog report"],changes};changes.catalog[k]=delta[k].length;}
 if(delta.anomaly)reasons.push("Catalog anomaly");
 if(delta.removed.length||delta.changed.length)reasons.push("Existing card removals or modifications require review");
 if(rules.identityError)reasons.push("Identity source unavailable");
 const byFormat=new Map(rules.formatPools.map(p=>[p.format,p]));
 if(byFormat.size!==allowed.length||rules.formatPools.length!==allowed.length||allowed.some(f=>!byFormat.has(f)))reasons.push("Missing or duplicate format reports");
 const nextFormats=structuredClone(oldFormats),nextCards=structuredClone(oldCatalog);
 for(const name of allowed){
  const row=byFormat.get(name),before=oldFormats?.formats?.[name];
  if(!row||!before||row.error||row.anomaly||!Array.isArray(row.added)||!Array.isArray(row.removed)||!Array.isArray(row.pointChanges)){reasons.push(name+" pool requires review");continue;}
  if(row.added.some(id=>!validId(id))||new Set(row.added).size!==row.added.length||row.added.some(id=>before.ids.includes(id))||row.previous!==before.ids.length||row.candidate!==before.ids.length+row.added.length-row.removed.length){reasons.push(name+" inconsistent pool diff");continue;}
  if(row.added.length||row.removed.length||row.pointChanges.length)changes.pools.push({format:name,added:row.added.length,removed:row.removed.length,pointChanges:row.pointChanges.length});
  if(row.removed.length||row.pointChanges.length||["Genesys","GOAT"].includes(name)&&row.added.length)reasons.push(name+" removals, point changes or new Genesys or historical GOAT eligibility require review");
  nextFormats.formats[name].ids=[...before.ids,...row.added].sort((a,b)=>a-b);
 }
 for(const [format,region] of targets)if(!rules.regional.some(row=>row.format===format&&row.region===region&&(row.state==="effective"||row.error)))reasons.push("Missing current "+format+" / "+region+" report");
 for(const row of rules.regional){
  if(row.error){reasons.push(row.format+" / "+row.region+" source unavailable");continue;}
  if(!row.equivalentRows&&(!Array.isArray(row.changes)||row.baselineBlobMatches===false||(!row.archivedBlobMatches&&(!row.sameDate||row.changes.length)))){changes.regional.push({format:row.format,region:row.region,effective:row.effective,state:row.state,changes:row.changes?.length??null});}
 }
 const regionalReview=changes.regional.length>0;
 if(delta.added.length){
  try{
   if(!candidate||candidate.source!==catalogSource||report.source!==catalogSource)throw Error("Missing matching candidate source");
   const actual=reviewCatalog(oldCatalog,candidate);
   if(actual.candidateHash!==report.candidateHash||actual.previousHash!==report.previousHash||actual.removed.length||actual.changed.length||actual.anomaly||JSON.stringify(actual.added)!==JSON.stringify(delta.added))throw Error("Candidate differs from reviewed catalog");
   const existing=new Set(oldCatalog.cards.map(c=>c.id));
   nextCards.cards=[...oldCatalog.cards,...canonicalCatalog(candidate).filter(c=>!existing.has(c.id))].sort((a,b)=>a.id-b.id);
  }catch(e){reasons.push(e.message);}
 }
 let nextRarity=null;
 const mdRow=byFormat.get("Master Duel");
 if(oldRarity||mdRow?.added?.length){try{const r=reconcileRarityAddition(oldRarity,rules.masterDuelRarity,nextFormats.formats["Master Duel"].ids);if(mdRow?.added?.length)nextRarity=r;}catch(e){reasons.push(e.message);}}
 const known=new Set(nextCards.cards.map(c=>c.id));
 if(allowed.some(f=>!Array.isArray(nextFormats.formats?.[f]?.ids)||nextFormats.formats[f].ids.some(id=>!known.has(id))))reasons.push("Candidate pool contains unknown identities");
 const hasChanges=changes.catalog.added+changes.catalog.removed+changes.catalog.changed>0||changes.pools.length>0;
 if(!hasChanges&&!reasons.length)return {action:regionalReview?"review":"unchanged",reasons:regionalReview?["Dated rule changes need source and region review"]:[],changes};
 if(release?.sourceReview!=="operator-reviewed"||!policy?.approvedAutomaticSources?.includes(catalogSource)||policy.autoPublishAdditions!==true)reasons.push("Automatic source reuse approval is not recorded");
 if(reasons.length)return {action:"review",reasons:[...new Set(reasons)],changes};
 return {action:"publish",reasons:[],changes,nextCards,nextFormats,nextRarity,regionalReview};
}
export async function main(){
 const read=async path=>JSON.parse(await readFile(path,"utf8"));
 const optional=async path=>{try{return await read(path);}catch(e){if(e.code==="ENOENT")return null;throw e;}};
 const release=await read("release-policy.json"),policy=await read("maintenance-policy.json"),oldCatalog=await read("data/cards.json"),oldFormats=await read("data/formats.json"),rules=await optional("reports/data-refresh/rules.json");
 const result=planMaintenance({release,policy,oldCatalog,oldFormats,candidate:await optional("reports/data-refresh/candidate-cards.json"),report:await optional("reports/data-refresh/report.json"),rules,oldRarity:await read("data/master-duel-rarity.json")});
 await mkdir("reports/data-refresh",{recursive:true});
 const regional=stageRegionalReferences(await read("data/regional-rules.json"),rules,new Set((result.nextCards||oldCatalog).cards.map(c=>c.id)),release.sourceReview==="operator-reviewed"&&policy.approvedAutomaticSources.includes(vectorSource)&&policy.approvedAutomaticSources.includes(catalogSource));
 await writeFile("reports/data-refresh/regional-candidates.json",JSON.stringify({approved:regional.approved,added:regional.added,review:regional.review},null,2));
 if(regional.approved&&regional.added.length&&(result.action==="publish"||result.reasons.every(x=>x==="Dated rule changes need source and region review"))){await writeFile("data/regional-rules.json",JSON.stringify(regional.archive));result.action="publish";result.nextCards??=oldCatalog;result.nextFormats??=oldFormats;}
 const currentMD=await read("data/master-duel.json"),md=preferredMasterDuelReference(regional.archive,currentMD,rules?.today,regional.approved);
 if(md&&(result.action==="publish"||result.action==="unchanged"||result.reasons.every(x=>x==="Dated rule changes need source and region review"))){await writeFile("data/master-duel.json",JSON.stringify(md,null,2));result.action="publish";result.nextCards??=oldCatalog;result.nextFormats??=oldFormats;result.masterDuelUpdate=md.effective;}
 result.regionalReview=!!(result.regionalReview||regional.review.length||regional.added.length&&!regional.approved);
 const {nextCards,nextFormats,nextRarity,...summary}=result;
 await mkdir("reports/data-refresh",{recursive:true});await writeFile("reports/data-refresh/maintenance.json",JSON.stringify(summary,null,2));
 if(result.action==="publish"){for(const [path,data] of [["data/cards.json",nextCards],["data/formats.json",nextFormats]]){const payload=JSON.stringify(data);if(Buffer.byteLength(payload)>20*1024*1024)throw Error("Candidate exceeds budget");await writeFile(path,payload);}}
 if(result.action==="publish"&&nextRarity)await writeFile("data/master-duel-rarity.json",JSON.stringify(nextRarity));
 console.log(JSON.stringify(summary));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
