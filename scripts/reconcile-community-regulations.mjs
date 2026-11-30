import {readFile,readdir,mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {makeCandidate} from "./community-candidate.mjs";
import {sourceCommit} from "./audit-yaml-yugi.mjs";
export const regulationCommit="8b1a4adc64e18cc956881830dd530d6c2ac52863";
export const snapshots=[
 ["TCG","EMEA+OC","tcg","2026-10-19"],
 ["OCG","JP","ocg","2026-10-01"],
 ["Master Duel","GLOBAL","master-duel","2026-11-24"],
 ["GOAT","historical TCG reference","tcg","2005-03-01"],
 ["Edison","historical TCG reference","tcg","2010-03-01"],
 ["Genesys","TCG source (region unconfirmed)","genesys","2026-11-30"]
];
const status=["Forbidden","Limited","Semi-Limited"];
export function reconcileVector(raw,candidate,vector,{format,date}){
 if(vector?.date!==date||!vector.regulation||Array.isArray(vector.regulation)||typeof vector.regulation!=="object"||!Object.keys(vector.regulation).length)throw Error("Unexpected source vector");
 const cards=new Map(candidate.map(c=>[c.id,c])),index=new Map();
 for(const c of raw){if(!Number.isSafeInteger(c.konami_id)||c.konami_id<=0||!cards.has(c.password))continue;
  const ids=index.get(c.konami_id)||new Set();ids.add(c.password);index.set(c.konami_id,ids);
 }
 const rows=[],unmatched=[],ambiguous=[],excluded=[];
 const seen=new Set();
 for(const [cid,value] of Object.entries(vector.regulation)){
  if(!/^[1-9][0-9]*$/.test(cid)||!Number.isSafeInteger(Number(cid))||!Number.isSafeInteger(value)||value<0||(format!=="Genesys"&&value>2))throw Error("Invalid vector entry "+cid);
  const ids=[...(index.get(Number(cid))||[])];
  if(!ids.length){unmatched.push(Number(cid));continue;}
  if(ids.length!==1||seen.has(ids[0])){ambiguous.push({cid:Number(cid),ids});continue;}
  const id=ids[0],c=cards.get(id);if(/Token|Skill Card/i.test(c.type)||(format==="Genesys"&&/Link|Pendulum/i.test(c.type))){excluded.push({cid:Number(cid),id});continue;}
  seen.add(id);rows.push({id,cid:Number(cid),...(format==="Genesys"?{points:value}:{status:status[value]})});
 }
 return {sourceRows:Object.keys(vector.regulation).length,mapped:rows.length,unmatched,ambiguous,excluded,rows,completeMapping:unmatched.length===0&&ambiguous.length===0&&excluded.length===0};
}
export function compareRows(rows,legacy,field){
 if(!legacy)return null;
 const m=new Map(legacy.map(x=>[x.id,x[field]])),current=new Map(rows.map(x=>[x.id,x[field]]));
 const conflicts=rows.filter(x=>m.has(x.id)&&m.get(x.id)!==x[field]).map(x=>({id:x.id,source:x[field],legacy:m.get(x.id)}));
 return {legacyRows:m.size,overlap:rows.filter(x=>m.has(x.id)).length,sourceOnly:rows.filter(x=>!m.has(x.id)).map(x=>x.id),legacyOnly:[...m.keys()].filter(id=>!current.has(id)),conflicts};
}
async function main(){
 const [cardRoot,ruleRoot]=process.argv.slice(2);if(!cardRoot||!ruleRoot)throw Error("Expected pinned checkouts");
 const read=async p=>JSON.parse(await readFile(p,"utf8"));
 const dir=join(cardRoot,"data/cards"),files=(await readdir(dir)).filter(f=>f.endsWith(".json")).sort();if(files.length<10000)throw Error("Incomplete catalog");
 const raw=[];for(const f of files)raw.push(await read(join(dir,f)));
 const candidate=makeCandidate(raw),legacy=await read("data/regional-rules.json"),edison=await read("data/edison.json"),md=await read("data/master-duel.json");
 const reports=[];
 for(const [format,region,folder,date] of snapshots){
  const file="data/"+folder+"/"+date+".vector.json",vector=await read(join(ruleRoot,file)),r=reconcileVector(raw,candidate,vector,{format,date});
  const existing=legacy.snapshots.find(x=>x.format===format&&x.region===region&&x.effective===date);
  let prior=existing?.rows||null;
  if(format==="Edison"&&edison.effective===date)prior=Object.entries(edison.restrictions||{}).map(([id,status])=>({id:Number(id),status}));
  if(format==="Master Duel"&&md.effective===date)prior=Object.entries(md.restrictions||{}).map(([id,status])=>({id:Number(id),status}));
  const comparison=compareRows(r.rows,prior,format==="Genesys"?"points":"status");
  const {rows,...summary}=r;
  reports.push({format,region,date,dateMeaning:format==="Genesys"?"source observation, effective date not independently verified":"source effective date",source:"https://github.com/DawnbrandBots/yaml-yugi-limit-regulation/blob/"+regulationCommit+"/"+file,...summary,comparison});
 }
 const report={sourceCommit,regulationCommit,formatCount:reports.length,reports,unlistedPoints:"unknown",historicalPoolCertified:false,productionSwitchApproved:false};
 await mkdir("reports",{recursive:true});await writeFile("reports/community-regulations.json",JSON.stringify(report,null,2));console.log("COMMUNITY_REGULATIONS "+JSON.stringify(report));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
