import {readFile,stat} from "node:fs/promises";import {routes} from "../src/routes.mjs";import assert from "node:assert/strict";
for(const r of routes){const h=await readFile("dist"+r.path+"index.html","utf8");assert.ok(h.includes('name="robots" content="noindex,nofollow"'));assert.ok(h.includes('id="app"'));assert.ok(h.includes('data-kind="'+r.kind+'"'));}
for(const f of ["assets/app.mjs","assets/engine.mjs","assets/routes.mjs","assets/style.css","data/cards.json","404.html","robots.txt","_headers"])assert.ok((await stat("dist/"+f)).isFile());
console.log("Verified 75 preview route files and shared assets; no production indexing.");
