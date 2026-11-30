import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {mkdir,writeFile,readFile,cp,rm,readdir,stat} from "node:fs/promises";
import {routes} from "../src/routes.mjs";
import {header,rail,home,pageHeading} from "../src/shell.mjs";
import {generateStarters} from "../src/starters.mjs";
import {catalogDirectory} from "../src/catalog.mjs";
import {sourceFacts,seoDescription,seoTitle} from "../src/geo-content.mjs";
import {pageContent,contentHTML,staticDirectory} from "../src/page-content.mjs";
import {buildReleaseMode,releasePolicy,seoHead,sitemap,structuredData,breadcrumbHTML} from "../src/release.mjs";
import {formatPath,dataPaths} from "../src/data-plan.mjs";
import {normalize} from "../src/engine.mjs";
import {applyPrintingCorrections} from "../src/printing-corrections.mjs";
import {preferredTCGSnapshot,withTCGSnapshot} from "../src/rules.mjs";
import {workspaceNotice} from "../src/workspace-notice.mjs";
import {writeBrandAssets,originalImagePaths} from "./brand-assets.mjs";
import {writeReleaseManifest} from "./release-manifest.mjs";
import {pointsMarkup} from "../src/points-workspace.mjs";
const e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const brand="Duel Card Tools";
const plan=JSON.parse(await readFile("research/page-seo.json","utf8"));
const meta=new Map(plan.map(p=>[p.path,p]));
if(meta.size!==75||routes.some(r=>!meta.has(r.path)))throw Error("V2 route mapping mismatch");
const pages=[{path:"/",title:"Build. Test. Refine.",kind:"home",scope:""},...routes,{path:"/about/",title:"About Duel Card Tools",kind:"about",scope:""},{path:"/privacy/",title:"Privacy",kind:"privacy",scope:""},{path:"/sources/",title:"Data sources & rights",kind:"sources",scope:""},{path:"/terms/",title:"Terms of Use",kind:"terms",scope:""},{path:"/credits/",title:"Credits & Attributions",kind:"credits",scope:""},{path:"/contact/",title:"Contact & Corrections",kind:"contact",scope:""},{path:"/changelog/",title:"Changelog",kind:"changelog",scope:""}];
const rawPolicy=JSON.parse(await readFile("release-policy.json","utf8"));const policy=releasePolicy(rawPolicy,pages.map(r=>r.path),buildReleaseMode(rawPolicy,process.env));
if(process.env.RELEASE_POLICY_FILE)throw Error("External release policy overrides are not supported");
// Pages' existing Git-integrated build is an independent, fail-closed static gate.
const pagesGate=process.env.CF_PAGES==="1";
const gate=(args,env=process.env)=>{const r=spawnSync(process.execPath,args,{env,stdio:"inherit"});if(r.error)throw r.error;if(r.status!==0)throw Error("Cloudflare build gate failed: "+args.join(" "));};
if(pagesGate){
 gate(["--test"]);
 {
  const env={...process.env,GITHUB_SHA:process.env.CF_PAGES_COMMIT_SHA};
  delete env.CF_PAGES;delete env.CF_PAGES_BRANCH;delete env.RELEASE_MODE;
  gate(["scripts/rehearse-production.mjs"],env);
 }
}
const out="dist";
await rm(out,{recursive:true,force:true});await mkdir(out+"/assets",{recursive:true});await writeBrandAssets(out);
for(const f of ["app.mjs","catalog-worker.mjs","simulation-worker.mjs","engine.mjs","routes.mjs","rules.mjs","catalog.mjs","playtest.mjs","analysis-tools.mjs","starters.mjs","event-decks.mjs","competitive-references.mjs","historical.mjs","digital-rules.mjs","collection.mjs","artwork.mjs","data-plan.mjs","versioned-data.mjs","points-workspace.mjs","genesys-announcements.mjs","tool-depth.mjs"])await cp("src/"+f,out+"/assets/"+f);
// Content-addressed CSS prevents stale edge/browser caches from mixing releases.
const stylesheet=await readFile("src/style.css");const stylesheetPath="/assets/style-"+createHash("sha256").update(stylesheet).digest("hex")+".css";await writeFile(out+stylesheetPath,stylesheet);
// Keep the stable public entry URL; static home/trust pages never load the workspace module graph.
await cp("src/app.mjs",out+"/assets/workspace.mjs");
await writeFile(out+"/assets/app.mjs",'const start=()=>import("./workspace.mjs").catch(e=>{document.querySelector("#app").textContent="Unable to initialize: "+e.message;});if(document.querySelector("#app")){if(document.visibilityState==="hidden")start();else{let started=false;const once=()=>{if(started)return;started=true;start();};requestAnimationFrame(()=>requestAnimationFrame(once));setTimeout(once,150);}}\n');
await mkdir(out+"/data",{recursive:true});
try{await cp("data/cards.json",out+"/data/cards.json");}catch(err){if(err.code!=="ENOENT")throw err;await writeFile(out+"/data/cards.json",JSON.stringify({source:null,reviewed:false,cards:[]}));}
try{await cp("data/formats.json",out+"/data/formats.json");}catch(err){if(err.code!=="ENOENT")throw err;await writeFile(out+"/data/formats.json",JSON.stringify({formats:{},officialVerified:false}));}
const snapshot=JSON.parse(await readFile(out+"/data/cards.json","utf8"));
// The bundled snapshot is normalized once at build time; local user imports still use runtime normalization.
snapshot.cards=normalize(snapshot.cards);
if(snapshot.cards.length)console.log("Verified printing corrections",JSON.stringify(applyPrintingCorrections(snapshot.cards,{strict:true})));
// Public catalog uses factual fields only; never publish arbitrary upstream metadata,
// artwork URLs, descriptions or embedded card images in the distributed snapshot.
const publicCardKeys=new Set(["id","name","type","race","attribute","atk","def","level","archetype","sets","ban"]);
const publicSetKeys=new Set(["name","code","rarity"]);
for(const card of snapshot.cards){
 if(Object.keys(card).some(k=>!publicCardKeys.has(k))||card.sets.some(s=>Object.keys(s).some(k=>!publicSetKeys.has(k))))throw Error("Non-factual public catalog field: "+card.id);
 if(!card.ban||typeof card.ban!=="object"||Array.isArray(card.ban))card.ban={};
 card.ban=Object.fromEntries(Object.entries(card.ban).filter(([k,v])=>/^ban_(tcg|ocg|goat)$/.test(k)&&["Forbidden","Limited","Semi-Limited","Unrestricted"].includes(v)));
}
snapshot.normalizedSchema=1;await writeFile(out+"/data/cards.json",JSON.stringify(snapshot));
// Points lookup needs only identity and type; retain every ID for imported rule validation.
await writeFile(out+"/data/point-cards.json",JSON.stringify({normalizedSchema:1,cards:snapshot.cards.map(({id,name,type})=>({id,name,type}))}));
const formatSnapshot=JSON.parse(await readFile(out+"/data/formats.json","utf8"));
try{const edison=JSON.parse(await readFile("data/edison.json","utf8"));formatSnapshot.formats.Edison=edison;await writeFile(out+"/data/formats.json",JSON.stringify(formatSnapshot));}catch(err){if(err.code!=="ENOENT")throw err;}
try{const md=JSON.parse(await readFile("data/master-duel.json","utf8"));Object.assign(formatSnapshot.formats["Master Duel"],md);await writeFile(out+"/data/formats.json",JSON.stringify(formatSnapshot));}catch(err){if(err.code!=="ENOENT")throw err;}
const dlRules=JSON.parse(await readFile("data/duel-links-rules.json","utf8"));Object.assign(formatSnapshot.formats["Duel Links"],dlRules);
const mdRarity=JSON.parse(await readFile("data/master-duel-rarity.json","utf8"));formatSnapshot.formats["Master Duel"].rarities=mdRarity;
const regional=JSON.parse(await readFile("data/regional-rules.json","utf8"));if(formatSnapshot.formats.TCG)formatSnapshot.formats.TCG=withTCGSnapshot(formatSnapshot.formats.TCG,preferredTCGSnapshot(regional.snapshots||[]));
await writeFile(out+"/data/formats.json",JSON.stringify(formatSnapshot));
for(const [name,data] of Object.entries(formatSnapshot.formats||{})){const path=formatPath(name);if(path)await writeFile(out+path,JSON.stringify(data));}
await cp("data/regional-rules.json",out+"/data/regional-rules.json");
await writeFile(out+"/data/regional-genesys.json",JSON.stringify({schema:1,snapshots:(regional.snapshots||[]).filter(s=>s.format==="Genesys")}));
const directoryIndex=catalogDirectory(snapshot.cards);await writeFile(out+"/data/directory-index.json",JSON.stringify(directoryIndex));
const starters=generateStarters(snapshot.cards,formatSnapshot);
await writeFile(out+"/data/starters.json",JSON.stringify({schema:1,starters}));
console.log("Practice deck coverage",starters.filter(x=>x.ready).length+"/"+starters.length, "unavailable",JSON.stringify(starters.filter(x=>!x.ready).map(x=>x.scope)));
if(snapshot.cards.length&&formatSnapshot.formats?.TCG&&starters.some(x=>!x.ready))throw Error("Practice deck generation incomplete");
const stats={formats:Object.keys(formatSnapshot.formats||{}).length,cards:snapshot.cards.length,sets:new Set(snapshot.cards.flatMap(c=>c.sets.map(s=>s.name))).size};
const links=rs=>rs.map(r=>'<a class="tool-link" href="'+e(r.path)+'">'+e(r.title)+'</a>').join("");
const context={cards:snapshot.cards,byId:new Map(snapshot.cards.map(c=>[c.id,c])),starters,directoryIndex,formats:formatSnapshot.formats,regional:regional.snapshots||[]};

const contactLink=policy.contact?'<!--email_off--><a href="mailto:'+e(policy.contact)+'">'+e(policy.contact)+'</a><!--/email_off-->':"";
const contactHTML=policy.contact?'<p>Contact: '+contactLink+'</p>':'<p>Public contact details will be provided with the formal release.</p>';
function body(r){
 if(r.kind==="home")return home(stats,policy.mode);
 if(r.kind==="about")return '<h1>About Duel Card Tools</h1><p>Independent fan-oriented toolkit'+(policy.mode==="preview"?" (development preview)":"")+'. Not endorsed by or affiliated with Konami. Tools run locally; no competitive claims.</p><h2>Terms of use</h2><p>Free tools for personal deck planning, practice and reference. Respect third-party intellectual property and use only files you are entitled to use. Calculations and community snapshots may contain errors or become outdated; verify event and in-game rules before relying on results. No purchases, wagering or prizes in the simulator. Nothing here limits rights you have under applicable law.</p>'+contactHTML;
 if(r.kind==="privacy")return '<h1>Privacy</h1><p>Decks and imported card files are processed in your browser. Local storage persists deck settings on this device. Optional user-selected images are resized and saved in browser IndexedDB, not sent to a server; images are excluded from JSON backups. No account, advertising or analytics is enabled in this build. Hosting providers may retain standard request logs.</p><h2>Local data and choices</h2><p>Export a backup before clearing browser site data. You can remove this site’s local storage and IndexedDB through your browser settings; this removes saved decks and local artwork. External links are governed by the destination’s own policies. If you contact us, your message and reply address are used to respond. No ad or analytics tracking is enabled; we will update this notice before introducing it.</p>'+contactHTML;
 if(r.kind==="sources")return '<h1>Data sources &amp; rights</h1><p>Catalog integration: <a href="https://ygoprodeck.com/api-guide/">YGOPRODeck API</a>. Edison uses a frozen community API card pool and the <a href="https://img.yugioh-card.com/en/downloads/alt_format/2010-03-01.pdf">March 2010 official Advanced restriction list</a>. Historical card effects and rulings are not verified. Dated regional TCG, OCG, Genesys and Master Duel community references: <a href="https://github.com/DawnbrandBots/yaml-yugi-limit-regulation">YAML Yugi limit regulations</a>, with identity mapping from YGOPRODeck. Duel Links Speed Duel uses shared limit groups. The October 8, 2026 community reference contains 273 records, with 269 exact local identities after release-pool reconciliation; four are checked by name only. The December 1 changes are date-gated. Master Duel digital rarity data supports estimated crafting costs, not verified craftability. Other rules require independent review against <a href="https://www.yugioh-card.com/en/">official sources</a>. No original card artwork is bundled. API access is not a commercial redistribution license. Community data and source matching do not certify official legality or commercial redistribution rights. Yu-Gi-Oh! and associated marks belong to their respective owners; references identify the game, not sponsorship. The independent site interface and original calculations are not official game content.'+(policy.mode==="preview"?" This is a development preview.":"")+'</p><h2>Corrections and rights concerns</h2><p>Report the affected page, card or dataset, the relevant source, and the correction or rights concern. We will review and correct or remove material where appropriate.</p><h2>Public data and artwork policy</h2><p>Our catalog contains factual identifiers, names, categories, game statistics, set identifiers and recorded restrictions. It does not reproduce the official card-image library or full effect text. The <a href="https://ygoprodeck.com/api-guide/">YGOPRODeck API guide</a> encourages local caching and prohibits continuous image hotlinking; its <a href="https://ygoprodeck.com/">website content terms</a> are separate from API access. The <a href="https://github.com/DawnbrandBots/yaml-yugi-limit-regulation">YAML Yugi pipeline</a> provides versioned rule facts; its software license does not grant rights to official game assets. See <a href="https://www.konami.com/yugioh/information/22081">Konami’s notice on unauthorized image reproduction</a>.</p><p>Original category emblems and fan-card layouts are used instead of publisher art. You may optionally supply artwork or card text that you have the right to use; these files stay on your device. Card details link to the official database for complete text and imagery. No paid API, official logo, hotlinked card art, or claim of endorsement is included. This review identifies a lower-risk factual-data approach, not a legal opinion or a grant of commercial rights.</p>'+contactHTML;

 if(r.kind==="terms")return '<h1>Terms of Use</h1><p>Duel Card Tools is an independent, free fan-oriented set of browser tools. It is not produced, sponsored, endorsed or maintained by Konami or any card publisher. Yu-Gi-Oh! and related names and marks belong to their respective owners.</p><h2>Permitted use</h2><p>You may use the tools for personal deck planning, probability practice, reference and original fan-card design. You are responsible for ensuring that any file, image, card text or other material you import is lawful for you to use. User-selected files are processed locally by your browser and are not uploaded by these tools.</p><h2>Accuracy and availability</h2><p>Card catalog fields, community snapshots, historical deck transcriptions, restriction lists and simulator models may be incomplete, delayed or incorrect. A successful structural check is not official tournament certification. Confirm the current rules, card text, errata, event policy and effective date with the relevant official source before relying on a result. Simulated pack results are training models, not guaranteed product odds. No deck-strength, win-rate or competitive-placement guarantee is made.</p><h2>Third-party material</h2><p>Third-party names and links are provided for identification and reference. API availability, public visibility, source attribution or a disclaimer does not itself grant copyright, trademark or commercial redistribution rights. Do not use the site to upload or redistribute material you do not have rights to use. Rights notices and correction requests are handled through the contact page.</p><h2>No warranty</h2><p>The tools are provided free of charge and on an as-available basis, without guarantees of uninterrupted service, completeness or fitness for a particular purpose, to the extent permitted by applicable law. Nothing in these terms excludes rights that cannot legally be excluded. We may correct, restrict or remove data and features when needed.</p><h2>Changes</h2><p>These terms may be updated as the service changes. The changelog records material product updates. Continued use after a change is subject to the revised terms where permitted by law.</p>'+contactHTML;
 if(r.kind==="credits")return '<h1>Credits &amp; Attributions</h1><p>Duel Card Tools is an independent project. The following sources are used as factual references or data inputs; their presence here is not a claim of endorsement or a blanket licence to redistribute third-party assets.</p><ul><li><a href="https://ygoprodeck.com/api-guide/">YGOPRODeck API documentation</a> — card identifiers, names, categories, statistics and recorded set facts used in the bundled factual snapshot. The API terms and image guidance apply separately; no official card-image library or full effect text is bundled.</li><li><a href="https://www.yugioh-card.com/en/rulebook/">Konami official rulebook</a> — rules reference.</li><li><a href="https://www.yugioh-card.com/en/limited/">Konami Forbidden &amp; Limited Lists</a> — official regional list references, subject to the snapshot date shown by each dataset.</li><li><a href="https://www.yugioh-card.com/en/genesys/">Konami Genesys</a> — official format information.</li><li><a href="https://github.com/DawnbrandBots/yaml-yugi-limit-regulation">YAML Yugi limit-regulation project</a> — community-maintained, versioned digital-format reference data; not official certification.</li><li><a href="https://www.goatformat.com/cardpool.html">GoatFormat</a> — historical GOAT card-pool reference.</li><li><a href="https://edisonformat.net/rules/rulebook">Edison Format</a> — community historical rules and errata references.</li></ul><h2>Original work</h2><p>The site interface, original category emblems, browser workflows, calculations, data validation and fan-card layout are project-created. Optional artwork imported by a user remains on that user’s device. No official logo, official card-back design or publisher card art is bundled in this release.</p><h2>Corrections</h2><p>If an attribution, factual field or rights statement is incorrect, use the contact page with the exact page, field and source.</p>'+contactHTML;
 if(r.kind==="contact")return '<h1>Contact &amp; Corrections</h1><p>For a functional bug, factual correction or broken source link, use the contact email below when configured. Include the page URL, affected card ID or field, expected result and supporting source. Do not include passwords or unnecessary private information.</p>'+(policy.contact?'<p>For private privacy, copyright or other rights notices, email '+contactLink+'.</p>':'<p><strong>Formal production contact is not yet configured.</strong> A public email address must be supplied and verified before production indexing or commercial launch. No public contact channel is available in this preview.</p>')+'<p>We cannot guarantee an individual response time. Corrections are reviewed against the cited source and the relevant data version.</p>';
 if(r.kind==="changelog")return '<h1>Changelog</h1><p>Material product and data changes are listed here. Data-source refresh dates are shown separately in each tool where available; this page does not imply that every external source is continuously live.</p><h2>2026-11-30 · Historical formats and release readiness</h2><ul><li>Corrected GOAT historical deck-size handling: at least 40 Main Deck cards, no game-rule Fusion Deck maximum, and the original 0-or-15 Side Deck rule.</li><li>Added local YDK file preview and explicit import to the deck builders.</li><li>Added source-attributed GOAT LCQ 2026.3 and Edison 2010 reference lists; the Edison list is labelled as a community transcription, not an independently verified original registration.</li><li>Moved bundled catalog parsing and ID indexing into a dedicated module worker to reduce main-thread blocking.</li><li>Added visible breadcrumbs, index-gated structured data and static trust pages. Production indexing remains disabled until owner-controlled release settings are complete.</li></ul><h2>Data and release notes</h2><p>Card facts and restrictions are versioned snapshots, not a promise of real-time legality. No paid API, automatic advertising, account system or server-side deck storage is enabled.</p>';
 const guidance=workspaceNotice(r.kind,r.scope);
 return pageHeading(r)+(guidance?'<div class="status" id="workspace-guidance">'+e(guidance)+'</div>':"")+'<div id="app" data-kind="'+e(r.kind)+'" data-scope="'+e(r.scope)+'" aria-live="polite">'+(r.kind==="points"?pointsMarkup():'<p class="loading">Loading workspace…</p>')+'</div>'+contentHTML(r,context)+staticDirectory(r)+'<details class="related-tools"><summary>Related tools</summary><div class="tool-grid">'+links((meta.get(r.path)?.internal_links||"").split(";").map(s=>routes.find(x=>x.path===s.trim())).filter(Boolean))+'</div></details>';
}
for(const r of pages){
 const dir=out+r.path;await mkdir(dir,{recursive:true});
 const baseTitle=(r.path==="/"? "Yu-Gi-Oh! Deck Builder, Card Database & Free Duel Tools | {Brand}":meta.get(r.path)?.title||r.title+" | {Brand}").replace("{Brand}",brand);
 const title=seoTitle(r,baseTitle,context,meta.get(r.path)?.primary);
 const baseDescription=pageContent(r,context)?.[0]||({"/":"Free Yu-Gi-Oh! deck builder, opening hand tester, card database, pack simulator and format tools. Build, test and collect locally in your browser.","/about/":"About the independent Duel Card Tools fan toolkit and its limitations.","/privacy/":"How Duel Card Tools handles local decks, collections and imported files.","/sources/":"Duel Card Tools data sources, historical restriction snapshots and artwork limitations."})[r.path]||r.title;
 // Keep first paint independent of large catalog transfers. Route data fetches start in the workspace after paint.
 const preloads="";
 const description=seoDescription(r,baseDescription,context);
 const citations=routes.includes(r)?sourceFacts(r,context).sources.map(s=>s.url):[];
 const head=seoHead(policy,r.path,title,description)+structuredData(policy,r.path,title,description,brand,r,citations)+preloads;
 await writeFile(dir+"index.html",'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+'<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link rel="stylesheet" href="'+stylesheetPath+'">'+head+(policy.origin?'<meta property="og:image" content="'+e(policy.origin)+'/assets/social-card.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Duel Card Tools original toolkit identity">':"")+'</head><body class="page-'+e(r.kind)+'"><a class="skip" href="#main">Skip to content</a>'+header(r.path)+'<div class="site-shell">'+rail(r.path)+'<main id="main">'+breadcrumbHTML(r)+body(r)+'<footer><span>Independent '+(policy.mode==="preview"?"development preview":"fan toolkit")+' · No affiliation</span><a href="/about/">About</a><a href="/terms/">Terms</a><a href="/privacy/">Privacy</a><a href="/credits/">Credits</a><a href="/sources/">Sources</a><a href="/contact/">Contact</a><a href="/changelog/">Changelog</a></footer></main></div>'+ (routes.includes(r)?'<script type="module" src="/assets/app.mjs"></script>':'')+'</body></html>');
}
const xml=sitemap(policy);if(xml)await writeFile(out+"/sitemap.xml",xml);
await writeFile(out+"/robots.txt",policy.mode==="preview"?"User-agent: *\nDisallow: /\n":"User-agent: *\nAllow: /\nSitemap: "+policy.origin+"/sitemap.xml\n");
const sha=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||null;
await writeFile(out+"/build-info.json",JSON.stringify({commit:sha,mode:policy.mode,routes:routes.length,indexable:policy.index.size},null,2));
await writeFile(out+"/_headers","/*\n"+(policy.mode==="preview"?"  X-Robots-Tag: noindex, nofollow\n":"")+"  Cache-Control: no-transform\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'\n");
await writeFile(out+"/404.html",'<!doctype html><html lang="en"><title>Not found</title><h1>Page not found</h1><a href="/">Home</a></html>');
const manifest=await writeReleaseManifest(out,sha);console.log("Release manifest",JSON.stringify({commit:sha,files:manifest.files,rawBytes:manifest.rawBytes,maxFileBytes:manifest.maxFileBytes,workspaceGzipBytes:manifest.entries.find(x=>x.path==="/assets/workspace.mjs")?.gzipBytes}));
let files=0;async function walk(dir){for(const f of await readdir(dir)){const p=dir+"/"+f,s=await stat(p);if(s.isDirectory())await walk(p);else{files++;if(/\.(?:png|jpe?g|webp|gif|avif|svg|bmp|ico)$/i.test(f)&&!originalImagePaths.has(p.slice(out.length)))throw Error("Unreviewed image asset in public distribution: "+p);if(s.size>20*1024*1024)throw Error("File budget exceeded: "+p);}}}await walk(out);if(files>15000)throw Error("File count budget exceeded");const sizes=Object.fromEntries(await Promise.all(["/data/cards.json","/data/formats.json","/data/starters.json","/data/regional-rules.json","/data/directory-index.json","/data/point-cards.json",...Object.keys(formatSnapshot.formats||{}).map(formatPath).filter(Boolean)].map(async p=>[p,(await stat(out+p)).size])));
const loadReport=routes.map(r=>{const paths=dataPaths(r.kind,r.scope);const previous=sizes["/data/cards.json"]+sizes["/data/formats.json"]+(["decks","archetypes"].includes(r.kind)?sizes["/data/starters.json"]:0);return {path:r.path,files:paths,previousRawBytes:previous,rawBytes:paths.reduce((n,p)=>n+(sizes[p]||0),0)};});await mkdir("reports",{recursive:true});await writeFile("reports/data-loading.json",JSON.stringify({sizes,routes:loadReport},null,2));console.log("Route data budget",JSON.stringify({sizes,examples:loadReport.filter(r=>["/card-maker/","/formats/","/decks/","/deck-builder/","/pack-simulator/","/genesys-points-list/"].includes(r.path))}));
console.log(routes.length+" planned routes; "+files+" built files; "+policy.mode+"; "+policy.index.size+" indexable routes.");

if(pagesGate){
 gate(["--check","src/app.mjs"]);
 gate(["scripts/check-dist.mjs"]);
 gate(["scripts/check-catalog.mjs"]);
 gate(["scripts/check-coverage.mjs"]);
 // Only record checks after the subprocesses have successfully exited.
 const info=JSON.parse(await readFile(out+"/build-info.json","utf8"));
 info.staticGate={unitTests:"passed",htmlAndManifest:"passed",catalogAndCoverage:"passed",productionRehearsal:"passed",browserAndLighthouse:"separate GitHub checks"};
 await writeFile(out+"/build-info.json",JSON.stringify(info,null,2));
 await writeReleaseManifest(out,sha);
 console.log("CLOUDFLARE_STATIC_GATE_PASSED",sha);
}
