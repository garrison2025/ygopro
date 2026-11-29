import {routes} from "../src/routes.mjs";
import {pathToFileURL} from "node:url";
export async function auditPreview(origin,expected,request=fetch){
 const u=new URL(origin);if(u.protocol!=="https:"||u.origin!==origin||!u.hostname.endsWith(".pages.dev"))throw Error("Expected HTTPS Pages preview origin");
 if(!/^[0-9a-f]{40}$/.test(expected))throw Error("Expected exact 40-character Git SHA");
 const results=[];
 async function check(path,verify){try{const response=await request(origin+path,{redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(15000)});const body=await response.text();verify(response,body);results.push({path,ok:true});}catch(e){results.push({path,ok:false,error:String(e.message)});}}
 const require=(v,msg)=>{if(!v)throw Error(msg);};
 await check("/build-info.json",(r,s)=>{require(r.status===200,"HTTP "+r.status);const j=JSON.parse(s);require(j.commit===expected,"commit mismatch: "+String(j.commit)+" expected "+expected);require(j.mode==="preview"&&j.routes===routes.length&&j.indexable===0,"unexpected release policy");});
 await check("/robots.txt",(r,s)=>{require(r.status===200,"HTTP "+r.status);require(/^Disallow:\s*\/\s*$/mi.test(s),"missing preview robots block");});
 await check("/sitemap.xml",(r,s)=>{require(r.status===404||r.status===410||(r.status===200&&!/<(?:urlset|sitemapindex)\b/i.test(s)),"preview exposes XML sitemap");});
 const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const pages=[{path:"/",heading:"All your card tools.<br><em>One workspace.</em>"},...routes.map(r=>({path:r.path,heading:escape(r.title)})),{path:"/about/",heading:"About Card Workshop"},{path:"/privacy/",heading:"Privacy"},{path:"/sources/",heading:"Data sources &amp; rights"},{path:"/terms/",heading:"Terms of Use"},{path:"/credits/",heading:"Credits &amp; Attributions"},{path:"/contact/",heading:"Contact &amp; Corrections"},{path:"/changelog/",heading:"Changelog"}];
 for(let i=0;i<pages.length;i+=6)await Promise.all(pages.slice(i,i+6).map(({path,heading})=>check(path,(r,s)=>{
 require(r.status===200,"HTTP "+r.status);require(/text\/html/i.test(r.headers.get("content-type")||""),"not HTML");
 require(/noindex/i.test(r.headers.get("x-robots-tag")||""),"missing noindex header");require(/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(s),"missing noindex meta");
 require(s.includes("<h1>"+heading+"</h1>"),"wrong page identity or fallback");require(!/<link\s+rel=["']canonical["']/i.test(s),"unexpected preview canonical");
 const csp=Object.fromEntries((r.headers.get("content-security-policy")||"").split(";").map(v=>v.trim()).filter(Boolean).map(v=>{const [k,...values]=v.split(/\s+/);return [k,values.join(" ")];}));
 for(const [k,v] of Object.entries({"default-src":"'self'","script-src":"'self'","connect-src":"'self'","style-src":"'self'","object-src":"'none'","base-uri":"'none'","frame-ancestors":"'none'","form-action":"'none'"}))require(csp[k]===v,"unsafe or missing CSP "+k);
 require((r.headers.get("x-content-type-options")||"").toLowerCase()==="nosniff","missing nosniff");require(r.headers.get("referrer-policy")==="strict-origin-when-cross-origin","unexpected referrer policy");
 const scripts=[...s.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map(x=>x[0]);const workspace=routes.some(x=>x.path===path);require(workspace?scripts.length===1&&scripts[0]==='<script type="module" src="/assets/app.mjs"></script>':scripts.length===0,"unexpected executable script in preview");
 })));
 // A valid HTML shell is insufficient if its backing data was lost or served by a fallback.
 const json=(r,s)=>{require(r.status===200,"HTTP "+r.status);require(/application\/json/i.test(r.headers.get("content-type")||""),"not JSON data");return JSON.parse(s);};
 await check("/data/cards.json",(r,s)=>{const d=json(r,s);require(d.normalizedSchema===1&&Array.isArray(d.cards)&&d.cards.length>=10000,"incomplete normalized catalog");require(new Set(d.cards.map(c=>c.id)).size===d.cards.length,"duplicate catalog IDs");});
 await check("/data/format-master-duel.json",(r,s)=>{const d=json(r,s),a=d.rarities;require(Array.isArray(d.ids)&&a?.schema===1&&a.poolSize===d.ids.length&&a.poolSize>=13993,"missing digital rarity coverage");const ids=["N","R","SR","UR"].flatMap(k=>{require(Array.isArray(a.groups?.[k])&&a.groups[k].length===a.counts?.[k],"rarity group count mismatch");return a.groups[k];});const pool=new Set(d.ids);require(ids.length===pool.size&&new Set(ids).size===pool.size&&ids.every(id=>pool.has(id)),"rarity pool identity mismatch");});
 await check("/data/format-duel-links.json",(r,s)=>{const d=json(r,s);require(Array.isArray(d.ids)&&d.sourceRows>=273&&d.matched>=208&&Array.isArray(d.rows)&&d.rows.length===d.matched&&Array.isArray(d.unmatched)&&d.matched+d.unmatched.length===d.sourceRows,"missing Duel Links reference partition");const pool=new Set(d.ids);require(d.rows.every(x=>pool.has(x.id)&&d.restrictions?.[x.id]===x.status)&&Object.keys(d.restrictions||{}).length===d.matched,"invalid matched restrictions");});
 await check("/data/regional-rules.json",(r,s)=>{const d=json(r,s);require(d.schema===1&&Array.isArray(d.snapshots)&&d.snapshots.length>=9,"missing regional snapshots");require(d.snapshots.every(x=>x.referenceOnly&&x.ready&&x.rows.length===x.sourceRows)&&d.snapshots.reduce((n,x)=>n+x.rows.length,0)>=3146,"incomplete regional records");});
 return {origin,expected,passed:results.filter(x=>x.ok).length,total:results.length,results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await auditPreview(process.argv[2],process.argv[3]);console.log(JSON.stringify(result,null,2));if(result.passed!==result.total)process.exitCode=1;}catch(e){console.error(e.message);process.exitCode=1;}}
