import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";import {generateStarters,starterFor} from "../src/starters.mjs";import {inspectDeck} from "../src/rules.mjs";import {parseYDK,exportYDK} from "../src/engine.mjs";
test("all forty practice decks use real snapshot IDs and valid generic TCG limits",async()=>{const c=JSON.parse(await readFile("data/cards.json","utf8")).cards,f=JSON.parse(await readFile("data/formats.json","utf8"));const byId=new Map(c.map(x=>[x.id,x]));const rows=generateStarters(c,f);assert.equal(rows.length,40);for(const row of rows){assert.ok(row.ready,row.scope+" "+row.reason);assert.equal(row.deck.main.length,40,row.scope);assert.ok(row.themeCopies>0,row.scope);assert.equal(row.competitiveReviewed,false);assert.deepEqual(inspectDeck(row.deck,byId,"TCG",f).issues,[],row.scope);assert.deepEqual(parseYDK(exportYDK(row.deck)).deck,row.deck,row.scope);assert.ok(Object.values(row.deck).flat().every(id=>byId.has(id)));}});
test("missing format pool fails closed instead of generating random cards",()=>{assert.equal(starterFor("blue-eyes",[],{}).ready,false);});

test("configurable practice generator honors size, owned copies and selected banlist",async()=>{
 const {cards}=JSON.parse(await readFile("data/cards.json","utf8")),data=JSON.parse(await readFile("data/formats.json","utf8")),map=new Map(cards.map(c=>[c.id,c]));
 const a=starterFor("blue-eyes",cards,data,42,{size:45,themeTarget:25});
 assert.ok(a.ready,a.reason);assert.equal(a.deck.main.length,45);
 const owned={};for(const id of Object.values(a.deck).flat())owned[id]=(owned[id]||0)+1;
 const b=starterFor("blue-eyes",cards,data,42,{size:45,themeTarget:25,owned});assert.ok(b.ready,b.reason);const used={};for(const id of Object.values(b.deck).flat())used[id]=(used[id]||0)+1;for(const [id,n] of Object.entries(used))assert.ok(n<=owned[id]);
 assert.equal(starterFor("blue-eyes",cards,data,42,{owned:{}}).ready,false);
 assert.throws(()=>starterFor("blue-eyes",cards,data,42,{size:61}));
 const forbidden=a.deck.main[0],local=structuredClone(data);local.formats.TCG.localRestrictions={[forbidden]:"Forbidden"};local.formats.TCG.ruleEffective="2026-11-01";local.formats.TCG.ruleRegion="AMER";
 const c=starterFor("blue-eyes",cards,local,42);assert.ok(c.ready,c.reason);assert.ok(!Object.values(c.deck).flat().includes(forbidden));assert.deepEqual(inspectDeck(c.deck,map,"TCG",local).issues,[]);
});

test("default theme priorities use real eligible cards and honor ownership",async()=>{const {cards}=JSON.parse(await readFile("data/cards.json","utf8")),data=JSON.parse(await readFile("data/formats.json","utf8"));for(const scope of ["blue-eyes","dark-magician","hero","sky-striker","yubel"]){const a=starterFor(scope,cards,data);assert.ok(a.ready,scope);assert.ok(a.priorityCore.length>0,scope);assert.ok(a.priorityCore.every(id=>a.deck.main.includes(id)));assert.equal(a.competitiveReviewed,false);}});

test("all forty theme profiles are configured and priorities are actual main-deck cards",async()=>{const {coreNames}=await import("../src/starters.mjs");const {cards}=JSON.parse(await readFile("data/cards.json","utf8")),data=JSON.parse(await readFile("data/formats.json","utf8"));const rows=generateStarters(cards,data);assert.equal(Object.keys(coreNames).length,40);for(const r of rows){assert.ok(r.ready,r.scope);assert.ok(r.priorityCore.length>0,r.scope);assert.ok(r.priorityCore.every(id=>r.deck.main.includes(id)),r.scope);}});
