import test from "node:test";
import assert from "node:assert/strict";
import {prepareCatalog,catalogBatches} from "../src/catalog-worker.mjs";

test("worker preserves the public normalized schema and builds a complete ID map",()=>{
 const cards=[{id:1,name:"Alpha",type:"Effect Monster"},{id:2,name:"Beta",type:"Spell Card"}];
 const result=prepareCatalog({normalizedSchema:1,cards});
 assert.equal(result.cards,cards);
 assert.equal(result.byId.size,2);
 assert.equal(result.byId.get(2),cards[1]);
});

test("worker normalizes raw API data before indexing",()=>{
 const result=prepareCatalog({data:[{id:7,name:"Gamma",type:"Normal Monster",atk:100,def:200,card_sets:[{set_name:"Demo",set_code:"D-1",set_rarity:"Common"}],desc:"not retained"}]});
 assert.equal(result.cards.length,1);
 assert.equal(result.byId.get(7).name,"Gamma");
 assert.deepEqual(result.byId.get(7).sets,[{name:"Demo",code:"D-1",rarity:"Common"}]);
 assert.ok(!("desc" in result.byId.get(7)));
});

test("worker rejects malformed and duplicate catalog identities",()=>{
 assert.throws(()=>prepareCatalog(null),/Invalid catalog/);
 assert.throws(()=>prepareCatalog({normalizedSchema:1,cards:[{id:1,name:"A"},{id:1,name:"B"}]}),/duplicate/);
 assert.throws(()=>prepareCatalog({normalizedSchema:1,cards:[{id:0,name:"A"}]}),/invalid/);
 assert.deepEqual(prepareCatalog({normalizedSchema:1,cards:[]}).cards,[]);
});

test("catalog message batches are bounded and preserve every identity in order",()=>{
 const cards=Array.from({length:14727},(_,i)=>({id:i+1,name:"Card "+i}));
 const batches=[...catalogBatches(cards)];
 assert.ok(batches.every(x=>x.length<=384));
 assert.deepEqual(batches.flat(),cards);
 assert.deepEqual([...catalogBatches([])],[]);
 assert.throws(()=>[...catalogBatches(cards,0)],/Invalid/);
});
