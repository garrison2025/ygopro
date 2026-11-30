import test from "node:test";import assert from "node:assert/strict";
import {planMaintenance,catalogSource} from "../scripts/plan-maintenance.mjs";
import {reviewCatalog} from "../scripts/review-data-refresh.mjs";
import {apiFormats} from "../src/rules.mjs";
import {targets} from "../scripts/review-rule-refresh.mjs";
const cards=Array.from({length:10000},(_,i)=>({id:i+1,name:"Card "+(i+1),type:"Effect Monster"}));
const oldCatalog={source:catalogSource,reviewed:false,cards};
const oldFormats={formats:Object.fromEntries(Object.keys(apiFormats).map(f=>[f,{ids:[1,2],...(f==="Genesys"?{points:{1:0,2:5}}:{})}]))};
function fixture({add=true,approved=true}={}){
 const candidate={source:catalogSource,cards:add?[...cards,{id:10001,name:"New",type:"Effect Monster",desc:"must not publish"}]:cards};
 return {release:{sourceReview:approved?"operator-reviewed":"pending"},policy:{autoPublishAdditions:true,approvedAutomaticSources:approved?[catalogSource]:[]},oldCatalog,oldFormats,candidate,report:{source:catalogSource,...reviewCatalog(oldCatalog,candidate)},rules:{formatPools:Object.keys(apiFormats).map(format=>({format,previous:2,candidate:format==="TCG"&&add?3:2,added:format==="TCG"&&add?[10001]:[],removed:[],pointChanges:[]})),regional:targets.map(([format,region])=>({format,region,state:"effective",sameDate:true,baselineBlobMatches:true,changes:[]}))}};
}
test("scheduled maintenance is a no-op for identical data",()=>assert.equal(planMaintenance(fixture({add:false})).action,"unchanged"));
test("pending source approval prevents publication",()=>assert.equal(planMaintenance(fixture({approved:false})).action,"review"));
test("source-approved additive data preserves original identities and strips new card text",()=>{const r=planMaintenance(fixture());assert.equal(r.action,"publish");assert.equal(r.nextCards.cards.length,10001);assert.equal(r.nextCards.cards.at(-1).desc,undefined);assert.deepEqual(r.nextFormats.formats.TCG.ids,[1,2,10001]);assert.deepEqual(r.nextFormats.formats.Genesys.points,{1:0,2:5});assert.equal(oldCatalog.cards.length,10000);});
test("regional changes, missing source, removals and forged candidates fail closed",()=>{const x=fixture();x.rules.regional=[{format:"TCG",region:"AMER",sameDate:false,changes:[{}]}];assert.equal(planMaintenance(x).action,"review");const y=fixture();y.rules.formatPools[0].error="HTTP 503";assert.equal(planMaintenance(y).action,"review");const z=fixture();z.report.removed=[1];assert.equal(planMaintenance(z).action,"review");const w=fixture();w.candidate.cards=[...cards,{id:10001,name:"Different",type:"Effect Monster"}];assert.equal(planMaintenance(w).action,"review");assert.equal(planMaintenance({...fixture(),rules:null}).action,"review");});

test("missing regional reports and historical pool changes block automatic publication",()=>{const x=fixture();x.rules.regional=[];assert.equal(planMaintenance(x).action,"review");const y=fixture();const goat=y.rules.formatPools.find(r=>r.format==="GOAT");goat.added=[10001];goat.candidate=3;assert.equal(planMaintenance(y).action,"review");});
