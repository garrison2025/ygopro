import assert from "node:assert/strict";
import {mkdtemp,writeFile,readFile,rm,cp,stat} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {spawnSync} from "node:child_process";
import {routes} from "../src/routes.mjs";
import {initialIndexCandidates} from "../src/geo-content.mjs";
import {auditPreview} from "./verify-preview.mjs";
import {auditDeployedManifest} from "./verify-deployed-manifest.mjs";
import {verifyReleaseManifest} from "./release-manifest.mjs";
const temp=await mkdtemp(join(tmpdir(),"cw-release-"));
const origin="https://example.com",allowed=initialIndexCandidates,paths=["/",...routes.map(r=>r.path),"/about/","/privacy/","/sources/","/terms/","/credits/","/contact/","/changelog/"];
const run=(mode,cwd,overrides={})=>{const env={...process.env,RELEASE_MODE:mode,CF_PAGES_COMMIT_SHA:process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||"a".repeat(40)};delete env.RELEASE_POLICY_FILE;delete env.CF_PAGES;delete env.CF_PAGES_BRANCH;Object.assign(env,overrides);return spawnSync(process.execPath,["scripts/build.mjs"],{cwd,env,encoding:"utf8"});};
const success=(mode,cwd)=>{const x=run(mode,cwd);console.log(x.stdout);assert.equal(x.status,0,x.stderr);};
try{
 // All fixture outputs are isolated, including interrupted or failed runs.
 for(const p of ["src","scripts","research","data","release-policy.json"])await cp(resolve(p),join(temp,p),{recursive:true});
 const actualPolicy=JSON.parse(await readFile(join(temp,"release-policy.json"),"utf8"));
 await writeFile(join(temp,"release-policy.json"),JSON.stringify({...actualPolicy,mode:"preview",sourceReview:"pending",approvedIndexPaths:[]}));
 success("preview",temp);
 const dist=join(temp,"dist"),infoPath=join(dist,"build-info.json");
 const before=await readFile(infoPath,"utf8"),backup=join(temp,"accepted-preview");await cp(dist,backup,{recursive:true});const prior=await verifyReleaseManifest(backup);const blocked=run("production",temp);
 assert.notEqual(blocked.status,0);assert.match(blocked.stderr,/explicit reviewed release policy required/);assert.equal(await readFile(infoPath,"utf8"),before);
 const fixture={mode:"production",productionOrigin:origin,approvedIndexPaths:allowed,contactEmail:"contact@example.com",sourceReview:"operator-reviewed",approvalNote:"CI fixture only; never deploy"};
 const external=join(temp,"external-policy.json");await writeFile(external,JSON.stringify(fixture));const override=run("production",temp,{RELEASE_POLICY_FILE:external});assert.notEqual(override.status,0);assert.equal(await readFile(infoPath,"utf8"),before);
 await writeFile(join(temp,"release-policy.json"),JSON.stringify(fixture));success("production",temp);
 const info=JSON.parse(await readFile(infoPath,"utf8"));assert.equal(info.mode,"production");assert.equal(info.indexable,allowed.length);
 const xml=await readFile(join(dist,"sitemap.xml"),"utf8");assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]).sort(),allowed.map(x=>origin+x).sort());
 const robots=await readFile(join(dist,"robots.txt"),"utf8");assert.ok(robots.includes("Sitemap: "+origin+"/sitemap.xml"));assert.doesNotMatch(await readFile(join(dist,"_headers"),"utf8"),/X-Robots-Tag: noindex/);
 for(const path of paths){const html=await readFile(join(dist,path,"index.html"),"utf8");assert.ok(html.includes('<link rel="canonical" href="'+origin+path+'">'),path);assert.ok(html.includes('<meta name="robots" content="'+(allowed.includes(path)?"index,follow":"noindex,nofollow")+'">'),path);assert.ok(html.includes("Independent fan toolkit"),path);assert.doesNotMatch(html,/Independent development preview|enabled in this preview/);const json=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);assert.equal(Boolean(json),allowed.includes(path),path);if(json)assert.equal(JSON.parse(json[1])["@graph"][0].url,origin+path);}
 for(const p of ["/about/","/privacy/","/sources/","/terms/","/credits/","/contact/"])assert.ok((await readFile(join(dist,p,"index.html"),"utf8")).includes('mailto:contact@example.com'),p);
 console.log("Isolated production fixture:",paths.length,"HTML pages;",allowed.length,"approved index routes; blocked unapproved production and external policy override.");
 const httpFixture=async url=>{const p=new URL(url).pathname,filepath=join(dist,p.endsWith("/")?p+"index.html":p);try{const b=await readFile(filepath),html=p.endsWith("/"),headers={"content-type":html?"text/html":p.endsWith(".json")?"application/json":"text/plain","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};return new Response(b,{headers});}catch(e){if(e.code==="ENOENT")return new Response("",{status:404});throw e;}};
 // The isolated build has no git metadata; supply its generated commit for the manifest and HTTP audit.
 const deployedInfo=JSON.parse(await readFile(infoPath,"utf8"));
 const candidate=await verifyReleaseManifest(dist);
 assert.match(deployedInfo.commit,/^[a-f0-9]{40}$/);{const probe=await auditPreview(origin,deployedInfo.commit,httpFixture,fixture);assert.equal(probe.passed,probe.total,JSON.stringify(probe.results.filter(x=>!x.ok)));const manifest=await auditDeployedManifest(origin,deployedInfo.commit,httpFixture,fixture);assert.equal(manifest.passed,manifest.checked);console.log("PRODUCTION_HTTP_FIXTURE",JSON.stringify({routes:probe.total,passed:probe.passed,files:manifest.checked,hashPassed:manifest.passed}));}
assert.notDeepEqual(candidate.entries,prior.entries);
 // Simulate a partial rollback of the real generated HTML and require detection.
 await cp(join(backup,"index.html"),join(dist,"index.html"));await assert.rejects(verifyReleaseManifest(dist),/manifest mismatch/);
 await rm(dist,{recursive:true,force:true});await cp(backup,dist,{recursive:true});
 const restored=await verifyReleaseManifest(dist);assert.deepEqual(restored,prior);assert.equal(await readFile(infoPath,"utf8"),before);
 await assert.rejects(stat(join(dist,"sitemap.xml")),{code:"ENOENT"});
 console.log("FULL_BUILD_ROLLBACK",JSON.stringify({verifiedFiles:restored.files,restoredMode:JSON.parse(before).mode,partialRestoreRejected:true,completeRestoreVerified:true,scope:"isolated actual builds, not Cloudflare dashboard"}));
 // Test the real repository policy separately. The fixture never replaces real output.
 await writeFile(join(temp,"release-policy.json"),JSON.stringify(actualPolicy));
 success(actualPolicy.mode,temp);
 const actual=JSON.parse(await readFile(infoPath,"utf8"));assert.equal(actual.mode,actualPolicy.mode);assert.equal(actual.indexable,actualPolicy.mode==="production"?actualPolicy.approvedIndexPaths.length:0);
 if(actualPolicy.mode==="preview"){await assert.rejects(stat(join(dist,"sitemap.xml")),{code:"ENOENT"});assert.ok((await readFile(join(dist,"_headers"),"utf8")).includes("X-Robots-Tag: noindex"));assert.doesNotMatch(await readFile(join(dist,"index.html"),"utf8"),/application\/ld\+json|rel="canonical"/);}
 else{const x=await readFile(join(dist,"sitemap.xml"),"utf8");assert.deepEqual([...x.matchAll(/<loc>(.*?)<\/loc>/g)].map(v=>v[1]).sort(),actualPolicy.approvedIndexPaths.map(p=>actualPolicy.productionOrigin+p).sort());}
 await verifyReleaseManifest(dist);
 console.log("REPOSITORY_POLICY_REHEARSAL",JSON.stringify({mode:actual.mode,indexable:actual.indexable,isolated:true}));
}finally{await rm(temp,{recursive:true,force:true});}
