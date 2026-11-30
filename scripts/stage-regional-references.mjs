import {targets,equivalentMappedSnapshot} from "./review-rule-refresh.mjs";
import {validEffectiveDate} from "../src/digital-rules.mjs";
export const vectorSource="https://github.com/DawnbrandBots/yaml-yugi-limit-regulation";
export function stageRegionalReferences(archive,report,known,approved=false){
 const next=structuredClone(archive),added=[],review=[];
 for(const row of report?.regional||[]){
  if(row.error){review.push({format:row.format,region:row.region,reason:row.error});continue;}
  const target=targets.find(([f,r])=>f===row.format&&r===row.region);
  if(!target||!validEffectiveDate(row.effective)||!(/^[0-9a-f]{40}$/.test(row.blob||""))||row.source!==vectorSource+"/blob/master/data/"+target[2]+"/"+row.effective+".vector.json"){review.push({format:row.format,region:row.region,reason:"Invalid source identity"});continue;}
  const old=next.snapshots.find(x=>x.format===row.format&&x.region===row.region&&x.effective===row.effective&&x.sourceType==="community");
  if(old){if(old.sourceBlob!==row.blob&&!equivalentMappedSnapshot(old,row.reconciliation,row.format))review.push({format:row.format,region:row.region,reason:"Existing dated source changed"});continue;}
  const m=row.reconciliation?.matched;
  if(!row.reconciliation?.ready||!Array.isArray(m)||m.length!==row.rows||m.length<1||new Set(m.map(x=>x.id)).size!==m.length||m.some(x=>!known.has(x.id)||!Number.isSafeInteger(x.value)||x.value<0||(row.format!=="Genesys"&&x.value>2))){review.push({format:row.format,region:row.region,reason:"Incomplete or ambiguous mapping"});continue;}
  const candidate={format:row.format,region:row.region,effective:row.effective,source:row.source,sourceBlob:row.blob,sourceRows:row.rows,ready:true,unmatched:[],ambiguous:[],absent:[],rows:m.map(x=>({id:x.id,...(row.format==="Genesys"?{points:x.value}:{status:["Forbidden","Limited","Semi-Limited"][x.value]})})),identitySource:"https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes",officialVerified:false,completeClaim:false,sourceType:"community",referenceOnly:true};
  added.push(candidate);if(approved)next.snapshots.push(candidate);
 }
 return {archive:next,added,review,approved};
}

export function preferredMasterDuelReference(archive,current,today,approved){
 if(!approved||!validEffectiveDate(today))return null;
 const row=archive.snapshots.filter(s=>s.format==="Master Duel"&&s.region==="GLOBAL"&&s.sourceType==="community"&&s.referenceOnly&&s.ready&&s.effective<=today&&s.effective>current.effective&&s.rows?.length===s.sourceRows).sort((a,b)=>b.effective.localeCompare(a.effective))[0];
 if(!row||new Set(row.rows.map(x=>x.id)).size!==row.sourceRows||row.rows.some(x=>!["Forbidden","Limited","Semi-Limited"].includes(x.status)))return null;
 return {effective:row.effective,restrictions:Object.fromEntries(row.rows.map(x=>[x.id,x.status])),sourceRows:row.sourceRows,unmatched:[],ambiguous:[],source:row.source,identitySource:row.identitySource,officialVerified:false};
}
