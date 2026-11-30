import {readFile,readdir,mkdir,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {projectCard,sourceCommit} from "./audit-yaml-yugi.mjs";
import {normalize} from "../src/engine.mjs";
import {catalogDirectory} from "../src/catalog.mjs";
import {generateStarters} from "../src/starters.mjs";
import {setSummary} from "../src/collection.mjs";
import {routes} from "../src/routes.mjs";
export const wikiCommit="8b403c0a196b2155af08a0986d6dbc04dfec0070";
const key=x=>String(x??"").normalize("NFKC").trim().replaceAll("’","'").replace(/\s+/g," ").toLowerCase();
const referenceFolders={"Tokens":"token","Skill_Cards":"physical-skill","Yu-Gi-Oh!_Duel_Links_Skills":"digital-skill","Yu-Gi-Oh!_Duel_Links_cards":"digital-card"};
// Parse only the YAML title scalar from the known source envelope. Reject complex values.
// No wikitext or proprietary effect prose is emitted.
export function referenceTitle(text){
 const m=text.match(/^title: ([^\r\n]+)\r?$/m);if(!m)return null;
 let s=m[1].trim();if(s.startsWith("'")&&s.endsWith("'"))s=s.slice(1,-1).replaceAll("''","'");else if(s.startsWith('"')){try{s=JSON.parse(s);}catch{return null;}}
 if(!s||typeof s!=="string"||/[<>]/.test(s)||/^[|>{\[]/.test(s))return null;
 return s;
}
export function specialReference(rows,old){
 const grouped=new Map();for(const r of rows){const name=r.kind==="digital-card"?r.title.replace(/ \(Duel Links\)$/i,""):r.kind==="digital-skill"?r.title.replace(/ \(Duel Links\)$/i,""):r.title;const k=r.kind+"\u0000"+key(name);const list=grouped.get(k)||[];list.push(r.pageId);grouped.set(k,list);}
 const counts={};for(const [kind] of Object.entries(referenceFolders)){const type=referenceFolders[kind];counts[type]=rows.filter(r=>r.kind===type).length;}
 const matched={token:0,skill:0},ambiguous={token:0,skill:0},unmatched={token:0,skill:0};for(const c of old){const k=/Token/i.test(c.type)?"token":/Skill Card/i.test(c.type)?"skill":null;if(!k)continue;const ids=k==="token"?(grouped.get("token\u0000"+key(c.name))||[]):[...(grouped.get("physical-skill\u0000"+key(c.name))||[]),...(grouped.get("digital-skill\u0000"+key(c.name))||[])];if(ids.length===1)matched[k]++;else if(ids.length>1)ambiguous[k]++;else unmatched[k]++;}
 return {counts,matched,ambiguous,unmatched,syntheticPasscodes:0};
}
export function makeCandidate(raw){
 const map=new Map(),dupes=new Set();
 for(const r of raw){const p=projectCard(r);if(!p)continue;if(map.has(p.id)){dupes.add(p.id);continue;}const {id,name,type,race,attribute,atk,def,level,series,sets,ban}=p;map.set(id,{id,name,type,race,attribute,atk,def,level,archetype:"",series,sets,ban});}
 for(const id of dupes)map.delete(id);
 return [...map.values()].sort((a,b)=>a.id-b.id);
}
// Source-only facts, not legal deck pools or crafting availability.
export function independentEvidence(raw,cards,legacyPools={},legacyRarity={}){
 const valid=new Set(cards.map(c=>c.id)),ids={TCG:new Set(),OCG:new Set(),"Master Duel rarity":new Set()},groups={N:[],R:[],SR:[],UR:[]};
 const restrictions={TCG:{},OCG:{}},released=new Set(["Forbidden","Limited","Semi-Limited","Unrestricted"]);
 for(const row of raw){const p=projectCard(row);if(!p||!valid.has(p.id)||/Token|Skill Card/i.test(p.type))continue;
  if(p.sets.length&&released.has(p.ban.ban_tcg)){ids.TCG.add(p.id);restrictions.TCG[p.id]=p.ban.ban_tcg;}
  if(Array.isArray(row.sets?.ja)&&row.sets.ja.some(s=>typeof s?.set_number==="string"&&s.set_number.trim()&&typeof s.set_name==="string"&&s.set_name.trim())&&released.has(p.ban.ban_ocg)){ids.OCG.add(p.id);restrictions.OCG[p.id]=p.ban.ban_ocg;}
  if(p.masterDuelRarity){ids["Master Duel rarity"].add(p.id);groups[p.masterDuelRarity].push(p.id);}
 }
 const compare=(set,old)=>{const previous=new Set(old||[]);return {source:set.size,legacy:previous.size,overlap:[...set].filter(id=>previous.has(id)).length,sourceOnly:[...set].filter(id=>!previous.has(id)).length,legacyOnly:[...previous].filter(id=>!set.has(id)).length};};
 const oldGroup=new Map(Object.entries(legacyRarity).flatMap(([k,v])=>Array.isArray(v)?v.map(id=>[id,k]):[]));
 const rarityConflicts=Object.entries(groups).flatMap(([k,v])=>v.filter(id=>oldGroup.has(id)&&oldGroup.get(id)!==k).map(id=>({id,source:k,legacy:oldGroup.get(id)})));
 return {sourceCommit,criteria:{TCG:"English printing and explicit released TCG status",OCG:"Japanese printing and explicit released OCG status",masterDuel:"Explicit N/R/SR/UR rarity only; not membership, craftability or legality certification"},TCG:compare(ids.TCG,legacyPools.TCG?.ids),OCG:{source:ids.OCG.size},masterDuelRarity:{...compare(ids["Master Duel rarity"],legacyPools["Master Duel"]?.ids),counts:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])),conflicts:rarityConflicts.length,conflictSamples:rarityConflicts.slice(0,20),craftabilityVerified:0},restrictions:Object.fromEntries(Object.entries(restrictions).map(([k,v])=>[k,Object.fromEntries([...released].map(s=>[s,Object.values(v).filter(x=>x===s).length]))])),productionSwitchApproved:false};
}
const read=async path=>JSON.parse(await readFile(path,"utf8"));
async function main(){
 const [root,wiki,output]=process.argv.slice(2);if(!root||!wiki||!output)throw Error("Expected upstream directories and isolated output directory");
 const dest=resolve(output);if(dest===resolve("dist")||dest.startsWith(resolve("dist")+"/")||dest===resolve("data")||dest.startsWith(resolve("data")+"/"))throw Error("Do not overwrite live or source data");
 await mkdir(dest,{recursive:true});
 const dir=join(root,"data/cards"),raw=[];for(const file of (await readdir(dir)).filter(f=>f.endsWith(".json")).sort())raw.push(await read(join(dir,file)));
 if(raw.length<10000)throw Error("Incomplete pinned card source");
 const cards=makeCandidate(raw),known=new Set(cards.map(c=>c.id)),old=normalize((await read("data/cards.json")).cards);
 const refs=[];let rejected=0;for(const [folder,kind] of Object.entries(referenceFolders)){const d=join(wiki,"wikitext",folder);for(const file of (await readdir(d)).filter(f=>/^\d+\.yaml$/.test(f))){const title=referenceTitle(await readFile(join(d,file),"utf8"));if(title)refs.push({kind,title,pageId:Number(file.slice(0,-5))});else rejected++;}}
 const special=specialReference(refs,old.filter(c=>!known.has(c.id)));
 const write=(name,value)=>writeFile(join(dest,name),JSON.stringify(value));
 const source={upstream:"https://github.com/DawnbrandBots/yaml-yugi/tree/"+sourceCommit,wiki:"https://github.com/DawnbrandBots/yaml-yugipedia/tree/"+wikiCommit,communityLicense:"https://creativecommons.org/licenses/by-sa/4.0/",attribution:"Yugipedia contributors; normalized via YAML Yugi; Duel Card Tools factual projection",modifications:"English factual fields selected, type labels normalized, repeated print records deduplicated; no official images, effects or material prose.",scope:"CC BY-SA 4.0 only for applicable Yugipedia-original community content and applicable adapted database rights. No claim of third-party rights or authorization for other source data.",productionApproved:false};
 await write("source-manifest.json",source);
 await write("cards.json",{normalizedSchema:1,source,reviewed:false,cards});
 await write("point-cards.json",{normalizedSchema:1,cards:cards.map(({id,name,type})=>({id,name,type}))});
 await write("directory-index.json",catalogDirectory(cards));
 // Isolated compatibility test ONLY: use current rules as read-only test inputs,
 // intersect with actual candidate IDs. Never call these independently migrated sources.
 const files=await readdir("dist/data"),formats={};
 for(const file of files.filter(f=>/^format-.*\.json$/.test(f))){
  const data=await read(join("dist/data",file)),ids=Array.isArray(data.ids)?data.ids:[];
  const next={...data,ids:ids.filter(id=>known.has(id))};
  for(const field of ["points","restrictions","localRestrictions"])if(next[field]&&typeof next[field]==="object"&&!Array.isArray(next[field]))next[field]=Object.fromEntries(Object.entries(next[field]).filter(([id])=>known.has(Number(id))));
  if(next.rarities?.groups)next.rarities={...next.rarities,groups:Object.fromEntries(Object.entries(next.rarities.groups).map(([k,v])=>[k,Array.isArray(v)?v.filter(id=>known.has(id)):v]))};
  formats[file]={previous:ids.length,candidate:next.ids.length};
  await write(file,next);
 }
 const tcg=await read(join(dest,"format-tcg.json")),starters=generateStarters(cards,{formats:{TCG:tcg}});
 await write("starters.json",{starters});
 const setResults=routes.filter(r=>r.kind==="set").map(r=>{const s=setSummary(cards,r.scope);return {scope:r.scope,cards:s.cards,printings:s.printings};});
 const legacyPools=(await read("data/formats.json")).formats,legacyRarity=(await read("data/master-duel-rarity.json")).groups;
 const evidence=independentEvidence(raw,cards,legacyPools,legacyRarity);
 const report={sourceCommit,wikiCommit,independentEvidence:evidence,candidateCards:cards.length,candidateDigest:createHash("sha256").update(JSON.stringify(cards)).digest("hex"),specialReferences:special,unparsedReferenceTitles:rejected,formatCompatibility:formats,starterReady:starters.filter(s=>s.ready).length,featuredSets:setResults,sourceManifest:source,legacyFormatRulesUsedForCompatibilityOnly:true,productionSwitchApproved:false};
 await mkdir("reports",{recursive:true});await writeFile("reports/community-candidate.json",JSON.stringify(report,null,2));console.log("COMMUNITY_CANDIDATE "+JSON.stringify(report));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
