import test from "node:test";import assert from "node:assert/strict";
import {makeCandidate,referenceTitle,specialReference,independentEvidence} from "../scripts/community-candidate.mjs";
import {matchesTheme,matchesAdvanced,catalogDirectory} from "../src/catalog.mjs";
test("candidate is independent and multiple series work without a fabricated primary label",()=>{const [c]=makeCandidate([{password:123,name:{en:"Example"},card_type:"Monster",monster_type_line:"Dragon / Effect",series:["Blue-Eyes","Dark Magician"],text:{en:"protected"},images:[{}]}]);assert.equal(c.archetype,"");assert.ok(matchesTheme(c,"blue-eyes"));assert.ok(matchesTheme(c,"dark-magician"));assert.ok(matchesAdvanced(c,{archetype:"=Blue-Eyes"}));assert.equal(catalogDirectory([c]).archetypes.length,2);assert.ok(!("text" in c)&&!("images" in c));});
test("special references are separate names not invented passcodes",()=>{assert.equal(referenceTitle("title: 'Example''s Token'\nwikitext: |-\n  ignored"),"Example's Token");assert.equal(referenceTitle("title: |\n  complex"),null);const r=specialReference([{kind:"token",title:"Example Token",pageId:123}],[{id:999,name:"Example Token",type:"Token"}]);assert.equal(r.matched.token,1);assert.equal(r.syntheticPasscodes,0);});

test("independent evidence excludes unconfirmed release, duplicates and unsupported crafting claims",()=>{
 const base={name:{en:"Example"},card_type:"Monster",monster_type_line:"Dragon / Effect"};
 const print={set_number:"EX-001",set_name:"Example",rarities:["Common"]};
 const raw=[{...base,password:1,sets:{en:[print],ja:[print]},limit_regulation:{tcg:"Unlimited",ocg:"Limited"},master_duel_rarity:"UR"},{...base,password:2,sets:{en:[print]},master_duel_rarity:"R"},{...base,password:3,limit_regulation:{tcg:"Unlimited"}},{...base,password:4,master_duel_rarity:"N"},{...base,password:4,master_duel_rarity:"N"},{...base,password:5,card_type:"Token",master_duel_rarity:"SR"}];
 const report=independentEvidence(raw,makeCandidate(raw),{TCG:{ids:[1,2]}, "Master Duel":{ids:[1,3]}},{N:[1]});
 assert.deepEqual(report.TCG,{source:1,legacy:2,overlap:1,sourceOnly:0,legacyOnly:1});
 assert.equal(report.OCG.source,1);assert.equal(report.restrictions.OCG.Limited,1);
 assert.deepEqual(report.masterDuelRarity.counts,{N:0,R:1,SR:0,UR:1});
 assert.equal(report.masterDuelRarity.conflicts,1);assert.equal(report.masterDuelRarity.craftabilityVerified,0);assert.equal(report.productionSwitchApproved,false);
});
