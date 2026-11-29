import assert from "node:assert/strict";
import {mkdtemp,writeFile,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {routes} from "../src/routes.mjs";
const temp=await mkdtemp(join(tmpdir(),"cw-release-"));
const config=join(temp,"policy.json"),origin="https://example.com",allowed=["/","/deck-builder/","/decks/"],paths=["/",...routes.map(r=>r.path),"/about/","/privacy/","/sources/"];
const run=(mode,file)=>{const env={...process.env,RELEASE_MODE:mode};delete env.RELEASE_POLICY_FILE;if(file)env.RELEASE_POLICY_FILE=file;const x=spawnSync(process.execPath,["scripts/build.mjs"],{env,stdio:"inherit"});assert.equal(x.status,0,"build "+mode);};
try{
 await writeFile(config,JSON.stringify({mode:"production",productionOrigin:origin,approvedIndexPaths:allowed,approvalNote:"CI fixture only; never deploy"}));
 run("production",config);
 const info=JSON.parse(await readFile("dist/build-info.json","utf8"));assert.equal(info.mode,"production");assert.equal(info.indexable,allowed.length);
 const xml=await readFile("dist/sitemap.xml","utf8");assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]).sort(),allowed.map(x=>origin+x).sort());
 const robots=await readFile("dist/robots.txt","utf8");assert.ok(robots.includes("Sitemap: "+origin+"/sitemap.xml"));assert.doesNotMatch(await readFile("dist/_headers","utf8"),/X-Robots-Tag: noindex/);
 for(const path of paths){const html=await readFile(join("dist",path,"index.html"),"utf8");assert.ok(html.includes('<link rel="canonical" href="'+origin+path+'">'),path);assert.ok(html.includes('<meta name="robots" content="'+(allowed.includes(path)?"index,follow":"noindex,nofollow")+'">'),path);const json=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);assert.equal(Boolean(json),allowed.includes(path),path);if(json){const data=JSON.parse(json[1]);assert.equal(data["@graph"][0].url,origin+path);}}
 console.log("Production fixture:",paths.length,"HTML pages;",allowed.length,"approved index routes; all checks passed.");
}finally{await rm(temp,{recursive:true,force:true});run("preview");}
const info=JSON.parse(await readFile("dist/build-info.json","utf8"));assert.equal(info.mode,"preview");assert.equal(info.indexable,0);await assert.rejects(readFile("dist/sitemap.xml","utf8"),{code:"ENOENT"});assert.ok((await readFile("dist/_headers","utf8")).includes("X-Robots-Tag: noindex"));assert.doesNotMatch(await readFile("dist/index.html","utf8"),/example\.com|application\/ld\+json|rel="canonical"/);console.log("Preview restored and verified. No production artifact deployed.");
