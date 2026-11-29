import test from "node:test";import assert from "node:assert/strict";import {matchesTheme,matchesSet,deckDelta,moveCopy} from "../src/catalog.mjs";
test("explicit theme exceptions and no accidental matches",()=>{assert.ok(matchesTheme({name:"Buster Blader",archetype:""},"buster-blader"));assert.ok(matchesTheme({name:"A",archetype:"Destruction Sword"},"buster-blader"));assert.ok(matchesTheme({archetype:"D/D"},"d-d-d"));assert.ok(matchesTheme({type:"Effect Monster",race:"Zombie"},"zombie"));assert.ok(!matchesTheme({type:"Spell Card",race:"Zombie"},"zombie"));assert.ok(!matchesTheme({archetype:"D/Dog"},"d-d-d"));});
test("apostrophe in source set names",()=>{assert.ok(matchesSet({sets:[{name:"Duelist's Advance"}]},"duelists-advance"));});
test("move copy keeps total and does not mutate input",()=>{const a={main:[1,1],extra:[],side:[]};const b=moveCopy(a,"main","side",1);assert.deepEqual(b,{main:[1],extra:[],side:[1]});assert.deepEqual(a.main,[1,1]);assert.equal(moveCopy(a,"side","main",1),null);});
test("comparison reports differences per zone",()=>{assert.deepEqual(deckDelta({main:[1,1],extra:[],side:[]},{main:[1],extra:[],side:[2]}),[{zone:"main",id:1,delta:1},{zone:"side",id:2,delta:-1}]);});

import {catalogDirectory,matchesAdvanced} from "../src/catalog.mjs";
test("compact catalog directory deduplicates printings, preserves exact labels and counts IDs",()=>{
 const cards=[{id:1,archetype:"Alpha",sets:[{name:"Set One"},{name:"Set One"},{name:"Set One Plus"}]},{id:2,archetype:"Alpha",sets:[{name:"Set One"}]},{id:3,archetype:"Alpha Plus",sets:[]}];
 assert.deepEqual(catalogDirectory(cards),{schema:1,archetypes:[{name:"Alpha",count:2},{name:"Alpha Plus",count:1}],sets:[{name:"Set One",count:2},{name:"Set One Plus",count:1}]});
 assert.equal(matchesAdvanced(cards[2],{archetype:"=Alpha"}),false);assert.equal(matchesAdvanced(cards[0],{archetype:"=Alpha"}),true);assert.equal(matchesAdvanced(cards[0],{printing:"=Set One"}),true);
});

test("exact catalog links preserve case and distinguish printing names from codes",()=>{
 const cards=[{id:1,archetype:"roid",sets:[{name:"Set One",code:"ABC"}]},{id:2,archetype:"Roid",sets:[{name:"Set Two",code:"Set One"}]},{id:3,archetype:"Roid",sets:[{name:"Set One",code:"XYZ"}]}];
 for(const row of catalogDirectory(cards).archetypes)assert.equal(cards.filter(c=>matchesAdvanced(c,{archetype:"="+row.name})).length,row.count);
 for(const row of catalogDirectory(cards).sets)assert.equal(cards.filter(c=>matchesAdvanced(c,{printing:"="+row.name})).length,row.count);
 assert.equal(cards.filter(c=>matchesAdvanced(c,{archetype:"roid"})).length,3);
});
