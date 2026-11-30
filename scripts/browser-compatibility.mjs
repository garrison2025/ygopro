import {chromium,firefox,webkit} from "playwright";
import {createServer} from "node:http";
import {readFile,stat,mkdir,writeFile} from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import {routes} from "../src/routes.mjs";
const root=path.resolve("dist");
const headers=Object.fromEntries((await readFile(path.join(root,"_headers"),"utf8")).split(/\r?\n/).filter(x=>/^\s+[A-Za-z-]+:/.test(x)).map(x=>{const [k,...v]=x.trim().split(":");return [k,v.join(":").trim()]}));
const server=createServer(async(req,res)=>{try{let p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(p!==root&&!p.startsWith(root+path.sep))throw Error("outside root");if((await stat(p)).isDirectory())p=path.join(p,"index.html");const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",".json":"application/json"}[path.extname(p)]||"application/octet-stream";res.writeHead(200,{...headers,"Content-Type":mime});res.end(await readFile(p));}catch{res.writeHead(404);res.end("Not found");}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port;
const results=[],failures=[];await mkdir("reports/compatibility",{recursive:true});
const core=routes.slice(0,20);
assert.equal(core.length,20);
try{
 for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
  let browser;
  try{browser=await engine.launch({headless:true});
   for(const width of (name==="chromium"?[360,390,768,1024,1440]:[360,768,1440])){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce",acceptDownloads:true});
    let errors=[],outbound=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==base)outbound.push(r.url());});
    const go=async p=>{const response=await page.goto(base+p,{timeout:20000});assert.equal(response.status(),200);await page.locator("main h1").waitFor({timeout:10000});if(p!=="/")await page.waitForFunction(()=>performance.getEntriesByName("cw-workspace-ready").length===1,{},{timeout:20000});};
    for(const p of ["/",...core.map(r=>r.path)]){
     errors=[];outbound=[];
     try{await go(p);const sizes=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert.ok(sizes.scroll<=sizes.width+1,"horizontal overflow "+JSON.stringify(sizes));assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);results.push({engine:name,width,path:p,ok:true});}
     catch(e){results.push({engine:name,width,path:p,ok:false,error:e.message});failures.push(name+" "+width+" "+p+": "+e.message);await page.screenshot({path:"reports/compatibility/"+name+"-"+width+"-"+(p.split("/")[1]||"home")+".png"}).catch(()=>{});}
    }
    try{await go("/deck-builder/");await page.locator("#results [data-add]").first().click();assert.ok(await page.locator("#deck [data-inc]").count()>0);await page.reload();await page.waitForFunction(()=>performance.getEntriesByName("cw-workspace-ready").length===1);assert.ok(await page.locator("#deck [data-inc]").count()>0);await go("/pack-simulator/");await page.locator("#open").click();await page.waitForFunction(()=>/^\d+ virtual pulls/.test(document.querySelector("#summary")?.textContent||""));assert.equal(await page.locator("#opened .card").count(),9);assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);results.push({engine:name,width,path:"local persistence and pack opening",ok:true});}catch(e){failures.push(name+" "+width+" interaction: "+e.message);results.push({engine:name,width,path:"local persistence and pack opening",ok:false,error:e.message});}
    await page.close();
   }
  }catch(e){failures.push(name+" browser: "+e.message);}finally{await browser?.close();}
 }
}finally{server.close();await writeFile("reports/compatibility/summary.json",JSON.stringify({environment:"Playwright simulated viewports; not physical devices",results,failures},null,2));console.log("Compatibility results",JSON.stringify({passed:results.filter(x=>x.ok).length,total:results.length,failures}));}
if(failures.length||results.length!==242)process.exitCode=1;
