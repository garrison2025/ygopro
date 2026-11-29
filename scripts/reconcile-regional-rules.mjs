import {readFile,mkdir,writeFile} from "node:fs/promises";
import {validEffectiveDate} from "../src/digital-rules.mjs";
const {vectors}=JSON.parse(await readFile("research/regional-rule-vectors.json","utf8"));
const catalog=JSON.parse(await readFile("data/cards.json","utf8")),known=new Set(catalog.cards.map(c=>c.id));
const api="https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes";
const res=await fetch(api,{signal:AbortSignal.timeout(120000),headers:{"User-Agent":"CardWorkshop-development/0.1"}});
if(!res.ok)throw Error("Identity API HTTP "+res.status);
const raw=await res.json();if(!Array.isArray(raw.data)||raw.data.length<10000)throw Error("Incomplete identity API");
const map=new Map();for(const c of raw.data){const cid=Number(c.misc_info?.[0]?.konami_id),id=Number(c.id);if(!Number.isSafeInteger(cid)||cid<=0||!Number.isSafeInteger(id)||id<=0)continue;const ids=map.get(cid)||new Set();ids.add(id);map.set(cid,ids);}
const results=[];
for(const v of vectors){if(!validEffectiveDate(v.effective)||!v.regulation||typeof v.regulation!=="object")throw Error("Invalid source metadata");const rows=[],unmatched=[],ambiguous=[],absent=[],seen=new Set();
 for(const [cid,value] of Object.entries(v.regulation)){if(!/^[1-9]\d*$/.test(cid)||!Number.isSafeInteger(value)||value<0||(v.format!=="Genesys"&&value>2))throw Error("Unexpected value "+cid);
 const ids=[...(map.get(+cid)||[])];if(!ids.length){unmatched.push(cid);continue;}if(ids.length!==1){ambiguous.push({cid,ids});continue;}const id=ids[0];if(!known.has(id)){absent.push({cid,id});continue;}if(seen.has(id)){ambiguous.push({cid,ids});continue;}seen.add(id);
 rows.push(v.format==="Genesys"?{id,points:value}:{id,status:["Forbidden","Limited","Semi-Limited"][value]});
 }
 const sourceRows=Object.keys(v.regulation).length,ready=rows.length===sourceRows&&!unmatched.length&&!ambiguous.length&&!absent.length;
 const item={format:v.format,region:v.region,effective:v.effective,source:v.source,sourceBlob:v.sourceBlob,sourceRows,ready,unmatched,ambiguous,absent,rows,identitySource:api,officialVerified:false,completeClaim:false};results.push(item);
 console.log("Regional source mapping",JSON.stringify({...item,rows:undefined,mapped:rows.length}));
}
await mkdir("reports",{recursive:true});await writeFile("reports/regional-rule-candidates.json",JSON.stringify({results},null,2));
// Log compact candidates separately for code review; no automatic publish or repo write.
for(const x of results.filter(x=>x.ready))console.log("CANDIDATE",JSON.stringify(x));
console.log("Mapping coverage",results.filter(x=>x.ready).length+"/"+results.length);
if(results.some(x=>!x.ready))process.exitCode=1;
