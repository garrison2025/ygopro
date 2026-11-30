import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {maestros,gloriousVictors} from "../src/genesys-announcements.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../data/"+n,import.meta.url),"utf8"));
const key=s=>s.normalize("NFKC").toLowerCase().replace(/[–—−]/g,"-").replace(/\s+/g," ").trim();
test("official MAMS additions reconcile the pinned API-only positive rows by exact card name and value",()=>{const catalog=read("cards.json").cards,points=read("formats.json").formats.Genesys.points,snapshot=read("regional-rules.json").snapshots.find(s=>s.format==="Genesys"&&s.effective==="2026-11-28"&&s.region==="TCG source (region unconfirmed)");assert.ok(snapshot);const known=new Set(snapshot.rows.map(r=>String(r.id)));const extra=Object.entries(points).filter(([id,v])=>v>0&&!known.has(id));const byId=new Map(catalog.map(c=>[String(c.id),c]));const expected=new Map(maestros.rows.map(([name,p])=>[key(name),p]));assert.equal(expected.size,23);assert.equal(extra.length,23);for(const [id,p] of extra){const name=byId.get(id)?.name;assert.ok(name,"missing catalog id "+id);assert.equal(expected.get(key(name)),p,name);expected.delete(key(name));}assert.equal(expected.size,0);});
test("GLVI notice is a dated partial reference, never an active points map",()=>{assert.equal(gloriousVictors.effective,"2026-12-04");assert.equal(gloriousVictors.rows.length,12);assert.equal(new Set(gloriousVictors.rows.map(([n])=>n)).size,12);});
