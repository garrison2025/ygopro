import {chromium} from "playwright";
import {createServer} from "node:http";import {readFile,stat,mkdir} from "node:fs/promises";import path from "node:path";import assert from "node:assert/strict";
const root=path.resolve("dist");
const server=createServer(async(req,res)=>{try{let p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(p!==root&&!p.startsWith(root+path.sep))throw Error("outside root");if((await stat(p)).isDirectory())p=path.join(p,"index.html");const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",".json":"application/json"}[path.extname(p)]||"application/octet-stream";res.writeHead(200,{"Content-Type":mime});res.end(await readFile(p));}catch{res.writeHead(404);res.end("Not found");}});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const base="http://127.0.0.1:"+server.address().port;
let browser;await mkdir("reports/ui",{recursive:true});
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const go=async route=>{await page.goto(base+route);await page.locator("main h1").waitFor();};
 const dimensions=async()=>page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,viewport:innerWidth,viewportHeight:innerHeight}));
 const noOverflow=async route=>{const d=await dimensions();assert.ok(d.width<=d.viewport+1,route+" horizontal overflow "+JSON.stringify(d));return d;};
 await go("/");assert.equal(await page.locator(".feature-tile").count(),6);const home=await noOverflow("desktop home");assert.ok(home.height<=1000,"Desktop home is too tall: "+home.height);
 await page.screenshot({path:"reports/ui/home-desktop.png",fullPage:true});
 await go("/deck-builder/");await page.locator("#results [data-add]").first().waitFor();const builder=await noOverflow("desktop builder");assert.ok(builder.height<=1100,"Builder page is too tall "+builder.height);
 assert.ok(await page.locator("#results").evaluate(e=>e.scrollHeight>e.clientHeight),"card pool must scroll within workspace");
 await page.locator("#results [data-add]").first().click();assert.ok(await page.locator("#deck [data-inc]").count()>0,"add card failed");await page.locator("#undo").click();assert.equal(await page.locator("#deck [data-inc]").count(),0,"undo failed");await page.locator("#redo").click();
 await page.locator(".library summary").click();await page.locator("#deck-name").fill("UI smoke deck");await page.locator("#save-slot").click();assert.ok(await page.locator("#saved-slots option").count()>0);await page.locator(".library summary").click();
 await page.screenshot({path:"reports/ui/builder-desktop.png",fullPage:true});
 await go("/deck-tester/");await page.locator("#calculate").waitFor();await page.locator("#calculate").click();assert.ok((await page.locator("#prob").textContent()).includes("%"));await page.locator("#n").fill("1");await page.locator("#calculate").click();assert.ok(!(await page.locator("#prob").textContent()).includes("%"),"invalid draw parameters should not show probability");await page.locator("#n").fill("40");await page.locator("#calculate").click();assert.ok((await page.locator("#prob").textContent()).includes("%"));
 await go("/pack-simulator/");await page.locator("#open").waitFor();await page.locator("#open").click();assert.equal(await page.locator("#opened .card").count(),9);
 await go("/card-maker/");await page.locator("#canvas").waitFor();assert.ok(await page.locator("#canvas").evaluate(c=>c.getContext("2d").getImageData(20,20,1,1).data[3]>0));
 await go("/genesys-points-list/");await page.locator("#rows .deckrow").first().waitFor();
 await page.setViewportSize({width:390,height:844});await go("/");const mobileHome=await noOverflow("mobile home");await page.screenshot({path:"reports/ui/home-mobile.png",fullPage:true});await page.locator(".mobile-nav summary").click();assert.ok(await page.locator(".mobile-nav a[href='/banlist/']").isVisible());await page.locator(".mobile-nav summary").click();
 await go("/deck-builder/");await page.locator(".workspace-tabs button").first().waitFor();assert.equal(await page.locator(".workspace>.panel:visible").count(),1);await page.locator(".workspace-tabs button").nth(1).click();assert.ok(await page.locator("#deck").isVisible());await page.locator(".workspace-tabs button").nth(2).click();assert.ok(await page.locator("#export").isVisible());await page.locator(".workspace-tabs button").nth(0).click();assert.ok(await page.locator("#query").isVisible());const mobileBuilder=await noOverflow("mobile builder");await page.screenshot({path:"reports/ui/builder-mobile.png",fullPage:true});
 await go("/card-database/");await page.locator("#results [data-view]").first().waitFor();await page.locator("#results [data-view]").first().click();assert.ok(await page.locator("#detail h3").isVisible(),"mobile card detail auto-selection failed");await noOverflow("mobile database");
 assert.deepEqual(errors,[]);console.log("Browser UI checks passed",JSON.stringify({home,builder,mobileHome,mobileBuilder}));
}finally{await browser?.close();server.close();}
