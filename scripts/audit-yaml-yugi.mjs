import {readFile,readdir,mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {normalize} from "../src/engine.mjs";
import {routes} from "../src/routes.mjs";

export const sourceCommit="79726100fad83724bdce94fb7688f1a3d4781d57";
const status=new Set(["Forbidden","Limited","Semi-Limited","Unlimited","Unrestricted"]);
const str=v=>typeof v==="string"&&v.trim()&&!/[<>]/.test(v)?v.trim():"";
// Maliss official English names contain literal <P>, <Q> or <C> markers.
// Keep the marker as text; reject other angle-bracket content and attributes.
export const cardName=v=>{const plain=str(v);if(plain)return plain;if(typeof v!=="string")return "";const s=v.trim();return /^Maliss <[PQC]> [^<>\r\n]+$/.test(s)?s:"";};
const stat=v=>Number.isFinite(v)?v:v==="?"?-1:null;
const key=v=>String(v??"").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g,"");
const signature=s=>[key(s.code),key(s.rarity)].join(":");
// Independent factual projection. No existing catalog fields are used as fallback.
// Multiple series are retained, not collapsed to an invented primary archetype.
export function projectCard(raw){
 const id=raw?.password,name=cardName(raw?.name?.en);
 if(!Number.isSafeInteger(id)||id<=0||id>99999999||!name)return null;
 const kind=str(raw.card_type),line=str(raw.monster_type_line).split(/\s*\/\s*/).filter(Boolean);
 if(!["Monster","Spell","Trap","Token"].includes(kind))return null;
 let type=kind,race="";
 if(kind==="Monster"){
  race=line[0]||"";
  if(!race)return null;
  const t=new Set(line.slice(1));
  const ordered=["Ritual","Fusion","Synchro","Xyz","Link","Pendulum","Normal","Effect","Tuner","Flip","Gemini","Spirit","Union","Toon"];
  // Retain raw classifications for comparison, not a claim of equivalent legacy type.
  type=ordered.filter(x=>t.has(x)).join(" ")+" Monster";
  if(t.has("Link"))type="Link Monster";
  if(t.has("Xyz")&&!t.has("Pendulum"))type="XYZ Monster";
  if(!ordered.some(x=>t.has(x)))type="Monster";
 }else if(kind==="Spell"||kind==="Trap"){type=kind+" Card";race=str(raw.property);}
 const sets=[],seen=new Set();
 for(const row of Array.isArray(raw.sets?.en)?raw.sets.en:[]){
  const name=str(row.set_name),code=str(row.set_number);
  for(const rarity of Array.isArray(row.rarities)?row.rarities:[]){
   const r=str(rarity),s={name,code,rarity:r},k=[name,code,r].join("\u0000");
   if(name&&code&&r&&!seen.has(k)){seen.add(k);sets.push(s);}
  }
 }
 const ban={};for(const k of ["tcg","ocg"]){const v=raw.limit_regulation?.[k];if(status.has(v))ban["ban_"+k]=v==="Unlimited"?"Unrestricted":v;}
 const series=[...new Set((Array.isArray(raw.series)?raw.series:[]).map(str).filter(Boolean))];
 const level=kind==="Monster"?(Number.isFinite(raw.level)?raw.level:Number.isFinite(raw.rank)?raw.rank:Array.isArray(raw.link_arrows)?raw.link_arrows.length:null):null;
 return {id,name,type,race,attribute:str(raw.attribute),atk:kind==="Monster"?stat(raw.atk):null,def:kind==="Monster"&&!line.includes("Link")?stat(raw.def):null,level,series,sets,ban,masterDuelRarity:["N","R","SR","UR"].includes(raw.master_duel_rarity)?raw.master_duel_rarity:null,pageId:Number.isSafeInteger(raw.yugipedia_page_id)?raw.yugipedia_page_id:null};
}
export function compareCatalog(old,rawRows,formats={},rarityGroups={}){
 const prior=normalize(old.cards||old.data||old),map=new Map(),duplicates=new Set(),rejected={missingPassword:0,missingEnglish:0,other:0};
 for(const raw of rawRows){
  if(!Number.isSafeInteger(raw?.password)||raw.password<=0){rejected.missingPassword++;continue;}
  if(!cardName(raw?.name?.en)){rejected.missingEnglish++;continue;}
  const row=projectCard(raw);if(!row){rejected.other++;continue;}
  if(map.has(row.id)){duplicates.add(row.id);continue;}map.set(row.id,row);
 }
 for(const id of duplicates)map.delete(id);
 const priorIds=new Set(prior.map(x=>x.id)),matched=prior.filter(x=>map.has(x.id)),missing=prior.filter(x=>!map.has(x.id)).map(x=>x.id);
 const fields=["name","type","race","attribute","atk","def","level"],equal=Object.fromEntries(fields.map(k=>[k,0])),mismatch=Object.fromEntries(fields.map(k=>[k,[]]));
 let oldPrints=0,matchedPrints=0,oldArchetypes=0,matchedArchetypes=0,multipleSeries=0,oldRestrictions=0,matchedRestrictions=0;
 for(const c of matched){const n=map.get(c.id);
  for(const k of fields){if(c[k]===n[k])equal[k]++;else if(mismatch[k].length<12)mismatch[k].push(c.id);}
  if(n.series.length>1)multipleSeries++;
  if(c.archetype){oldArchetypes++;if(n.series.some(s=>key(s)===key(c.archetype)))matchedArchetypes++;}
  const prints=new Set(n.sets.map(signature));for(const p of c.sets){oldPrints++;if(prints.has(signature(p)))matchedPrints++;}
  for(const k of ["ban_tcg","ban_ocg"]){if(c.ban?.[k]){oldRestrictions++;if(c.ban[k]===n.ban[k])matchedRestrictions++;}}
 }
 const formatCoverage=Object.fromEntries(Object.entries(formats).map(([name,value])=>{
  const ids=Array.isArray(value?.ids)?[...new Set(value.ids.map(Number))]:[];
  return [name,{total:ids.length,matched:ids.filter(id=>map.has(id)).length,missing:ids.filter(id=>!map.has(id)).length}];
 }));
 const rarities=Object.entries(rarityGroups).flatMap(([rarity,ids])=>Array.isArray(ids)?ids.map(id=>[Number(id),rarity]):[]);
 const rarityMatched=rarities.filter(([id,r])=>map.get(id)?.masterDuelRarity===r).length;
 const featuredSets=routes.filter(r=>r.kind==="set").map(r=>{
  const matches=c=>c.sets.some(s=>key(s.name)===key(r.scope));
  const base=prior.filter(matches),alt=[...map.values()].filter(matches),a=new Set(alt.map(c=>c.id));
  return {path:r.path,old:base.length,candidate:alt.length,overlap:base.filter(c=>a.has(c.id)).length};
 });
 const allIdsCovered=missing.length===0&&Object.values(formatCoverage).every(x=>x.missing===0);
 return {schema:1,sourceCommit,sourceRows:rawRows.length,candidateIdentities:map.size,previousIdentities:prior.length,matchedIdentities:matched.length,missingIdentities:missing.length,missingIdSample:missing.slice(0,30),newIdentities:[...map.keys()].filter(id=>!priorIds.has(id)).length,duplicateIds:duplicates.size,rejected,exactFieldMatches:equal,fieldMismatchIdSamples:mismatch,archetypes:{compared:oldArchetypes,matched:matchedArchetypes,multipleSeries},printings:{compared:oldPrints,matched:matchedPrints},restrictions:{compared:oldRestrictions,matched:matchedRestrictions},formatCoverage,masterDuelRarity:{compared:rarities.length,matched:rarityMatched},featuredSets,allIdsCovered,productionSwitchApproved:false,reason:"Coverage audit only; community and third-party rights must be separated, all format and printing differences reviewed. No raw or candidate card database is published."};
}
async function main(){
 const root=process.argv[2];if(!root)throw Error("Pass pinned upstream checkout directory");
 const dir=join(root,"data/cards"),files=(await readdir(dir)).filter(f=>f.endsWith(".json")).sort();
 if(files.length<10000)throw Error("Incomplete upstream checkout");
 const raw=[];for(const file of files)raw.push(JSON.parse(await readFile(join(dir,file),"utf8")));
 const previous=JSON.parse(await readFile("data/cards.json","utf8")),formats=JSON.parse(await readFile("data/formats.json","utf8")).formats;
 const md=JSON.parse(await readFile("data/master-duel-rarity.json","utf8"));
 const report=compareCatalog(previous,raw,formats,md.groups||md.rarities?.groups||{});
 report.previousFileSha256=createHash("sha256").update(await readFile("data/cards.json")).digest("hex");
 await mkdir("reports",{recursive:true});await writeFile("reports/yaml-yugi-coverage.json",JSON.stringify(report,null,2));
 console.log("YAML_YUGI_COVERAGE "+JSON.stringify(report));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
