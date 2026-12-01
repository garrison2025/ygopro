import test from "node:test";
import assert from "node:assert/strict";
import {projectCard,compareCatalog} from "../scripts/audit-yaml-yugi.mjs";
const blue={password:89631139,name:{en:"Blue-Eyes White Dragon"},card_type:"Monster",monster_type_line:"Dragon / Normal",attribute:"LIGHT",level:8,atk:3000,def:2500,series:["-Eyes Dragon","Blue-Eyes"],sets:{en:[{set_name:"Legend of Blue Eyes White Dragon",set_number:"LOB-001",rarities:["Ultra Rare","Ultra Rare"]}]},limit_regulation:{tcg:"Unlimited"},text:{en:"not published"},images:[{image:"not published"}],master_duel_rarity:"UR"};
test("independent source projection excludes protected content and preserves distinct series",()=>{const p=projectCard(blue);assert.equal(p.id,89631139);assert.equal(p.atk,3000);assert.equal(p.type,"Normal Monster");assert.deepEqual(p.series,["-Eyes Dragon","Blue-Eyes"]);assert.equal(p.sets.length,1);assert.equal(p.ban.ban_tcg,"Unrestricted");assert.equal(p.masterDuelRarity,"UR");for(const k of ["text","images","materials","pendulum_effect"])assert.ok(!(k in p));assert.equal(projectCard({...blue,password:null}),null);assert.equal(projectCard({...blue,name:{ja:"x"}}),null);});
test("report detects ID, print and format gaps without backfilling from old source",()=>{const old={cards:[{id:89631139,name:"Blue-Eyes White Dragon",type:"Normal Monster",race:"Dragon",attribute:"LIGHT",atk:3000,def:2500,level:8,archetype:"Blue-Eyes",sets:[{name:"Legend of Blue Eyes White Dragon",code:"LOB-001",rarity:"Ultra Rare"}]},{id:123,name:"Unmatched"}]};const r=compareCatalog(old,[blue],{TCG:{ids:[89631139,123]}},{UR:[89631139]});assert.equal(r.matchedIdentities,1);assert.equal(r.missingIdentities,1);assert.equal(r.archetypes.matched,1);assert.equal(r.printings.matched,1);assert.equal(r.formatCoverage.TCG.missing,1);assert.equal(r.masterDuelRarity.matched,1);assert.equal(r.productionSwitchApproved,false);assert.equal(compareCatalog(old,[blue,blue]).duplicateIds,1);});

test("official Maliss name markers are literal text, not arbitrary markup",()=>{
 const card=projectCard({...blue,password:32061192,name:{en:"Maliss <P> Dormouse"},monster_type_line:"Cyberse / Effect"});
 assert.equal(card.name,"Maliss <P> Dormouse");
 assert.equal(projectCard({...blue,name:{en:"Maliss <Q> White Binder"}}).name,"Maliss <Q> White Binder");
 assert.equal(projectCard({...blue,name:{en:"Maliss <P onclick=alert(1)> Dormouse"}}),null);
 assert.equal(projectCard({...blue,name:{en:"Maliss <P> <img src=x>"}}),null);
 assert.equal(projectCard({...blue,name:{en:"<script>alert(1)</script>"}}),null);
 assert.equal(compareCatalog({cards:[]},[{...blue,name:{en:"Maliss <P> Dormouse"}}]).candidateIdentities,1);
});
