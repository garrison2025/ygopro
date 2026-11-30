import {createHash} from "node:crypto";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {validEffectiveDate} from "../src/digital-rules.mjs";
import {apiFormats} from "../src/rules.mjs";
import {makeRaritySnapshot,raritySource} from "./maintenance-rarity.mjs";
import {reviewCatalog,canonicalCatalog} from "./review-data-refresh.mjs";
const repo="DawnbrandBots/yaml-yugi-limit-regulation";
export const targets=[["TCG","EMEA+OC","tcg"],["OCG","JP","ocg"],["OCG","AE","ocg-ae"],["OCG","CN","ocg-cn"],["Master Duel","GLOBAL","master-duel"],["Genesys","TCG source (region unconfirmed)","genesys"],["Genesys","JP","ocg-genesys"]];
export function datedVectors(entries,today){
 if(!Array.isArray(entries)||entries.length>=1000||!validEffectiveDate(today))throw Error("Invalid or truncated upstream directory");
 const items=entries.filter(x=>x?.type==="file"&&/^\d{4}-\d{2}-\d{2}\.vector\.json$/.test(x.name)).map(x=>({date:x.name.slice(0,10),name:x.name,sha:x.sha})).filter(x=>validEffectiveDate(x.date)).sort((a,b)=>a.date.localeCompare(b.date));
 return {active:items.filter(x=>x.date<=today).at(-1)||null,future:items.filter(x=>x.date>today).slice(0,3)};
}
export function validateVector(raw,format,date){
 if(!raw||!validEffectiveDate(raw.date)||raw.date!==date||!raw.regulation||Array.isArray(raw.regulation)||typeof raw.regulation!=="object")throw Error("Invalid vector date or schema");
 const rows=Object.entries(raw.regulation);
 if(!rows.length||rows.length>30000||rows.some(([k,v])=>!(/^[1-9]\d*$/.test(k))||!Number.isSafeInteger(v)||v<0||(format!=="Genesys"&&v>2)))throw Error("Invalid restriction values");
 return Object.fromEntries(rows);
}
export function vectorDiff(previous,next){
 return [...new Set([...Object.keys(previous),...Object.keys(next)])].sort((a,b)=>+a-+b).filter(k=>previous[k]!==next[k]).map(k=>({konamiId:Number(k),previous:previous[k]??null,next:next[k]??null}));
}
export function identityLookup(raw){
 const map=new Map();
 if(!Array.isArray(raw?.data))throw Error("Missing source identities");
 for(const c of raw.data){const id=Number(c.id),cid=Number(c.misc_info?.[0]?.konami_id);if(!Number.isSafeInteger(id)||id<=0||!Number.isSafeInteger(cid)||cid<=0)continue;const group=map.get(cid)||new Set();group.add(id);map.set(cid,group);}
 return map;
}
export function reconcileVector(vector,lookup,known){
 const matched=[],unmatched=[],ambiguous=[],outsideCatalog=[];
 for(const [key,value] of Object.entries(vector)){
  const konamiId=Number(key),ids=[...(lookup.get(konamiId)||[])];
  if(!ids.length){unmatched.push({konamiId,value});continue;}
  if(ids.length!==1){ambiguous.push({konamiId,value,ids});continue;}
  if(!known.has(ids[0])){outsideCatalog.push({konamiId,value,id:ids[0]});continue;}
  matched.push({konamiId,value,id:ids[0]});
 }
 return {matched,unmatched,ambiguous,outsideCatalog,ready:!unmatched.length&&!ambiguous.length&&!outsideCatalog.length};
}
export function equivalentMappedSnapshot(snapshot,reconciliation,format){
 if(!snapshot?.ready||!reconciliation?.ready||!Array.isArray(snapshot.rows)||snapshot.rows.length!==reconciliation.matched.length)return false;
 const m=new Map(snapshot.rows.map(x=>[x.id,format==="Genesys"?x.points:x.status]));
 return m.size===snapshot.rows.length&&new Set(reconciliation.matched.map(x=>x.id)).size===m.size&&reconciliation.matched.every(x=>m.get(x.id)===(format==="Genesys"?x.value:["Forbidden","Limited","Semi-Limited"][x.value]));
}
export function poolDifference(previous,raw,known,format){
 if(!Array.isArray(raw?.data)||raw.data.length<100)throw Error("Incomplete format pool");
 const ids=raw.data.map(c=>Number(c.id));
 if(ids.some(id=>!Number.isSafeInteger(id)||id<=0)||new Set(ids).size!==ids.length)throw Error("Invalid or duplicate pool ID");
 const old=new Set(previous?.ids||[]),next=new Set(ids),added=ids.filter(id=>!old.has(id)),removed=[...old].filter(id=>!next.has(id));
 const outsideCatalog=ids.filter(id=>!known.has(id));
 const pointChanges=[];
 if(format==="Genesys"){for(const c of raw.data){const v=c.genesys_points??c.misc_info?.[0]?.genesys_points;const next=v===undefined||v===null||v===""?null:Number(v);if(next!==null&&(!Number.isSafeInteger(next)||next<0))throw Error("Invalid Genesys points");const before=previous?.points?.[c.id]??null;if(before!==next)pointChanges.push({id:Number(c.id),previous:before,next});}}
 return {previous:old.size,candidate:next.size,added,removed,outsideCatalog,pointChanges,anomaly:outsideCatalog.length>0||removed.length>Math.max(10,old.size*.02),same:!added.length&&!removed.length&&!pointChanges.length};
}
export async function reviewRuleRefresh(request=fetch,today=new Date().toISOString().slice(0,10)){
 const read=async p=>JSON.parse(await readFile(p,"utf8"));
 const [catalog,formatData,archive]=await Promise.all([read("data/cards.json"),read("data/formats.json"),read("data/regional-rules.json")]);
 const known=new Set(catalog.cards.map(c=>c.id));let stagedCatalogIds=0;
 // Only a structurally validated, matching candidate from this run can supply new IDs for reconciliation.
 try{const [candidate,review]=await Promise.all([read("reports/data-refresh/candidate-cards.json"),read("reports/data-refresh/report.json")]);const checked=reviewCatalog(catalog,candidate);if(!checked.anomaly&&!checked.removed.length&&!checked.changed.length&&checked.previousHash===review.previousHash&&checked.candidateHash===review.candidateHash){for(const card of canonicalCatalog(candidate)){if(!known.has(card.id)){known.add(card.id);stagedCatalogIds++;}}}}catch{}
 const report={checkedAt:new Date().toISOString(),today,published:false,stagedCatalogIds,formatPools:[],regional:[],unreviewedSources:["Duel Links independent Speed Duel restrictions and Skill conditions","AMER official source page changes","Edison historical rules and errata","Master Duel craftability"]};
 const json=async url=>{const res=await request(url,{signal:AbortSignal.timeout(90000),headers:{"User-Agent":"CardWorkshop-source-review/1.0","Accept":"application/json"}});if(!res.ok)throw Error("HTTP "+res.status+" "+url);return res.json();};
 let lookup=null;
 try{lookup=identityLookup(await json("https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes"));if(lookup.size<10000)throw Error("Incomplete identity source");}catch(e){report.identityError=String(e.message);lookup=null;}
 for(const [format,slug] of Object.entries(apiFormats)){try{const url=new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");url.searchParams.set("format",slug);if(format==="Genesys"||format==="Master Duel")url.searchParams.set("misc","yes");const raw=await json(format==="Master Duel"?raritySource:url.href);const diff=poolDifference(formatData.formats[format],raw,known,format);if(format==="Master Duel"){report.masterDuelRarity=makeRaritySnapshot(raw,raw.data.map(c=>Number(c.id)),today);}report.formatPools.push({format,source:format==="Master Duel"?raritySource:url.href,...diff});}catch(e){report.formatPools.push({format,error:String(e.message)});}}
 for(const [format,region,folder] of targets){
  const baseline=(archive.snapshots||[]).filter(x=>x.format===format&&x.region===region&&x.sourceType==="community"&&x.effective<=today).sort((a,b)=>b.effective.localeCompare(a.effective))[0];
  try{const entries=await json("https://api.github.com/repos/"+repo+"/contents/data/"+folder+"?ref=master"),{active,future}=datedVectors(entries,today);
   if(!active||!baseline)throw Error("Missing active or baseline vector");
   const readVector=async item=>{const url="https://raw.githubusercontent.com/"+repo+"/master/data/"+folder+"/"+item.date+".vector.json";const res=await request(url,{signal:AbortSignal.timeout(90000)});if(!res.ok)throw Error("HTTP "+res.status);const bytes=Buffer.from(await res.arrayBuffer());const hash=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");if(item.sha&&hash!==item.sha)throw Error("Vector blob mismatch");return validateVector(JSON.parse(bytes.toString("utf8")),format,item.date);};
   const prev=await readVector({date:baseline.effective});
   for(const item of [active,...future]){
    const next=await readVector(item),diff=vectorDiff(prev,next),sameDate=item.date===baseline.effective;
    const reconciliation=lookup?reconcileVector(next,lookup,known):null;
    if(reconciliation?.ready&&new Set(reconciliation.matched.map(x=>x.id)).size!==reconciliation.matched.length)reconciliation.ready=false;
    const archived=(archive.snapshots||[]).find(x=>x.format===format&&x.region===region&&x.effective===item.date&&x.sourceType==="community");
    const equivalentRows=equivalentMappedSnapshot(archived,reconciliation,format);
    report.regional.push({format,region,effective:item.date,equivalentRows,state:item.date>today?"future":"effective",source:"https://github.com/"+repo+"/blob/master/data/"+folder+"/"+item.name,blob:item.sha,baseline:baseline.effective,sameDate,baselineBlobMatches:sameDate?baseline.sourceBlob===item.sha:null,archivedBlobMatches:(archive.snapshots||[]).some(x=>x.format===format&&x.region===region&&x.effective===item.date&&x.sourceBlob===item.sha&&x.ready&&x.sourceType==="community"),rows:Object.keys(next).length,changes:diff,reconciliation,automaticActivation:false});
   }
  }catch(e){report.regional.push({format,region,error:String(e.message)});}
 }
 await mkdir("reports/data-refresh",{recursive:true});await writeFile("reports/data-refresh/rules.json",JSON.stringify(report,null,2));
 console.log(JSON.stringify({published:false,identityError:report.identityError,formatPools:report.formatPools.map(x=>({format:x.format,error:x.error,previous:x.previous,candidate:x.candidate,added:x.added?.length,removed:x.removed?.length,pointChanges:x.pointChanges?.length,anomaly:x.anomaly})),regional:report.regional.map(x=>({format:x.format,region:x.region,effective:x.effective,state:x.state,rows:x.rows,changes:x.changes?.length,ready:x.reconciliation?.ready,error:x.error}))}));
 if(report.identityError||report.formatPools.some(x=>x.error||x.anomaly)||report.regional.some(x=>x.error))process.exitCode=1;
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await reviewRuleRefresh();
