import {readFile,writeFile,mkdir} from "node:fs/promises";
import {load} from "cheerio";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {vectorDiff,validateVector} from "./review-rule-refresh.mjs";
const origin="https://raw.githubusercontent.com/DawnbrandBots/yaml-yugi-limit-regulation/master/data/";
const expected=[
 ["Obedience Schooled",10992,0,1],["Vanquish Soul Jiaolong",19160,2,null],
 ["Treasures of the Kings",21040,2,null],["Ketu Dracotail",21361,2,1],
 ["Secreterion Dragon",21448,null,0],["Fallen of the White Dragon",22127,null,1]
];
const get=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{"User-Agent":"CardWorkshop-source-review/1.0"}});if(!r.ok)throw Error("HTTP "+r.status+" "+url);return r.text();};
const vector=async(folder,date,format)=>validateVector(JSON.parse(await get(origin+folder+"/"+date+".vector.json")),format,date);
const report={checked:new Date().toISOString(),published:false,masterDuel:null,genesysJP:null};
try{
 const [a,b,an,bn]=await Promise.all([vector("master-duel","2026-11-24","Master Duel"),vector("master-duel","2026-12-04","Master Duel"),get(origin+"master-duel/2026-11-24.name.json").then(JSON.parse),get(origin+"master-duel/2026-12-04.name.json").then(JSON.parse)]);
 const d=vectorDiff(a,b);const names=[...new Set([...Object.keys(an),...Object.keys(bn)])].filter(n=>an[n]!==bn[n]);
 assert.equal(d.length,expected.length);assert.equal(names.length,expected.length);
 for(const [name,id,prev,next] of expected){assert.ok(names.includes(name));assert.equal(an[name]??null,prev);assert.equal(bn[name]??null,next);assert.ok(d.some(x=>x.konamiId===id&&x.previous===prev&&x.next===next));}
 report.masterDuel={effective:"2026-12-04",previousRows:Object.keys(a).length,newRows:Object.keys(b).length,matchedChanges:expected.length,changes:expected,source:"https://www.masterduelmeta.com/articles/news/november-24-2026/master-duel-forbidden-list-update",crossReference:"https://steamcommunity.com/app/1449850/",note:"Six announcement changes match both community name and ID vectors. This is a dated observation, not a full official game-list certification or a commercial source approval."};
}catch(e){report.masterDuel={error:e.message};}
try{
 const official="https://www.yugioh-card.com/japan/howto/genesys/?list=202612",date="2026-12-01";
 const [old,next,html]=await Promise.all([vector("ocg-genesys","2026-10-01","Genesys"),vector("ocg-genesys",date,"Genesys"),get(official)]);
 const $=load(html);const records=[],unparsed=[];const seen=new Set();
 for(const table of $("table").get()){
  const headers=$(table).find("tr").first().find("th,td").map((_,x)=>$(x).text().normalize("NFKC").replace(/\s+/g,"").trim()).get();
  const nameCol=headers.findIndex(x=>x.includes("カード名")),pointCol=headers.findIndex(x=>x.includes("ポイント")&&!/変更|増減|差/.test(x));if(nameCol<0||pointCol<0)continue;
  for(const tr of $(table).find("tr").slice(1).get()){
   const cells=$(tr).children("td").get();if(!cells.length)continue;
   const name=$(cells[nameCol]).text().normalize("NFKC").replace(/\s+/g," ").trim(),value=$(cells[pointCol]).text().normalize("NFKC").replace(/\s+/g,"").trim();
   if(!name||!/^\d+$/.test(value)){unparsed.push({name,value});continue;}
   let id=null;for(const e of $(cells[nameCol]).find("a,[data-cid]").get()){const href=$(e).attr("href")||"",cid=$(e).attr("data-cid")||href.match(/[?&]cid=(\d+)/)?.[1];if(cid&&/^\d+$/.test(cid)){id=Number(cid);break;}}
   if(seen.has(name)){unparsed.push({name,reason:"duplicate"});continue;}seen.add(name);records.push({name,points:Number(value),konamiId:id});
  }
 }
 const hist=xs=>Object.fromEntries([...xs.reduce((m,n)=>m.set(n,(m.get(n)||0)+1),new Map())].sort((a,b)=>a[0]-b[0]));
 const positives=records.filter(x=>x.points>0),values=Object.values(next).filter(x=>x>0),matched=positives.filter(x=>x.konamiId&&next[x.konamiId]===x.points),mismatches=positives.filter(x=>x.konamiId&&next[x.konamiId]!==x.points);
 // One documented name-index request, not a bulk card-text download. Diagnostic only.
 let identityAudit={source:"https://db.ygoresources.com/data/idx/card/name/ja",matched:0,unmatched:[],ambiguous:[],mismatches:[]};
 try{
 const raw=JSON.parse(await get(identityAudit.source)),index=new Map(),norm=s=>String(s).normalize("NFKC").replace(/\s+/g,"").trim();
 const add=(name,id)=>{if(typeof name!=="string"||!name||!Number.isSafeInteger(Number(id))||Number(id)<=0)return;const key=norm(name),ids=index.get(key)||new Set();ids.add(Number(id));index.set(key,ids);};
 const entries=Array.isArray(raw)?raw:raw?.data??raw;
 for(const [k,v] of Object.entries(entries)){if(Array.isArray(v)){if(Array.isArray(entries)&&typeof v[0]==="string"&&v.length===2)add(v[0],v[1]);else for(const id of v)add(k,id);}else if(typeof v==="number"||typeof v==="string"&&/^\d+$/.test(v))add(k,v);else if(/^\d+$/.test(k)&&typeof v==="string")add(v,k);else if(v&&typeof v==="object"&&!Array.isArray(v)){add(v.name??k,v.id??v.cid??v.konamiId);}}
 identityAudit.indexNames=index.size;
 for(const r of records){const candidates=[...(index.get(norm(r.name))||[])];if(!candidates.length){identityAudit.unmatched.push(r.name);continue;}if(candidates.length!==1){identityAudit.ambiguous.push({name:r.name,ids:candidates});continue;}const id=candidates[0];if(!Object.hasOwn(next,id)||next[id]!==r.points){identityAudit.mismatches.push({name:r.name,id,official:r.points,vector:next[id]??null});continue;}identityAudit.matched++;}
 }catch(e){identityAudit.error=e.message;}
 identityAudit.complete=identityAudit.matched===records.length&&records.length===Object.keys(next).length&&!identityAudit.unmatched.length&&!identityAudit.ambiguous.length&&!identityAudit.mismatches.length;
 const dateObserved=/2026年\s*12月\s*1日適用リスト/.test($("body").text().replace(/\s+/g,""));
 report.genesysJP={effective:date,official,officialDateObserved:dateObserved,oldVectorRows:Object.keys(old).length,newVectorRows:Object.keys(next).length,changedIdentities:vectorDiff(old,next).length,officialParsedRows:records.length,identityAudit:{...identityAudit,unmatched:identityAudit.unmatched.slice(0,12),ambiguous:identityAudit.ambiguous.slice(0,12),mismatches:identityAudit.mismatches.slice(0,12),unmatchedCount:identityAudit.unmatched.length,ambiguousCount:identityAudit.ambiguous.length,mismatchCount:identityAudit.mismatches.length},officialPositiveRows:positives.length,vectorPositiveRows:values.length,matchingPositivePointDistribution:JSON.stringify(hist(positives.map(x=>x.points)))===JSON.stringify(hist(values)),exactIdMatches:matched.length,exactIdMismatches:mismatches,unparsed:unparsed.slice(0,8),headerSample:$("table").slice(0,3).map((_,t)=>$(t).find("tr").first().text().replace(/\s+/g," ").trim()).get(),officialPageSHA256:createHash("sha256").update(html).digest("hex"),note:"Distribution equality alone does not certify identities; source remains review-only."};
}catch(e){report.genesysJP={error:e.message};}
await mkdir("reports",{recursive:true});await writeFile("reports/upcoming-rule-audit.json",JSON.stringify(report,null,2));console.log("UPCOMING_RULE_AUDIT",JSON.stringify(report));
if(report.masterDuel?.error||report.genesysJP?.error)process.exitCode=1;
