import test from "node:test";import assert from "node:assert/strict";import {inspectDeck,poolCards,preferredTCGSnapshot,withTCGSnapshot,genesysPointMap} from "../src/rules.mjs";
const cards=[{id:1,name:"A",type:"Effect Monster",ban:{ban_tcg:"Limited",ban_goat:"Forbidden"}},{id:2,name:"B",type:"Fusion Monster",ban:{}},{id:3,name:"C",type:"Link Monster",ban:{}}];
const map=new Map(cards.map(c=>[c.id,c])),data={formats:{TCG:{ids:[1,2,3]},GOAT:{ids:[1]},Genesys:{ids:[1,2],points:{1:30,2:10}}}};
test("TCG counts restrictions across main and side",()=>{const a=inspectDeck({main:[1],extra:[],side:[1]},map,"TCG",data);assert.ok(a.issues.some(x=>x.includes("Limited")));});
test("GOAT bans and card pool are independent",()=>{const a=inspectDeck({main:[1],extra:[2],side:[]},map,"GOAT",data);assert.ok(a.issues.some(x=>x.includes("Forbidden")));assert.ok(a.issues.some(x=>x.includes("outside")));});
test("Genesys totals all three zones without TCG limits",()=>{const a=inspectDeck({main:[1,1],extra:[2],side:[1]},map,"Genesys",data,95);assert.equal(a.points.total,100);assert.ok(a.issues.some(x=>x.includes("exceeded by 5")));assert.ok(!a.issues.some(x=>x.includes("Limited")));});
test("unknown points do not silently become zero",()=>{const a=inspectDeck({main:[3],extra:[],side:[]},map,"Genesys",data);assert.deepEqual(a.points.missing,[3]);assert.equal(a.complete,false);});
test("pool selection fails closed",()=>{assert.deepEqual(poolCards(cards,data,"Edison"),[]);assert.equal(poolCards(cards,data,"GOAT").length,1);});

test("dated local TCG rules replace only TCG checks, without declaring missing IDs legal",()=>{const local=structuredClone(data);Object.assign(local.formats.TCG,{localRestrictions:{1:"Unrestricted",2:"Forbidden"},ruleRegion:"AMER",ruleEffective:"2026-11-01"});const result=inspectDeck({main:[1,1],extra:[2],side:[]},map,"TCG",local);assert.ok(!result.issues.some(x=>x.includes("Limited")));assert.ok(result.issues.some(x=>x.includes("B: Forbidden")));assert.ok(result.notices.some(x=>x.includes("Missing entries unknown")));assert.equal(result.complete,false);assert.deepEqual(poolCards(cards,local,"TCG").map(c=>c.id),[1,3]);assert.ok(inspectDeck({main:[1],extra:[],side:[]},map,"GOAT",local).issues.some(x=>x.includes("Forbidden")));});

test("shared construction identity checks limits even when only another alias is restricted",()=>{
 const cards=new Map([[10,{id:10,name:"Harpie Lady",type:"Normal Monster",ban:{ban_tcg:"Limited"}}],[11,{id:11,name:"Cyber Harpie Lady",type:"Effect Monster"}],[12,{id:12,name:"Harpie Lady 1",type:"Effect Monster"}]]);
 const d={main:[11,11,12],extra:[],side:[10]},data={formats:{TCG:{ids:[10,11,12]}}};
 const check=inspectDeck(d,cards,"TCG",data);assert.ok(check.issues.some(x=>x.includes("three")));assert.ok(check.issues.some(x=>x.includes("Limited")));
});
test("reviewed AMER snapshot selected consistently, future and unrelated rows excluded",()=>{
 const row={format:"TCG",region:"AMER",officialCompared:true,ready:true,referenceOnly:true,effective:"2026-10-19",sourceRows:1,rows:[{id:1,status:"Forbidden"}]};
 assert.equal(preferredTCGSnapshot([row,{...row,effective:"2027-01-01"},{...row,format:"OCG"}],"2026-11-30"),row);
 assert.equal(withTCGSnapshot({ids:[1]},row).localRestrictions[1],"Forbidden");
});
test("Genesys explicit and user-declared zero policies exclude noneligible cards",()=>{
 const pool={ids:[1,2,3],points:{1:30}},row={rows:[{id:1,points:30}],completeClaim:true};
 assert.deepEqual(genesysPointMap(pool,map),{1:30});
 assert.deepEqual(genesysPointMap(pool,map,row),{1:30,2:0});
 assert.deepEqual(genesysPointMap(pool,map,{...row,referenceOnly:true}),{1:30});
});

import {validateGenesysPointRows} from "../src/rules.mjs";
test("Genesys same-name printing IDs share points, conflicts stay unknown and distinct construction aliases remain separate",()=>{const catalog=new Map([[1,{name:"Cyber Dragon Infinity",type:"Xyz Monster"}],[2,{name:"Cyber Dragon Infinity",type:"Xyz Monster"}],[3,{name:"Harpie Lady 1",type:"Effect Monster"}],[4,{name:"Harpie Lady",type:"Normal Monster"}],[5,{name:"Link",type:"Link Monster"}],[6,{name:"Token",type:"Token"}],[7,{name:"Outside",type:"Effect Monster"}]]),pool={ids:[1,2,3,4,5,6],points:{1:15,3:3,4:7}};assert.deepEqual(genesysPointMap(pool,catalog),{1:15,2:15,3:3,4:7});const result=inspectDeck({main:[],extra:[1,2],side:[]},catalog,"Genesys",{formats:{Genesys:pool}},20);assert.equal(result.points.total,30);assert.ok(result.issues.some(x=>x.includes("exceeded by 10")));assert.deepEqual(genesysPointMap({...pool,points:{1:15,2:0}},catalog),{});assert.deepEqual(genesysPointMap(pool,catalog,{rows:[{id:1,points:15},{id:2,points:0}],completeClaim:true}),{3:0,4:0});for(const id of [5,6,7,999])assert.throws(()=>validateGenesysPointRows([{id,points:0}],pool,catalog),/ineligible/);assert.throws(()=>validateGenesysPointRows([{id:1,points:15},{id:2,points:0}],pool,catalog),/Conflicting/);assert.throws(()=>validateGenesysPointRows([{id:1,points:1},{id:1,points:1}],pool,catalog),/duplicate/);assert.deepEqual(validateGenesysPointRows([{id:2,points:15}],pool,catalog),[{id:2,points:15}]);});
