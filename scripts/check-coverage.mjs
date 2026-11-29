import {readFile,writeFile,mkdir} from "node:fs/promises";import {routes,slug} from "../src/routes.mjs";import assert from "node:assert/strict";import {matchesTheme,matchesSet} from "../src/catalog.mjs";
const catalog=JSON.parse(await readFile("data/cards.json","utf8")),data=JSON.parse(await readFile("data/formats.json","utf8"));
const known=new Set(catalog.cards.map(c=>c.id));
for(const [name,p] of Object.entries(data.formats)){assert.ok(p.ids.length>=100);assert.equal(new Set(p.ids).size,p.ids.length);assert.ok(p.ids.every(id=>known.has(id)));if(name==="Genesys")assert.ok(Object.entries(p.points).every(([id,v])=>p.ids.includes(+id)&&Number.isInteger(v)&&v>=0));}
const tcg=new Set(data.formats.TCG.ids);
const themes=routes.filter(r=>r.kind==="theme").map(r=>({path:r.path,count:catalog.cards.filter(c=>tcg.has(c.id)&&matchesTheme(c,r.scope)).length}));
const sets=routes.filter(r=>r.kind==="set").map(r=>({path:r.path,count:catalog.cards.filter(c=>matchesSet(c,r.scope)).length}));
const summary={themesMatched:themes.filter(x=>x.count>0).length,setsMatched:sets.filter(x=>x.count>0).length,missingThemes:themes.filter(x=>!x.count).map(x=>x.path),missingSets:sets.filter(x=>!x.count).map(x=>x.path)};
console.log("Long-tail exact source-name coverage",JSON.stringify(summary));await mkdir("reports",{recursive:true});await writeFile("reports/catalog-coverage.json",JSON.stringify({summary,themes,sets},null,2));
