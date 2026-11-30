import test from "node:test";import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {printingCorrections,applyPrintingCorrections} from "../src/printing-corrections.mjs";
import {setSummary} from "../src/collection.mjs";
test("all 54 missing card identities receive sourced printing records and no duplicate entries",async()=>{const {cards}=JSON.parse(await readFile("data/cards.json","utf8"));assert.equal(new Set(printingCorrections.map(x=>x.id)).size,54);assert.equal(printingCorrections.length,63);applyPrintingCorrections(cards,{strict:true});assert.equal(applyPrintingCorrections(cards,{strict:true}).added,0);for(const scope of ["duelists-advance","alliance-insight"]){const s=setSummary(cards,scope);assert.equal(s.cards,101,scope);assert.equal(s.recordedCards,101,scope);assert.equal(s.membershipOnly,0,scope);assert.equal(s.printings,125,scope);}assert.throws(()=>applyPrintingCorrections([],{strict:true}),/Missing verified printing IDs/);});
