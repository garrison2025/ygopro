import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";

import {skillProfiles} from "../src/digital-rules.mjs";
export const sources=[
 ...skillProfiles.map(s=>({id:"skill:"+s.id,url:s.source,marker:s.name})),
 {id:"dl-banlist",url:"https://www.duellinksmeta.com/forbidden-limited-list",marker:"Forbidden"},
 {id:"tcg-amer",url:"https://www.yugioh-card.com/en/limited/",marker:"Forbidden"},
 {id:"genesys",url:"https://www.yugioh-card.com/en/genesys/",marker:"Genesys"},
 {id:"official-products",url:"https://www.yugioh-card.com/en/products/",marker:"Products"},
 {id:"dl-boxes",url:"https://www.konami.com/yugioh/duel_links/en/box/",marker:"BOX"},
 {id:"api-terms",url:"https://ygoprodeck.com/api-guide/",marker:"API"},
 {id:"vector-terms",url:"https://raw.githubusercontent.com/DawnbrandBots/yaml-yugi-limit-regulation/master/README.md",marker:"GNU Affero General Public License",plainText:true},
 {id:"api-site-terms",url:"https://ygoprodeck.com/card-database.php?archetype=Live+Twin",marker:"non-commercial",rights:true,fullBody:true,alternate:"https://ygoprodeck.com/card-database/?cardset=Legacy+of+the+Valiant+Sneak+Peek+Participation+Card&num=30&offset=0"},
 {id:"konami-tcg-terms",url:"https://legal.konami.com/kdeus/yugioh/terms/tou/en/",marker:"TERMS OF USE",rights:true},
 {id:"konami-art-policy",url:"https://www.konami.com/yugioh/information/22081",marker:"無断転載",rights:true},
 {id:"dl-terms",url:"https://www.duellinksmeta.com/terms-of-service",marker:"Privacy",rights:true},
 {id:"md-terms",url:"https://mdm.app.duellinksmeta.com/terms-of-service",marker:"Privacy",rights:true}
];
const hash=x=>createHash("sha256").update(x).digest("hex");
export async function fingerprintHTML(html,marker,fullBody=false){
 const {load}=await import("cheerio");const $=load(html);$(fullBody?"script,style,noscript":"script,style,noscript,header,footer,nav,aside,[aria-hidden=true]").remove();
 const body=(fullBody?$("body").text():$("main").first().text()||$("article").first().text()||$("body").text()).replace(/\s+/g," ").trim();
 if(body.length<100||!body.toLowerCase().includes(marker.toLowerCase())||/just a moment|access denied|verify you are human/i.test(body))throw Error("Page content unavailable or changed selector");
 return hash(body);
}
export function fingerprintPlainText(body,marker){const normalized=body.replace(/\s+/g," ").trim();if(normalized.length<100||!normalized.toLowerCase().includes(marker.toLowerCase()))throw Error("Plain source marker missing");return hash(normalized);}
export function compareObservation(previous,next){return next.error?"unavailable":!previous?.hash?"baseline":previous.hash===next.hash?"unchanged":"changed";}
export function isRightsSource(id){return id==="api-terms"||id==="vector-terms"||sources.some(s=>s.id===id&&s.rights);}
export function nextBaseline(previous,rows){const next={...previous};for(const row of rows)if(row.hash&&!(isRightsSource(row.id)&&row.status==="changed"))next[row.id]={hash:row.hash,count:row.count};return next;}
export function rightsReviewRequired(rows){return sources.filter(s=>isRightsSource(s.id)).map(s=>s.id).some(id=>!rows.some(r=>r.id===id&&["baseline","unchanged"].includes(r.status)));}
export async function monitor(request=fetch,previous={}){
 const rows=[];
 for(const source of sources){const row={id:source.id,url:source.url};try{const read=async url=>{const r=await request(url,{signal:AbortSignal.timeout(20000),headers:{"User-Agent":"DuelCardTools-source-review/1.0"}});if(!r.ok)throw Error("HTTP "+r.status);const text=await r.text();return source.plainText?fingerprintPlainText(text,source.marker):await fingerprintHTML(text,source.marker,source.fullBody);};try{row.hash=await read(source.url);}catch(first){if(!source.alternate)throw first;row.hash=await read(source.alternate);row.url=source.alternate;}}catch(e){row.error=e.message;}row.status=compareObservation(previous[source.id],row);rows.push(row);}
 try{const url="https://db.ygoprodeck.com/api/v7/cardsets.php",r=await request(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error("HTTP "+r.status);const data=await r.json();if(!Array.isArray(data)||data.length<100||data.some(x=>typeof x.set_name!=="string"))throw Error("Incomplete set catalog");const entries=data.map(x=>[x.set_name,x.set_code||"",x.tcg_date||null]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));const row={id:"api-sets",url,hash:hash(JSON.stringify(entries)),count:entries.length};row.status=compareObservation(previous[row.id],row);rows.push(row);}catch(e){rows.push({id:"api-sets",error:e.message,status:"unavailable"});}
 const next=nextBaseline(previous,rows);
 return {checkedAt:new Date().toISOString(),rows,next,requiresRightsReview:rightsReviewRequired(rows),requiresReview:rows.some(r=>r.status==="changed"||r.status==="unavailable")};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let baseline={};try{baseline=JSON.parse(await readFile("reports/data-refresh/source-baseline.json","utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
 const result=await monitor(fetch,baseline);await mkdir("reports/data-refresh",{recursive:true});await writeFile("reports/data-refresh/source-monitor.json",JSON.stringify(result,null,2));await writeFile("reports/data-refresh/source-baseline.json",JSON.stringify(result.next,null,2));console.log(JSON.stringify({rows:result.rows.map(({id,status,error,count})=>({id,status,error,count})),requiresReview:result.requiresReview}));
}
