import {readFile,mkdir,writeFile} from "node:fs/promises";
const source="https://db.ygoprodeck.com/api/v7/cardinfo.php?format=master%20duel&misc=yes";
const response=await fetch(source,{signal:AbortSignal.timeout(120000),headers:{"User-Agent":"CardWorkshop-development/0.1"}});
if(!response.ok)throw Error("Master Duel API HTTP "+response.status);
const raw=await response.json();if(!Array.isArray(raw.data)||raw.data.length<10000)throw Error("Incomplete Master Duel pool");
const catalog=JSON.parse(await readFile("data/cards.json","utf8")),formats=JSON.parse(await readFile("data/formats.json","utf8")),known=new Set(catalog.cards.map(x=>x.id)),pool=new Set(formats.formats["Master Duel"].ids);
const labels={"common":"N","normal":"N","n":"N","rare":"R","r":"R","super rare":"SR","sr":"SR","ultra rare":"UR","ur":"UR"};
const rows=[],missing=[],outside=[],unrecognized={},seen=new Set();let explicitCraftable=0;
for(const c of raw.data){const id=Number(c.id);if(!Number.isSafeInteger(id)||id<=0||seen.has(id))throw Error("Invalid or duplicate API ID "+id);seen.add(id);if(!pool.has(id)||!known.has(id)){outside.push(id);continue;}const misc=c.misc_info?.[0]||{},value=String(misc.md_rarity??"").trim(),rarity=labels[value.toLowerCase()];if(!rarity){missing.push(id);if(value)unrecognized[value]=(unrecognized[value]||0)+1;continue;}
// API guide documents rarity but does not establish craftability. Never infer craftable=true.
rows.push({id,rarity,craftable:null});
}
const counts=Object.fromEntries(["N","R","SR","UR"].map(k=>[k,rows.filter(x=>x.rarity===k).length]));const result={schema:1,source,sourceDocs:"https://ygoprodeck.com/api-guide/",checked:new Date().toISOString().slice(0,10),poolSize:pool.size,apiRows:raw.data.length,counts,missing:pool.size-rows.length,unrecognized,outsidePool:outside.length,craftabilityVerified:explicitCraftable,rows:rows.sort((a,b)=>a.id-b.id)};
await mkdir("reports",{recursive:true});await writeFile("reports/master-duel-rarity-candidate.json",JSON.stringify(result));console.log("Rarity mapping",JSON.stringify({...result,rows:undefined}));
for(const rarity of ["N","R","SR","UR"]){const ids=rows.filter(x=>x.rarity===rarity).map(x=>x.id);for(let i=0;i<ids.length;i+=300)console.log("RARITY_CHUNK",JSON.stringify({rarity,ids:ids.slice(i,i+300)}));}
if(rows.length<10000||Object.values(counts).some(n=>n===0))throw Error("Insufficient documented rarity coverage");
