import test from "node:test";import assert from "node:assert/strict";import {inspectDeck,poolCards} from "../src/rules.mjs";
const cards=[{id:1,name:"A",type:"Effect Monster",ban:{ban_tcg:"Limited",ban_goat:"Forbidden"}},{id:2,name:"B",type:"Fusion Monster",ban:{}},{id:3,name:"C",type:"Link Monster",ban:{}}];
const map=new Map(cards.map(c=>[c.id,c])),data={formats:{TCG:{ids:[1,2,3]},GOAT:{ids:[1]},Genesys:{ids:[1,2],points:{1:30,2:10}}}};
test("TCG counts restrictions across main and side",()=>{const a=inspectDeck({main:[1],extra:[],side:[1]},map,"TCG",data);assert.ok(a.issues.some(x=>x.includes("Limited")));});
test("GOAT bans and card pool are independent",()=>{const a=inspectDeck({main:[1],extra:[2],side:[]},map,"GOAT",data);assert.ok(a.issues.some(x=>x.includes("Forbidden")));assert.ok(a.issues.some(x=>x.includes("outside")));});
test("Genesys totals all three zones without TCG limits",()=>{const a=inspectDeck({main:[1,1],extra:[2],side:[1]},map,"Genesys",data,95);assert.equal(a.points.total,100);assert.ok(a.issues.some(x=>x.includes("exceeded by 5")));assert.ok(!a.issues.some(x=>x.includes("Limited")));});
test("unknown points do not silently become zero",()=>{const a=inspectDeck({main:[3],extra:[],side:[]},map,"Genesys",data);assert.deepEqual(a.points.missing,[3]);assert.equal(a.complete,false);});
test("pool selection fails closed",()=>{assert.deepEqual(poolCards(cards,data,"Edison"),[]);assert.equal(poolCards(cards,data,"GOAT").length,1);});
