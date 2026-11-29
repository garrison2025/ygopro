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
 const origin="http://127.0.0.1:"+server.address().port,paths=["/","/deck-builder/","/genesys-deck-builder/","/card-database/","/pack-simulator/"],results=[];
 let chrome;
 try{chrome=await chromeLauncher.launch({chromeFlags:["--headless","--no-sandbox","--disable-dev-shm-usage"]});
 for(const path of paths){const name=path==="/"?"home":path.split("/")[1];const out=await lighthouse(origin+path,{port:chrome.port,output:["json","html"],logLevel:"error",onlyCategories:["performance","accessibility","best-practices"],formFactor:"mobile",throttlingMethod:"simulate"});if(!out?.lhr)throw Error("No Lighthouse report "+path);
 const {lhr}=out;await writeFile(join(reportDir,name+".json"),out.report[0]);await writeFile(join(reportDir,name+".html"),out.report[1]);const score=k=>Math.round((lhr.categories[k]?.score??0)*100);const metric=k=>lhr.audits[k]?.numericValue??null;
 const row={path,performance:score("performance"),accessibility:score("accessibility"),bestPractices:score("best-practices"),lcpMs:metric("largest-contentful-paint"),cls:metric("cumulative-layout-shift"),tbtMs:metric("total-blocking-time"),lcpElement:lhr.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet||null,runtimeError:lhr.runtimeError?.message||null};results.push(row);console.log(JSON.stringify(row));}
 }finally{if(chrome)await chrome.kill();await new Promise(r=>server.close(r));}
 const thresholds={performance:70,accessibility:90,bestPractices:90,lcpMs:4000,cls:0.25,tbtMs:600};
 const failures=results.flatMap(r=>[...["performance","accessibility","bestPractices"].filter(k=>r[k]<thresholds[k]).map(k=>r.path+" "+k+" "+r[k]),...["lcpMs","cls","tbtMs"].filter(k=>r[k]===null||r[k]>thresholds[k]).map(k=>r.path+" "+k+" "+r[k]),...(r.runtimeError?[r.path+" "+r.runtimeError]:[])]);
 await writeFile(join(reportDir,"summary.json"),JSON.stringify({environment:"local static production-like compressed server, catalog precompressed once before audit (CDN-like); simulated mobile; one run per route; not real device or field CWV",thresholds,results,failures},null,2));console.log("Failures:",JSON.stringify(failures));if(failures.length)process.exitCode=1;
