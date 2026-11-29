import test from "node:test";import assert from "node:assert/strict";import {beginTest,moveCard,shufflePile,printPool,simulatePrints,rarityCounts} from "../src/playtest.mjs";
test("manual field conserves main and extra cards and is repeatable",()=>{const d={main:[1,2,3,4,5,6,7],extra:[8,9],side:[10]};const a=beginTest(d,5,42);assert.deepEqual(a,beginTest(d,5,42));assert.equal(a.hand.length,5);assert.equal(a.pile.length,2);assert.deepEqual(a.extra,[8,9]);const b=moveCard(a,"hand",0,"field"),c=moveCard(b,"extra",0,"field"),e=moveCard(c,"field",0,"grave");assert.equal(Object.values(e).flat().length,9);assert.equal(a.field.length,0);assert.equal(moveCard(a,"hand",99,"grave"),null);assert.deepEqual([...shufflePile(a,8).pile].sort(),[...a.pile].sort());});
test("printing pool retains exact set and rarity, deduplicates identical rows",()=>{const cards=[{id:1,sets:[{name:"Duelist's Advance",code:"DUAD-1",rarity:"Common"},{name:"Duelist's Advance",code:"DUAD-1",rarity:"Common"},{name:"Duelist's Advance",code:"DUAD-1",rarity:"Super Rare"},{name:"Other",code:"O-1",rarity:"Rare"}]}];const p=printPool(cards,"duelists-advance");assert.equal(p.length,2);assert.equal(printPool(cards,"duelists-advance","Super Rare").length,1);const a=simulatePrints(p,3,2,42);assert.deepEqual(a,simulatePrints(p,3,2,42));assert.equal(a.flat().length,6);assert.equal(rarityCounts(a.flat()).reduce((n,x)=>n+x[1],0),6);assert.equal(printPool(cards,"")[0].rarity,"Unspecified");});

import {beginManualTest,manualMove,manualModify,manualToken,manualShuffle} from "../src/playtest.mjs";
test("manual field handles distinct copies, face-down/defense, counters, top and bottom, token removal",()=>{
 const a=beginManualTest({main:[1,1,2,3,4,5],extra:[6],side:[]},4,42,4000);
 assert.equal(a.life,4000);assert.equal(a.zones.hand.length,4);assert.equal(a.zones.pile.length,2);
 const b=manualMove(a,"hand",0,"field"),card=b.zones.field[0];assert.equal(a.zones.field.length,0);
 const c=manualModify(manualModify(manualModify(b,"field",0,"flip"),"field",0,"position"),"field",0,"counter+");
 assert.equal(c.zones.field[0].faceDown,true);assert.equal(c.zones.field[0].defense,true);assert.equal(c.zones.field[0].counters,1);
 const d=manualMove(c,"field",0,"pile",true);assert.equal(d.zones.pile[0].uid,card.uid);assert.equal(d.zones.pile[0].counters,0);
 const e=manualMove(d,"pile",0,"pile");assert.equal(e.zones.pile.at(-1).uid,card.uid);
 const f=manualToken(e);assert.equal(f.zones.field[0].id,null);assert.equal(manualMove(f,"field",0,"hand").zones.field.length,0);
 assert.equal(Object.values(e.zones).flat().length,7);assert.equal(new Set(Object.values(e.zones).flat().map(x=>x.uid)).size,7);
 assert.deepEqual(manualShuffle(e,123),manualShuffle(e,123));
});
