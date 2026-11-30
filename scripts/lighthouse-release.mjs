import {createServer} from "node:http";
import {readFile,stat,mkdir,writeFile,readdir} from "node:fs/promises";
import {resolve,sep,extname,join} from "node:path";
import {gzipSync,brotliCompressSync} from "node:zlib";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
const root=resolve("dist"),reportDir="reports/lighthouse";
const headers=await readFile(join(root,"_headers"),"utf8");
const common=Object.fromEntries(headers.split("\n").filter(s=>/^  [^:]+:/.test(s)).map(s=>{const i=s.indexOf(":");return [s.slice(2,i),s.slice(i+1).trim()]}));
const catalogPath=join(root,"data/cards.json"),catalogRaw=await readFile(catalogPath),catalogVariants={br:brotliCompressSync(catalogRaw),gzip:gzipSync(catalogRaw)};const compressed=new Map([[catalogPath,catalogVariants]]);for(const dir of ["assets","data"]){for(const entry of await readdir(join(root,dir))){const p=join(root,dir,entry);if(p===catalogPath||!(await stat(p)).isFile()||!/[.](mjs|css|json)$/.test(p))continue;const raw=await readFile(p);if(raw.length>1024)compressed.set(p,{br:brotliCompressSync(raw),gzip:gzipSync(raw)});}}
// Model static CDN delivery for the measured HTML documents as well as scripts and JSON.
for(const path of ["/","/deck-builder/","/genesys-deck-builder/","/card-database/","/pack-simulator/","/master-duel-deck-builder/","/duel-links-deck-builder/","/genesys-points-list/"]){const p=resolve(root,"."+path,"index.html");const raw=await readFile(p);compressed.set(p,{br:brotliCompressSync(raw),gzip:gzipSync(raw)});}
console.log("Static catalog bytes",JSON.stringify({raw:catalogRaw.length,br:catalogVariants.br.length,gzip:catalogVariants.gzip.length}));
const server=createServer(async(req,res)=>{try{
 let p=resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));if(p!==root&&!p.startsWith(root+sep))throw Error("outside root");
 if((await stat(p)).isDirectory())p=join(p,"index.html");
 let body=p===catalogPath?catalogRaw:await readFile(p);const mime={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".txt":"text/plain; charset=utf-8"}[extname(p)]||"application/octet-stream";
 const h={...common,"Content-Type":mime,"Vary":"Accept-Encoding"};
 if(body.length>1024&&/text|json/.test(mime)){const accept=req.headers["accept-encoding"]||"";if(/\bbr\b/.test(accept)){body=compressed.get(p)?.br||brotliCompressSync(body);h["Content-Encoding"]="br";}else if(/\bgzip\b/.test(accept)){body=compressed.get(p)?.gzip||gzipSync(body);h["Content-Encoding"]="gzip";}}
 res.writeHead(200,h);res.end(body);
 }catch{res.writeHead(404,common);res.end("Not found");}});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));await mkdir(reportDir,{recursive:true});
 const origin="http://127.0.0.1:"+server.address().port,paths=["/","/deck-builder/","/genesys-deck-builder/","/card-database/","/pack-simulator/","/master-duel-deck-builder/","/duel-links-deck-builder/","/genesys-points-list/"],results=[];
 let chrome;
 try{chrome=await chromeLauncher.launch({chromeFlags:["--headless","--no-sandbox","--disable-dev-shm-usage"]});
 for(const path of paths)for(let attempt=1;attempt<=3;attempt++){const name=(path==="/"?"home":path.split("/")[1])+"-"+attempt;const out=await lighthouse(origin+path,{port:chrome.port,output:["json","html"],logLevel:"error",onlyCategories:["performance","accessibility","best-practices"],formFactor:"mobile",throttlingMethod:"simulate"});if(!out?.lhr)throw Error("No Lighthouse report "+path);
 const {lhr}=out;await writeFile(join(reportDir,name+".json"),out.report[0]);await writeFile(join(reportDir,name+".html"),out.report[1]);const score=k=>Math.round((lhr.categories[k]?.score??0)*100);const metric=k=>lhr.audits[k]?.numericValue??null;
 const row={path,attempt,performance:score("performance"),accessibility:score("accessibility"),bestPractices:score("best-practices"),lcpMs:metric("largest-contentful-paint"),cls:metric("cumulative-layout-shift"),tbtMs:metric("total-blocking-time"),lcpElement:lhr.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet||null,workspaceReadyMs:lhr.audits["user-timings"]?.details?.items?.find(x=>x.name==="cw-workspace-ready")?.startTime??null,runtimeError:lhr.runtimeError?.message||null,failedAccessibility:lhr.categories.accessibility.auditRefs.filter(x=>x.weight>0&&lhr.audits[x.id]?.score===0).map(x=>({id:x.id,nodes:(lhr.audits[x.id].details?.items||[]).slice(0,4).map(i=>i.node?.snippet||i.node?.selector||"")}))};results.push(row);console.log(JSON.stringify(row));}
 }finally{if(chrome)await chrome.kill();await new Promise(r=>server.close(r));}
 const thresholds={performance:70,accessibility:90,bestPractices:90,lcpMs:4000,cls:0.25,tbtMs:600};
 const median=a=>[...a].sort((x,y)=>x-y)[1];
 const metrics=["performance","accessibility","bestPractices","lcpMs","cls","tbtMs"];
 const aggregates=paths.map(path=>{const samples=results.filter(r=>r.path===path);if(samples.length!==3)throw Error("Missing samples: "+path);return {path,...Object.fromEntries(metrics.map(k=>[k,samples.some(r=>r[k]===null)?null:median(samples.map(r=>r[k]))])),worstLcpMs:Math.max(...samples.map(r=>r.lcpMs??Infinity)),worstCls:Math.max(...samples.map(r=>r.cls??Infinity)),worstTbtMs:Math.max(...samples.map(r=>r.tbtMs??Infinity))};});
 const failures=aggregates.flatMap(r=>[...["performance","accessibility","bestPractices"].filter(k=>r[k]===null||r[k]<thresholds[k]).map(k=>r.path+" median "+k+" "+r[k]),...["lcpMs","cls","tbtMs"].filter(k=>r[k]===null||r[k]>thresholds[k]).map(k=>r.path+" median "+k+" "+r[k])]);
 // Every run must produce a valid report. Keep extreme outliers visible and fail on severe regressions.
 for(const r of results){if(r.runtimeError||metrics.some(k=>r[k]===null))failures.push(r.path+" run "+r.attempt+" invalid report");if(r.cls>0.25||r.tbtMs>600||r.lcpMs>5000)failures.push(r.path+" run "+r.attempt+" severe regression");}
 await writeFile(join(reportDir,"summary.json"),JSON.stringify({environment:"static CDN-like precompressed HTML, modules and JSON; simulated mobile; three independent cold Lighthouse runs per route; not field CWV",aggregation:"median of three for unchanged release budgets; individual severe-regression guards; all raw results preserved",thresholds,aggregates,results,failures},null,2));console.log("Median results:",JSON.stringify(aggregates));console.log("Failures:",JSON.stringify(failures));if(failures.length)process.exitCode=1;
