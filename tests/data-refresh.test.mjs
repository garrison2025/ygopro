import test from "node:test";import assert from "node:assert/strict";import {canonicalCatalog,reviewCatalog} from "../scripts/review-data-refresh.mjs";
const c=(id,name)=>({id,name,type:"Effect Monster",desc:"not published"});
test("refresh normalizes order and discards non-factual content",()=>{assert.equal(reviewCatalog([c(1,"A"),c(2,"B")],[c(2,"B"),c(1,"A")]).same,true);assert.ok(!("desc" in canonicalCatalog([c(1,"A")])[0]));});
test("refresh separates additions, removals and modifications",()=>{const r=reviewCatalog([c(1,"A"),c(2,"B")],[c(1,"A2"),c(3,"C")]);assert.deepEqual(r.added,[3]);assert.deepEqual(r.removed,[2]);assert.deepEqual(r.changed,[1]);assert.equal(r.same,false);assert.equal(r.anomaly,true);assert.throws(()=>canonicalCatalog([c(1,"A"),c(1,"B")]));});
