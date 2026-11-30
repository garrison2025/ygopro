import test from "node:test";import assert from "node:assert/strict";
import {reconcileVector,compareRows} from "../scripts/reconcile-community-regulations.mjs";
const raw=[{konami_id:10,password:100},{konami_id:20,password:200},{konami_id:20,password:201},{konami_id:30,password:300},{konami_id:40,password:400}];
const cards=[{id:100,type:"Effect Monster"},{id:200,type:"Spell Card"},{id:201,type:"Spell Card"},{id:300,type:"Link Monster"},{id:400,type:"Token"}],date="2026-11-30";
test("Genesys maps exact independent identity, preserves unknown and rejects excluded mechanics",()=>{
 const result=reconcileVector(raw,cards,{date,regulation:{10:70,20:0,30:1,40:2,50:3}},{format:"Genesys",date});
 assert.deepEqual(result.rows,[{id:100,cid:10,points:70}]);assert.deepEqual(result.unmatched,[50]);assert.equal(result.ambiguous.length,1);assert.equal(result.excluded.length,2);assert.equal(result.completeMapping,false);
});
test("TCG limits use counts not points; unexpected dates and values fail closed",()=>{
 assert.throws(()=>reconcileVector(raw,cards,{date,regulation:{10:3}},{format:"TCG",date}));
 assert.throws(()=>reconcileVector(raw,cards,{date:"2026-12-01",regulation:{10:1}},{format:"TCG",date}));
 const result=reconcileVector(raw,cards,{date,regulation:{10:0,30:2}},{format:"TCG",date});
 assert.deepEqual(result.rows,[{id:100,cid:10,status:"Forbidden"},{id:300,cid:30,status:"Semi-Limited"}]);assert.equal(result.completeMapping,true);
 assert.deepEqual(compareRows(result.rows,[{id:100,status:"Limited"},{id:999,status:"Forbidden"}],"status"),{legacyRows:2,overlap:1,sourceOnly:[300],legacyOnly:[999],conflicts:[{id:100,source:"Forbidden",legacy:"Limited"}]});
});
