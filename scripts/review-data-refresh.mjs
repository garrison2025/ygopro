import {readFile,mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {normalize} from "../src/engine.mjs";
export function canonicalCatalog(raw){
 const arr=Array.isArray(raw)?raw:raw.cards||raw.data;
 if(!Array.isArray(arr)||arr.some(c=>!Number.isSafeInteger(Number(c?.id))||Number(c.id)<=0||typeof c.name!=="string"||!c.name.trim())||new Set(arr.map(c=>Number(c.id))).size!==arr.length)throw Error("Malformed or duplicate source identities");
 return normalize(arr).map(c=>({...c,sets:[...c.sets].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),ban:Object.fromEntries(Object.entries(c.ban||{}).filter(([k,v])=>/^ban_(tcg|ocg|goat)$/.test(k)&&["Forbidden","Limited","Semi-Limited","Unrestricted"].includes(v)).sort())})).sort((a,b)=>a.id-b.id);
}
export function reviewCatalog(previous,candidate){
 const a=canonicalCatalog(previous),b=canonicalCatalog(candidate),old=new Map(a.map(c=>[c.id,JSON.stringify(c)])),next=new Map(b.map(c=>[c.id,JSON.stringify(c)]));
 const added=b.filter(c=>!old.has(c.id)).map(c=>c.id),removed=a.filter(c=>!next.has(c.id)).map(c=>c.id),changed=b.filter(c=>old.has(c.id)&&old.get(c.id)!==next.get(c.id)).map(c=>c.id),digest=rows=>createHash("sha256").update(JSON.stringify(rows)).digest("hex");
 return {previous:a.length,candidate:b.length,added,removed,changed,previousHash:digest(a),candidateHash:digest(b),same:!added.length&&!removed.length&&!changed.length,anomaly:b.length<10000||removed.length>Math.max(10,a.length*.01)||changed.length>Math.max(100,a.length*.15)};
}
export async function stageRefresh(request=fetch){
 const url="https://db.ygoprodeck.com/api/v7/cardinfo.php",prior=JSON.parse(await readFile("data/cards.json","utf8"));
 const response=await request(url,{signal:AbortSignal.timeout(120000),headers:{"User-Agent":"CardWorkshop-development-review/1.0"}});
 if(!response.ok)throw Error("Catalog HTTP "+response.status);const candidate=canonicalCatalog(await response.json()),report={source:url,checkedAt:new Date().toISOString(),...reviewCatalog(prior,candidate),published:false};
 await mkdir("reports/data-refresh",{recursive:true});await writeFile("reports/data-refresh/report.json",JSON.stringify(report,null,2));
 if(!report.same&&!report.anomaly)await writeFile("reports/data-refresh/candidate-cards.json",JSON.stringify({source:url,reviewed:false,cards:candidate}));
 console.log(JSON.stringify({checkedAt:report.checkedAt,previous:report.previous,candidate:report.candidate,added:report.added.length,removed:report.removed.length,changed:report.changed.length,same:report.same,anomaly:report.anomaly,published:false}));
 if(report.anomaly)throw Error("Abnormal change; inspect report. Current data unchanged.");return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await stageRefresh();
