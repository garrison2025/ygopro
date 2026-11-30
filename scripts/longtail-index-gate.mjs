import assert from "node:assert/strict";
export function verifyLongtailIndex({record,audit,policy,themeCoverage,setCoverage}){
 const rows=record.rows,original=audit.rows;
 assert.equal(rows.length,55);assert.equal(new Set(rows.map(r=>r.path)).size,55);
 const eligible=new Set(["practice-task","set-checklist","dated-reference"]);
 const themes=new Map(themeCoverage.map(r=>["/decks/"+r.scope+"/",r])),sets=new Map(setCoverage.map(r=>["/card-sets/"+r.scope+"/",r]));
 for(const r of rows){
  const primary=original.find(x=>x.path===r.path&&x.role==="primary");assert.equal(r.originalPrimary,primary?.keyword,r.path);
  const matches=original.filter(x=>x.path===r.path&&eligible.has(x.coverage));
  if(r.index){assert.ok(matches.some(x=>x.keyword===r.searchIntent&&x.coverage===r.coverage),r.path+" lacks supported search task");assert.ok(themes.has(r.path)?themes.get(r.path).themeMain>0:sets.get(r.path)?.cards>0,r.path+" lacks verified content");}
  else{assert.equal(matches.length,0,r.path+" unsupported intent review");assert.equal(r.searchIntent,null);}
  if(r.index&&r.requiresDatedPractice)assert.equal(themes.get(r.path)?.datedReference,true,r.path+" dated practice evidence missing");
  if(policy.mode==="production")assert.equal(policy.index.has(r.path),r.index,r.path+" index decision mismatch");
 }
 return {reviewed:rows.length,index:rows.filter(r=>r.index).length,staged:rows.filter(r=>!r.index).map(r=>r.path)};
}
