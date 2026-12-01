import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile,stat,writeFile} from "node:fs/promises";
import path from "node:path";
import {routes} from "../src/routes.mjs";
import assert from "node:assert/strict";
const root=path.resolve("dist"),candidate=path.resolve(process.argv[2]||"");
const headers=Object.fromEntries((await readFile(path.join(root,"_headers"),"utf8")).split(/\r?\n/).filter(l=>/^\s+[A-Za-z-]+:/.test(l)).map(l=>{const [n,...v]=l.trim().split(":");return [n,v.join(":").trim()];}));
const seen=new Set();
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,"http://localhost").pathname;let p=path.resolve(root,"."+url);if(p!==root&&!p.startsWith(root+path.sep))throw Error("invalid path");if(url.startsWith("/data/")){const file=path.join(candidate,path.basename(url));try{if((await stat(file)).isFile()){p=file;seen.add(url);}}catch{if(["/data/cards.json","/data/point-cards.json","/data/starters.json","/data/directory-index.json"].includes(url)||url.startsWith("/data/format-"))throw Error("candidate data required");}}if((await stat(p)).isDirectory())p=path.join(p,"index.html");res.writeHead(200,{...headers,"Content-Type":({".html":"text/html",".mjs":"text/javascript",".css":"text/css",".json":"application/json"})[path.extname(p)]||"application/octet-stream"});res.end(await readFile(p));}catch{res.writeHead(404);res.end("Not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port;
let browser;const results=[];
try{browser=await chromium.launch({headless:true});for(const r of routes){
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"}),errors=[];page.on("pageerror",e=>errors.push(e.message));let outcome={path:r.path,kind:r.kind,ok:false};
 try{await page.goto(base+r.path);await page.waitForFunction(()=>performance.getEntriesByName("cw-workspace-ready").length>0,{},{timeout:25000});
 const requireVisible=async selector=>{await page.locator(selector).first().waitFor({state:"visible",timeout:10000});};
 if(r.kind==="builder"){await requireVisible("#results [data-add]");await page.locator("#results [data-add]").first().click();await requireVisible("#deck [data-inc]");}
 else if(r.kind==="tester"){await requireVisible("#tester-sample");await page.locator("#tester-sample").click();assert.equal(await page.locator("[data-zone-count=hand]").textContent(),"5");}
 else if(r.kind==="pack"||r.kind==="draft"){await requireVisible("#open");await page.locator("#open").click();await requireVisible("#opened .card-emblem");}
 else if(r.kind==="theme"){await requireVisible("#load-starter");await page.locator("#load-starter").click();await requireVisible("#deck [data-inc]");assert.ok((await page.locator("#starter-status").innerText()).includes("Practice deck loaded"));assert.ok(await page.locator("#deck [data-inc]").count()>0);}
 else if(r.kind==="database"||r.kind==="set"){await requireVisible("#results [data-view]");await page.locator("#results [data-view]").first().click();await requireVisible("#detail h3");if(r.kind==="database"){await page.locator("#query").fill("Maliss <P> Dormouse");const card=page.locator('#results [data-view="32061192"]');await card.waitFor({state:"visible",timeout:10000});await card.click();assert.equal(await page.locator("#detail h3").textContent(),"Maliss <P> Dormouse");assert.equal(await page.locator("#detail h3").locator("p").count(),0);}}
 else if(r.kind==="ban"){await requireVisible("#banrows");assert.ok((await page.locator("#banrows").innerText()).includes("matches"));}
 else if(r.kind==="banmaker"){await requireVisible("#add-rule");await page.locator("#rule-id").fill("89631139");await page.locator("#add-rule").click();assert.ok((await page.locator("#banrows").innerText()).includes("89631139"));}
 else if(r.kind==="points"){await requireVisible("#q");await page.locator("#q").fill("Blue-Eyes");await requireVisible("#status");assert.ok((await page.locator("#status").innerText()).includes("Known deck points"));}
 else if(r.kind==="maker"){await requireVisible("#canvas");await page.locator("#name").fill("Migration test");assert.ok(await page.locator("#canvas").evaluate(e=>e.width>0&&e.height>0));}
 else {await requireVisible("#list a");await page.locator("#filter").fill("");assert.ok(await page.locator("#list a").count()>0);}
 assert.deepEqual(errors,[]);outcome.ok=true;
 }catch(e){outcome.error=String(e.message).slice(0,500);}
 results.push(outcome);await page.close();
 }}finally{await browser?.close();server.close();const byKind=Object.fromEntries(["core","theme","set"].map(k=>{const rows=results.filter(x=>k==="core"?!["theme","set"].includes(x.kind):x.kind===k);return [k,{total:rows.length,passed:rows.filter(x=>x.ok).length}]}));const report={total:results.length,passed:results.filter(x=>x.ok).length,byKind,results,servedCandidateFiles:[...seen].sort(),legacyRuleReferencesUsedForCompatibilityOnly:true,productionApproved:false};await writeFile("reports/community-candidate-browser.json",JSON.stringify(report,null,2));console.log("COMMUNITY_BROWSER "+JSON.stringify(report));}
if(results.length!==75||results.filter(x=>x.kind==="theme").length!==40||results.filter(x=>x.kind==="set").length!==15||results.some(x=>!x.ok))process.exitCode=1;
