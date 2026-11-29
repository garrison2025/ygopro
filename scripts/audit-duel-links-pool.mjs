import {readFile,mkdir,writeFile} from "node:fs/promises";
const source=JSON.parse(await readFile("data/duel-links-rules.json","utf8"));
const normalize=s=>String(s).normalize("NFKC").replace(/’/g,"'").replace(/\s+/g," ").trim().toLowerCase();
const urls=["https://db.ygoprodeck.com/api/v7/cardinfo.php?format=duel%20links&misc=yes","https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes"];
async function fetchCards(url){const res=await fetch(url,{signal:AbortSignal.timeout(120000)});if(!res.ok)throw Error("API HTTP "+res.status);const x=await res.json();if(!Array.isArray(x.data)||x.data.length<1000)throw Error("Invalid API pool");return x.data;}
const [dl,all]=await Promise.all(urls.map(fetchCards));const ids=new Set(dl.map(c=>Number(c.id)));
const byName=new Map();for(const c of all){const key=normalize(c.name),rows=byName.get(key)||[];rows.push(c);byName.set(key,rows);}
const result=source.unmatched.map(({name,status})=>{const candidates=[...new Map([...(byName.get(normalize(name))||[]),...(byName.get(normalize(name.replace(/ \(Duel Links\)$/,"")))||[])].map(c=>[c.id,c])).values()].map(c=>({id:c.id,name:c.name,formatIncluded:ids.has(Number(c.id)),miscFormats:c.misc_info?.[0]?.formats||[],konamiId:c.misc_info?.[0]?.konami_id??null}));return {name,status,candidates,eligible:candidates.filter(c=>c.formatIncluded)};});
const report={checked:new Date().toISOString().slice(0,10),urls,apiPool:ids.size,sourceRows:source.sourceRows,previouslyMatched:source.matched,unmatchedReviewed:result.length,nowUnique:result.filter(x=>x.eligible.length===1).length,noApiName:result.filter(x=>!x.candidates.length).length,outsideApiPool:result.filter(x=>x.candidates.length&&!x.eligible.length).length,ambiguous:result.filter(x=>x.eligible.length>1).length,rows:result};
await mkdir("reports",{recursive:true});await writeFile("reports/duel-links-fresh-audit.json",JSON.stringify(report,null,2));console.log("FRESH_DL_SUMMARY",JSON.stringify({...report,rows:undefined}));for(const row of result)console.log("FRESH_DL_ROW",JSON.stringify(row));
// This diagnostic does not activate any cards. The existing partial reference remains unchanged.
if(result.length!==65||report.nowUnique+report.noApiName+report.outsideApiPool+report.ambiguous!==65)throw Error("Incomplete audit partition");
