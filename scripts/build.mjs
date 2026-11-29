import {mkdir,writeFile,readFile,cp,rm,readdir,stat} from "node:fs/promises";
import {routes} from "../src/routes.mjs";
const e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const brand="Card Workshop";
const plan=JSON.parse(await readFile("research/page-seo.json","utf8"));
const meta=new Map(plan.map(p=>[p.path,p]));
if(meta.size!==75||routes.some(r=>!meta.has(r.path)))throw Error("V2 route mapping mismatch");
const out="dist";
await rm(out,{recursive:true,force:true});await mkdir(out+"/assets",{recursive:true});
for(const f of ["app.mjs","engine.mjs","routes.mjs","rules.mjs","catalog.mjs","style.css"])await cp("src/"+f,out+"/assets/"+f);
await mkdir(out+"/data",{recursive:true});
try{await cp("data/cards.json",out+"/data/cards.json");}catch(err){if(err.code!=="ENOENT")throw err;await writeFile(out+"/data/cards.json",JSON.stringify({source:null,reviewed:false,cards:[]}));}
try{await cp("data/formats.json",out+"/data/formats.json");}catch(err){if(err.code!=="ENOENT")throw err;await writeFile(out+"/data/formats.json",JSON.stringify({formats:{},officialVerified:false}));}
const links=rs=>rs.map(r=>'<a class="tool-link" href="'+e(r.path)+'">'+e(r.title)+'</a>').join("");
const main=routes.slice(0,20);
const pages=[{path:"/",title:"Build. Test. Refine.",kind:"home",scope:""},...routes,{path:"/about/",title:"About Card Workshop",kind:"about",scope:""},{path:"/privacy/",title:"Privacy",kind:"privacy",scope:""},{path:"/sources/",title:"Data sources & rights",kind:"sources",scope:""}];
function body(r){
 if(r.kind==="home")return '<section class="hero"><span class="eyebrow">LOCAL-FIRST CARD TOOLS</span><h1>Build. Test. <em>Refine.</em></h1><p>Independent tools for designing decks, testing opening hands and exploring cards. No account required.</p><a class="primary" href="/deck-builder/">Open deck workspace →</a><a class="secondary" href="/deck-tester/">Test a hand</a></section><h2>Tool workspace</h2><div class="tool-grid">'+links(main)+'</div>';
 if(r.kind==="about")return '<h1>About Card Workshop</h1><p>Independent fan-oriented development preview. Not endorsed by or affiliated with Konami. Tools run locally; no competitive claims.</p>';
 if(r.kind==="privacy")return '<h1>Privacy</h1><p>Decks and imported card files are processed in your browser. Local storage persists deck settings on this device. No account, advertising or analytics is enabled in this preview. Hosting providers may retain standard request logs.</p>';
 if(r.kind==="sources")return '<h1>Data sources &amp; rights</h1><p>Catalog integration: <a href="https://ygoprodeck.com/api-guide/">YGOPRODeck API</a>. Rules require independent review against <a href="https://www.yugioh-card.com/en/">official sources</a>. No original card artwork is bundled. API access is not a commercial redistribution license. This is an unverified development preview.</p>';
 return '<div class="pagehead"><span class="eyebrow">CARD WORKSHOP / '+e(r.kind.toUpperCase())+'</span><h1>'+e(r.title)+'</h1><p>Local tools • Development preview • Data and rule coverage are not certified.</p></div><div id="app" data-kind="'+e(r.kind)+'" data-scope="'+e(r.scope)+'" aria-live="polite"><p>Loading workspace…</p></div><section class="panel notes"><h2>Related tools</h2><div class="tool-grid">'+links((meta.get(r.path)?.internal_links||"").split(";").map(s=>routes.find(x=>x.path===s.trim())).filter(Boolean))+'</div></section>';
}
for(const r of pages){
 const dir=out+r.path;await mkdir(dir,{recursive:true});
 await writeFile(dir+"index.html",'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e((meta.get(r.path)?.title||r.title+" | {Brand}").replace("{Brand}",brand))+'</title><meta name="description" content="'+e(r.title+" — independent local-first development preview.")+'"><link rel="stylesheet" href="/assets/style.css"></head><body><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/"><span class="logo">◇</span> Card Workshop</a><nav><a href="/deck-builder/">Build</a><a href="/deck-tester/">Test</a><a href="/pack-simulator/">Packs</a><a href="/card-database/">Cards</a><a href="/formats/">Formats</a></nav></header><main id="main">'+body(r)+'</main><footer><span>Independent development preview · No affiliation</span><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/sources/">Sources</a></footer><script type="module" src="/assets/app.mjs"></script></body></html>');
}
await writeFile(out+"/robots.txt","User-agent: *\nDisallow: /\n");
await writeFile(out+"/_headers","/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'\n");
await writeFile(out+"/404.html",'<!doctype html><html lang="en"><title>Not found</title><h1>Page not found</h1><a href="/">Home</a></html>');
let files=0;async function walk(dir){for(const f of await readdir(dir)){const p=dir+"/"+f,s=await stat(p);if(s.isDirectory())await walk(p);else{files++;if(s.size>20*1024*1024)throw Error("File budget exceeded: "+p);}}}await walk(out);if(files>15000)throw Error("File count budget exceeded");console.log(routes.length+" planned routes; "+files+" built files; preview only.");
