import {routes} from "./routes.mjs";
import {duelLinksSnapshot} from "./digital-rules.mjs";
import {productInfo,productReleases,setSummary} from "./collection.mjs";
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const api="https://ygoprodeck.com/api-guide/",rulebook="https://www.yugioh-card.com/en/rulebook/",genesys="https://www.yugioh-card.com/en/genesys/";
const unique=rows=>[...new Map(rows.filter(x=>x?.url&&/^https:\/\//.test(x.url)).map(x=>[x.url,x])).values()];
export const initialIndexCandidates=["/",...routes.filter(r=>!["theme","set"].includes(r.kind)).map(r=>r.path),"/about/","/privacy/","/sources/","/terms/","/credits/","/contact/","/changelog/"];
export function sourceFacts(r,ctx){
 const fmt=ctx.formats||{},archive=ctx.regional||[],facts=[],sources=[];
 const add=(text,url,label)=>{facts.push(text);if(url)sources.push({url,label});};
 const dated=(format,region)=>archive.filter(s=>s.format===format&&s.region===region&&s.ready).sort((a,b)=>b.effective.localeCompare(a.effective))[0];
 const row=(s,label)=>{if(s)add(label+" — "+s.effective+"; "+s.rows.length+" mapped records.",s.source,label+" source");};
 if(r.kind==="set"){const s=setSummary(ctx.cards,r.scope),p=productInfo(r.scope);add(s.cards+" recorded catalog identities; "+s.printings+" printing records. "+(s.referenceNote||"Regional completeness is not certified."),p?.source,"Published product information");for(const d of productReleases(r.scope))sources.push({url:d.source,label:d.region+" "+d.edition+" release reference"});add("Collection and training counts use different units; the listed identity count is not a pull-rate measurement.",api,"Catalog API documentation");}
 else if(r.kind==="theme"){const s=ctx.starters.find(x=>x.scope===r.scope);if(s?.ready){add("Editable TCG practice template: "+s.deck.main.length+" Main / "+s.deck.extra.length+" Extra / "+s.deck.side.length+" Side cards. This is not a ranked competitive deck.",api,"Catalog API documentation");const pool=fmt.TCG,ref=archive.find(x=>x.format==="TCG"&&x.region===pool?.ruleRegion&&x.effective===pool?.ruleEffective&&x.ready&&x.officialCompared&&x.referenceOnly&&x.rows?.length===x.sourceRows);if(ref&&pool.ruleSource==="official-reference"&&s.checkedAgainst==="TCG pool and selected local restrictions"){add("Practice template checked against the "+ref.region+" TCG reference effective "+ref.effective+(ref.observedAt?"; official page observed "+ref.observedAt.slice(0,10):"")+". "+ref.sourceRows+" mapped restriction records. This is a snapshot check, not official tournament certification.",ref.source,"Dated TCG restriction reference");}if(r.scope==="gagaga")add("Practice focus: use the editable Main and Extra Deck lists to review Gagaga and related cards; compare levels and intended Xyz materials manually, then sample opening hands. No combo success rate is inferred from card-name membership.",rulebook,"Game rules reference");if(r.scope==="infernity")add("Practice focus: use the manual test field to track hand size and graveyard resources; compare opening hands before and after changing the number of Infernity cards. The simulator does not execute card effects or certify combos.",rulebook,"Game rules reference");}}
 else if(r.scope==="Master Duel"||r.path==="/master-duel-banlist/"){const m=fmt["Master Duel"];if(m){add("Bundled Master Duel restriction reference effective "+m.effective+"; "+m.sourceRows+" source records. Not a live in-game list.",m.source,"Dated community restriction vector");if(r.kind==="builder"&&m.rarities)add(m.rarities.poolSize+" digital rarity records checked "+m.rarities.checked+"; craftability is not inferred.",m.rarities.sourceDocs,"Rarity data documentation");}if(m?.effective<"2026-12-04")add("December 4, 2026: six announced restriction changes were cross-checked against the community name and ID vectors. Not yet included in the bundled active snapshot.","https://www.masterduelmeta.com/articles/news/november-24-2026/master-duel-forbidden-list-update","December restriction announcement reference");}
 else if(r.scope==="Duel Links"){const base=fmt["Duel Links"];if(base){for(const date of ["2026-10-08","2026-12-01"]){const s=duelLinksSnapshot(base,ctx.byId,date);add("Speed Duel reference "+s.effective+": "+s.matched+" of "+s.sourceRows+" restrictions mapped to the supplemented pool; "+s.unmatched.length+" name-only or unresolved records. December changes are date-gated in the workspace.",s.source,"Dated Speed Duel restriction source");}}}
 else if(r.scope==="Genesys"||r.kind==="points"){row(dated("Genesys","JP"),"Bundled Japan reference");row(dated("Genesys","TCG source (region unconfirmed)"),"Bundled TCG-region-unconfirmed reference");if(!archive.some(s=>s.format==="Genesys"&&s.region==="JP"&&s.effective>="2026-12-01"))add("Japan list effective December 1, 2026: 1,168 official rows matched to the community ID/point vector during source review. Not yet included in the bundled archive; do not apply Japanese points to other regions.","https://www.yugioh-card.com/japan/howto/genesys/?list=202612","Official Japanese December list");sources.push({url:genesys,label:"Official Genesys rules"});}
 else if(r.scope==="OCG"){for(const region of ["JP","AE","CN","KR"])row(dated("OCG",region),"Bundled OCG "+region);sources.push({url:"https://www.yugioh-card.com/asia/play/forbidden-and-limited-list/",label:"Official OCG reference"});}
 else if(r.scope==="TCG"){row(dated("TCG","AMER"),"Bundled North American TCG reference");sources.push({url:rulebook,label:"Official TCG rulebook"});}
 else if(r.scope==="GOAT")add("Historical GOAT pool: "+(fmt.GOAT?.ids?.length||0)+" recorded IDs; original 2005 rules are separate from modern TCG.","https://www.goatformat.com/basics.html","GOAT rules reference");
 else if(r.scope==="Edison")add("Frozen March 2010 format; historical rulings and errata are not certified.","https://www.edisonformat.com/banlist.html","Edison restriction reference");
 else if(r.kind==="tester")add("Exact hypergeometric opening-hand probability without replacement. Manual field actions do not execute game effects.",rulebook,"Game rules reference");
 else if(r.kind==="pack"||r.kind==="draft")add("Training models use recorded printings and selected sampling settings; manufacturer odds and collation are not verified.",api,"Printing data source documentation");
 else if(r.kind==="maker"||r.kind==="banmaker")add("Original browser-based workspace; user-created outputs are not official cards or official restrictions.",rulebook,"Game rules reference");
 else add("Bundled catalog: "+ctx.cards.length+" card records. Directory membership is not competitive performance.",api,"Catalog API documentation");
 return {facts,sources:unique(sources)};
}
export function sourceFactsHTML(r,ctx){const x=sourceFacts(r,ctx);return '<details class="task-guide" data-source-facts="true"><summary>Data scope, dates &amp; references</summary><ul>'+x.facts.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><p>'+x.sources.map(s=>'<a href="'+esc(s.url)+'">'+esc(s.label)+'</a>').join(" · ")+' · <a href="/sources/">Source and correction policy</a></p></details>';}
// Search snippets reflect the actual build rather than generic plan copy.
export function seoTitle(r,base,ctx,primary=""){
 if(r.path==="/deck-tester/")return "Yu-Gi-Oh! Deck Tester & Hand Simulator | Duel Card Tools";
 if(r.kind==="set"){
  const name=r.title.replace(/ Card List & Set Guide$/,"");
  if(r.scope==="the-chronicles-deck-spirit-charmers-all-foil-edition")return "Spirit Charmers All Foil Edition Card List | Duel Card Tools";
  const short=name+" Card List",branded=short+" | Duel Card Tools";
  return branded.length<=60?branded:short;
 }
 if(r.kind!=="theme")return base;
 const year=primary.match(/\b(20\d{2})\b/)?.[1],pool=ctx.formats?.TCG;
 const s=ctx.starters?.find(x=>x.scope===r.scope);
 const dateQualified=year&&s?.ready&&pool?.ruleSource==="official-reference"&&pool?.ruleRegion==="AMER"&&pool?.ruleEffective?.startsWith(year+"-")&&s.checkedAgainst==="TCG pool and selected local restrictions";
 const name=r.title.replace(/ Deck Guide & Editable Deck List$/,"");
 const short=name+" Deck"+(dateQualified?" "+year:""),full=short+" & Practice List | Duel Card Tools";
 return full.length<=60?full:short+" | Duel Card Tools";
}
export function seoDescription(r,base,ctx){
 if(r.kind==="theme"){
  const s=ctx.starters.find(x=>x.scope===r.scope),name=r.title.replace(/ Deck Guide & Editable Deck List$/,"");
  if(s?.ready)return name+" deck: "+s.deck.main.length+" Main, "+s.deck.extra.length+" Extra, "+s.themeMain+" theme-matching Main Deck copies. Edit, export YDK and test opening hands. Practice list, not ranked meta.";
 }
 if(r.kind==="set"){
  const s=setSummary(ctx.cards,r.scope),name=r.title.replace(/ Card List & Set Guide$/,""),p=productInfo(r.scope);
  return name+" card checklist: "+s.cards+" distinct cards, "+s.printings+" recorded printings. "+(p?.kind==="preconstructed"?"Compare product contents and track owned cards.":"Search codes and rarities; track owned cards locally.");
 }
 const descriptions={
 "/deck-builder/":"Free Yu-Gi-Oh! TCG deck builder. Search cards, check copy limits, edit Main, Extra and Side Decks, and import or export YDK and YDKE locally.",
 "/deck-tester/":"Free Yu-Gi-Oh! opening hand simulator and deck tester. Draw sample hands, move cards manually and calculate exact target-card draw probabilities.",
 "/pack-simulator/":"Open virtual Yu-Gi-Oh! packs, choose a set or rarity model and test target-card odds. Free training simulator; real pull rates are not guaranteed.",
 "/genesys-deck-builder/":"Build a Yu-Gi-Oh! Genesys deck, count known points across all deck zones and check an event cap. Export YDK; missing points remain unknown.",
 "/genesys-points-list/":"Search Yu-Gi-Oh! Genesys points, compare dated regional lists, set an event cap and calculate known deck points. Unknown entries are not zero.",
 "/banlist/":"Search the Yu-Gi-Oh! TCG banlist for Forbidden, Limited and Semi-Limited cards. Compare dated regional references and check deck copy limits.",
 "/master-duel-deck-builder/":"Build a Master Duel deck with its own card pool and restriction snapshot. Estimate crafting points, track owned copies and record craftability locally.",
 "/master-duel-banlist/":"Search the Master Duel banlist by card and restriction status. Compare dated community snapshots independently of TCG and OCG rules.",
 "/goat-deck-builder/":"Build a GOAT Format Yu-Gi-Oh! deck with the historical card pool, April 2005 restriction reference and YDK import/export. Not modern TCG rules.",
 "/edison-format/":"Search the Edison Format banlist and build a deck using the frozen March 2010 card pool and restriction reference. Edit or export a YDK.",
 "/duel-links-deck-builder/":"Build a Duel Links Speed Duel deck, check shared Limited 1/2/3 groups and selected Skills, and set unlocked Extra Deck slots. Local workspace.",
 "/ocg-banlist/":"Search Yu-Gi-Oh! OCG restrictions by card, status and region. Compare dated Japanese, Asian English, Chinese and Korean references separately.",
 "/card-maker/":"Create an original Yu-Gi-Oh!-inspired fan card with your own art, stats and text. Preview and download a PNG in your browser. Not an official card.",
 "/banlist-maker/":"Make a custom Yu-Gi-Oh! banlist with card IDs and copy restrictions. Export a JSON file for local practice or event-specific deck checks.",
 "/draft-simulator/":"Practice drafting Yu-Gi-Oh! cards from a virtual set or custom YDK pool. Pick, skip, undo and export a draft deck without an account.",
 "/card-database/":"Search Yu-Gi-Oh! card names, IDs, types, attributes, stats, set codes and rarities. Inspect recorded metadata and track owned cards locally.",
 "/formats/":"Compare Yu-Gi-Oh! TCG, OCG, Genesys, Master Duel, Duel Links, GOAT and Edison rules and find the corresponding builder or banlist.",
 "/archetypes/":"Browse Yu-Gi-Oh! archetype labels, search related cards and open 40 editable practice deck themes. Catalog membership is not competitive strength.",
 "/decks/":"Browse 40 editable Yu-Gi-Oh! practice deck lists, inspect card counts and opening-hand odds, export YDK or view dated tournament references.",
 "/card-sets/":"Browse Yu-Gi-Oh! card sets and 15 featured checklists. Search card names, recorded codes and rarities, and track your collection locally.",
 "/terms/":"Read the Duel Card Tools terms of use, independent fan-tool status, data limitations and rules for locally imported material.",
 "/credits/":"See the original Duel Card Tools work, card metadata references, official rule sources and third-party attribution policy.",
 "/contact/":"Contact Duel Card Tools to report a card-data correction, browser issue or rights concern. Include the affected page or dataset.",
 "/changelog/":"Read dated Duel Card Tools release notes, including card-data, deck-building, format, simulator and website improvements."
 };
 return descriptions[r.path]||base;
}
