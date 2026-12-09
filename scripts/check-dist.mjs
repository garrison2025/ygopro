import {readFile,stat} from "node:fs/promises";import {routes} from "../src/routes.mjs";import {buildReleaseMode,releasePolicy} from "../src/release.mjs";import assert from "node:assert/strict";import {dataPaths} from "../src/data-plan.mjs";import {workspaceNotice} from "../src/workspace-notice.mjs";
import {adMarkup,adsenseMarkup,adsTxt,cspHeader} from "../src/advertising.mjs";
const paths=["/",...routes.map(r=>r.path),"/about/","/privacy/","/sources/","/terms/","/credits/","/contact/","/changelog/"];
const rawPolicy=JSON.parse(await readFile("release-policy.json","utf8"));const policy=releasePolicy(rawPolicy,paths,buildReleaseMode(rawPolicy,process.env));
const adsense=adsenseMarkup(policy);
const titles=new Set(),descriptions=new Set();
const {createHash}=await import("node:crypto");const expectedStyle="/assets/style-"+createHash("sha256").update(await readFile("src/style.css")).digest("hex")+".css";assert.deepEqual(await readFile("dist"+expectedStyle),await readFile("src/style.css"));
for(const path of paths){const h=await readFile("dist"+path+"index.html","utf8");assert.ok(h.includes('<link rel="stylesheet" href="'+expectedStyle+'">'),path+" must load content-addressed stylesheet");assert.ok(h.includes('name="robots" content="'+(policy.index.has(path)?"index,follow":"noindex,nofollow")+'"'),path);const title=h.match(/<title>(.*?)<\/title>/)?.[1],description=h.match(/<meta name="description" content="([^"]+)"/)?.[1];assert.ok(title&&description,path);const decodedTitle=title.replace(/&(amp|quot|lt|gt);/g,(_,key)=>({amp:"&",quot:"\"",lt:"<",gt:">"})[key]);assert.ok([...decodedTitle].length<=60,path+" title exceeds 60 characters: "+decodedTitle);assert.ok(!titles.has(title),"Duplicate title "+path);assert.ok(!descriptions.has(description),"Duplicate description "+path);titles.add(title);descriptions.add(description);assert.equal((h.match(/<h1(?:\s|>)/g)||[]).length,1,path);const r=routes.find(x=>x.path===path);if(r){const guidance=workspaceNotice(r.kind,r.scope);if(guidance){assert.ok(h.includes('id="workspace-guidance"'),path);assert.ok(h.indexOf('id="workspace-guidance"')<h.indexOf('id="app"'),path);}assert.ok(h.includes('id="app"')&&h.includes('data-kind="'+r.kind+'"'),path);assert.ok(h.includes('class="task-answer"')&&h.includes("Example and method")&&h.includes("Limitations and source"),path);}if(policy.origin)assert.ok(h.includes('rel="canonical" href="'+policy.origin+path+'"'),path);else assert.ok(!h.includes('rel="canonical"'),path);
const ad=adMarkup(policy);assert.equal(h.includes("https://bauval.org/14/dd1b7886a68806ece2d018e897717915"),Boolean(ad),path+" advertising policy");if(ad)assert.ok(h.endsWith(ad+"</body></html>"),path+" exact Social Bar placement");
const adsenseScripts=[...h.matchAll(/<script\b[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>/g)].map(match=>match[0]);
assert.deepEqual(adsenseScripts,adsense?[adsense]:[],path+" AdSense script");
if(adsense)assert.ok(h.slice(0,h.indexOf("</head>")).includes(adsense),path+" AdSense head placement");
const preload=[...h.matchAll(/<link rel="preload" as="fetch" crossorigin="anonymous" fetchpriority="low" href="(\/data\/[^"]+)">/g)].map(m=>m[1]);assert.deepEqual(preload,[],"Heavy data must not be preloaded before first paint "+path);for(const p of r?dataPaths(r.kind,r.scope):[])assert.ok((await stat("dist"+p)).isFile(),p);
for(const m of h.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)){const link=m[1];if(link.startsWith("/assets/")){assert.ok((await stat("dist"+link)).isFile(),link);continue;}if(preload.includes(link)){assert.ok(!new RegExp('<a\\b[^>]*href="'+link.replaceAll(".","\\.")+'"').test(h),"Data file used as navigation "+path);continue;}assert.ok(paths.includes(link),"Unknown internal link "+link+" in "+path);}}
const sellerRecords=adsTxt(policy);
if(sellerRecords)assert.equal(await readFile("dist/ads.txt","utf8"),sellerRecords);
else await assert.rejects(stat("dist/ads.txt"),{code:"ENOENT"});
const robots=await readFile("dist/robots.txt","utf8"),headers=await readFile("dist/_headers","utf8");
assert.ok(headers.includes("Cache-Control: no-transform"),"edge must preserve exact build response");
if(policy.mode==="preview"){assert.ok(robots.includes("Disallow: /"));assert.ok(headers.includes("X-Robots-Tag: noindex, nofollow"));await assert.rejects(stat("dist/sitemap.xml"),{code:"ENOENT"});}else{assert.ok(robots.includes("Sitemap: "+policy.origin+"/sitemap.xml"));assert.ok(!headers.includes("X-Robots-Tag"));const xml=await readFile("dist/sitemap.xml","utf8");assert.deepEqual([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort(),[...policy.index].map(p=>policy.origin+p).sort());}
for(const f of ["assets/app.mjs","assets/catalog-worker.mjs","assets/engine.mjs","assets/routes.mjs","data/cards.json","404.html","build-info.json"])assert.ok((await stat("dist/"+f)).isFile());
console.log("SEO HTML audit passed:",paths.length,"unique titles/descriptions/H1; 75 tool routes plus static trust pages; internal links and "+policy.mode+" indexing contract.");

const {verifyReleaseManifest}=await import("./release-manifest.mjs");const manifest=await verifyReleaseManifest("dist");assert.ok(manifest.files+1<=15000);assert.ok(manifest.maxFileBytes<=20*1024*1024);console.log("Release hash manifest verified",manifest.files,"files plus manifest");

const {setSummary,productInfo}=await import("../src/collection.mjs");const {deckFacts}=await import("../src/tool-depth.mjs");const data=JSON.parse(await readFile("dist/data/cards.json","utf8")),map=new Map(data.cards.map(c=>[c.id,c])),starters=JSON.parse(await readFile("dist/data/starters.json","utf8")).starters;const themeCoverage=[],setCoverage=[];const datedPracticePool=JSON.parse(await readFile("dist/data/formats.json","utf8")).formats.TCG;
for(const r of routes.filter(r=>r.kind==="theme")){const row=starters.find(x=>x.scope===r.scope),html=await readFile("dist"+r.path+"index.html","utf8");assert.ok(row?.ready,r.path);const f=deckFacts(row.deck,map,r.scope);assert.equal(f.main,40);assert.ok(f.themeMain>0);assert.ok(html.includes("Practice deck composition and consistency"),r.path);assert.ok(html.includes((100*f.themeOpening).toFixed(2)+"%"),r.path);const date=datedPracticePool.ruleEffective;const datedReference=Boolean(date&&datedPracticePool.ruleRegion==="AMER"&&datedPracticePool.ruleSource==="official-reference"&&row.checkedAgainst==="TCG pool and selected local restrictions"&&html.includes("Practice template checked against the AMER TCG reference effective "+date));themeCoverage.push({scope:r.scope,themeMain:f.themeMain,unique:f.unique,opening:f.themeOpening,datedReference});}
for(const r of routes.filter(r=>r.kind==="set")){const x=setSummary(data.cards,r.scope),html=await readFile("dist"+r.path+"index.html","utf8");assert.ok(x.cards>0&&html.includes("Recorded card names, printing codes and rarities"),r.path);assert.ok(html.includes(x.cards+" distinct catalog cards and "+x.printings+" printing records"),r.path);setCoverage.push({scope:r.scope,cards:x.cards,printings:x.printings,publishedSize:productInfo(r.scope)?.setSize??null,unverifiedRegionalCoverage:true});}
for(const [scope,n] of [["duelists-advance",101],["alliance-insight",101]]){const s=setSummary(data.cards,scope);assert.equal(s.recordedCards,n,scope+" printing identity coverage");assert.equal(s.membershipOnly,0,scope+" missing printing identities");assert.equal(s.printings,125,scope+" printing count");}
const keywords=JSON.parse(await readFile("research/keyword-content-audit.json","utf8"));assert.equal(keywords.rows.length,328);assert.ok(keywords.rows.every(x=>x.optimization&&paths.includes(x.path)));console.log("FINAL_CONTENT_DEPTH",JSON.stringify({themes:themeCoverage.length,sets:setCoverage.length,keywords:keywords.rows.length,themeCoverage,setCoverage}));

const publicKeys=["archetype","atk","attribute","ban","def","id","level","name","race","sets","type"].sort();
for(const card of data.cards){
 assert.deepEqual(Object.keys(card).sort(),publicKeys);
 for(const s of card.sets)assert.deepEqual(Object.keys(s).sort(),["code","name","rarity"]);
 for(const [key,status] of Object.entries(card.ban)){
  assert.match(key,/^ban_(tcg|ocg|goat)$/);
  assert.ok(["Forbidden","Limited","Semi-Limited","Unrestricted"].includes(status));
 }
}
const sourceHTML=await readFile("dist/sources/index.html","utf8");
for(const phrase of ["Public data and artwork policy","https://ygoprodeck.com/api-guide/","https://www.konami.com/yugioh/information/22081","not a legal opinion or a grant of commercial rights"])assert.ok(sourceHTML.includes(phrase));
assert.ok(headers.includes("Content-Security-Policy: "+cspHeader(policy)+"\n"));
const {favicon,socialCard,originalImagePaths}=await import("./brand-assets.mjs");assert.ok(manifest.entries.every(x=>!/\.(png|jpe?g|webp|gif|avif|svg|bmp|ico)$/i.test(x.path)||originalImagePaths.has(x.path)));assert.equal(await readFile("dist/assets/favicon.svg","utf8"),favicon);assert.deepEqual(await readFile("dist/assets/social-card.png"),socialCard());
console.log("Public factual catalog / artwork policy audit passed:",data.cards.length,"cards; no distributed image files; external image and network requests restricted.");

const {catalogDirectory}=await import("../src/catalog.mjs");const directory=JSON.parse(await readFile("dist/data/directory-index.json","utf8"));assert.deepEqual(directory,catalogDirectory(data.cards));assert.ok(directory.archetypes.length>40&&directory.sets.length>15);
for(const [path,n] of [["archetypes",directory.archetypes.length],["card-sets",directory.sets.length]]){const html=await readFile("dist/"+path+"/index.html","utf8");assert.ok(html.includes(n+" distinct "));}
console.log("Full recorded directory coverage",JSON.stringify({archetypes:directory.archetypes.length,sets:directory.sets.length}));

const pointCards=JSON.parse(await readFile("dist/data/point-cards.json","utf8"));
assert.deepEqual(pointCards,{normalizedSchema:1,cards:data.cards.map(({id,name,type})=>({id,name,type}))});
assert.ok((await stat("dist/data/point-cards.json")).size<(await stat("dist/data/cards.json")).size/4,"Point-card shard must remain below 25% of full catalog");
console.log("Genesys identity shard verified",pointCards.cards.length,"cards;",(await stat("dist/data/point-cards.json")).size,"bytes versus",(await stat("dist/data/cards.json")).size,"bytes");

for(const path of paths){const h=await readFile("dist"+path+"index.html","utf8"),route=routes.find(r=>r.path===path);assert.equal(h.includes('src="/assets/app.mjs"'),Boolean(route),path+" static page script policy");assert.equal(h.includes('aria-label="Breadcrumb"'),path!=="/",path+" breadcrumb");const found=h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);assert.equal(Boolean(found),Boolean(policy.origin&&policy.index.has(path)),path+" schema index gate");if(found){const g=JSON.parse(found[1])["@graph"];assert.ok(g.some(x=>x["@type"]==="WebPage"));const b=g.find(x=>x["@type"]==="BreadcrumbList");if(b)for(const item of b.itemListElement.slice(0,-1))assert.ok(h.includes('href="'+new URL(item.item).pathname+'"'),path+" visible breadcrumb link");assert.doesNotMatch(found[1],/AggregateRating|Review/);}}
console.log("Breadcrumb, executable-script and release schema checks passed for",paths.length,"pages");
const trustChecks={
 "/terms/":["Terms of Use","Permitted use","Accuracy and availability","No warranty"],
 "/credits/":["Credits &amp; Attributions","YGOPRODeck API documentation","Original work"],
 "/contact/":["Contact &amp; Corrections","use the contact email below",policy.contact?"mailto:"+policy.contact:"Formal production contact is not yet configured"],
 "/changelog/":["Changelog","2026-11-30","Historical formats and release readiness"]
};
for(const [path,phrases] of Object.entries(trustChecks)){const h=await readFile("dist"+path+"index.html","utf8");for(const phrase of phrases)assert.ok(h.includes(phrase),path+" missing "+phrase);assert.ok(!h.includes('src="/assets/app.mjs"'),path+" must remain static");}
assert.ok((await stat("dist/assets/catalog-worker.mjs")).isFile());
console.log("Public trust pages and off-main-thread catalog worker checks passed:",Object.keys(trustChecks).length,"trust pages; 75 tool routes.");


if(policy.contact){for(const p of ["/about/","/privacy/","/sources/","/terms/","/credits/","/contact/"]){const h=await readFile("dist"+p+"index.html","utf8");assert.ok(h.includes('<!--email_off--><a href="mailto:'+policy.contact+'">'+policy.contact+'</a><!--/email_off-->'),p+" contact link must remain unmodified at Cloudflare edge");}}

const {initialIndexCandidates}=await import("../src/geo-content.mjs");assert.equal(initialIndexCandidates.length,28);assert.equal(new Set(initialIndexCandidates).size,28);assert.ok(initialIndexCandidates.every(p=>paths.includes(p)));for(const r of routes){const h=await readFile("dist"+r.path+"index.html","utf8");assert.ok(h.includes('data-source-facts="true"'),r.path+" GEO source facts missing");const graph=h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);if(graph){for(const url of JSON.parse(graph[1])["@graph"][0].citation||[])assert.ok(h.includes(url.replaceAll("&","&amp;")),r.path+" invisible citation");}}console.log("SEO/GEO source facts verified",routes.length,"pages; 28 initial index candidates; original 328 terms preserved");

// SEO/GEO evidence stays tied to real tool content; original search research is unchanged.
const {seoDescription,seoTitle}=await import("../src/geo-content.mjs");
const {pageContent}=await import("../src/page-content.mjs");
const plan=JSON.parse(await readFile("research/page-seo.json","utf8"));
const seoContext={cards:data.cards,byId:map,starters,formats:JSON.parse(await readFile("dist/data/formats.json","utf8")).formats};
const escapeMeta=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
let proofCount=0;
for(const r of routes){const html=await readFile("dist"+r.path+"index.html","utf8"),row=plan.find(p=>p.path===r.path);const description=seoDescription(r,pageContent(r,seoContext)[0],seoContext);assert.ok(html.includes('<meta name="description" content="'+escapeMeta(description)+'">'),r.path+" metadata must reflect actual task");assert.ok(html.includes("<title>"+escapeMeta(seoTitle(r,row.title.replace("{Brand}","Duel Card Tools"),seoContext,row.primary))+"</title>"),r.path+" task title");if(!["theme","set"].includes(r.kind)){assert.ok(html.includes('data-task-proof="true"'),r.path+" practical GEO evidence missing");proofCount++;}else if(r.kind==="theme")assert.ok(description.includes("Practice list, not ranked meta."),r.path+" practice disclosure");else assert.ok(description.includes("recorded printings"),r.path+" printing evidence");}
assert.equal(proofCount,20);
console.log("SEO_GEO_TASK_EVIDENCE",JSON.stringify({coreProofs:proofCount,themeMetadata:40,setMetadata:15,originalKeywords:keywords.rows.length}));
const {verifyLongtailIndex}=await import("./longtail-index-gate.mjs");const longtailIndex=JSON.parse(await readFile("research/longtail-index-review.json","utf8"));const indexAudit=verifyLongtailIndex({record:longtailIndex,audit:keywords,policy,themeCoverage,setCoverage});console.log("LONGTAIL_INDEX_AUDIT",JSON.stringify(indexAudit));
