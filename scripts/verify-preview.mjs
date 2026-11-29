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
 const pages=[{path:"/",heading:"All your card tools.<br><em>One workspace.</em>"},...routes.map(r=>({path:r.path,heading:escape(r.title)})),{path:"/about/",heading:"About Card Workshop"},{path:"/privacy/",heading:"Privacy"},{path:"/sources/",heading:"Data sources &amp; rights"}];
 for(let i=0;i<pages.length;i+=6)await Promise.all(pages.slice(i,i+6).map(({path,heading})=>check(path,(r,s)=>{
 require(r.status===200,"HTTP "+r.status);require(/text\/html/i.test(r.headers.get("content-type")||""),"not HTML");
 require(/noindex/i.test(r.headers.get("x-robots-tag")||""),"missing noindex header");require(/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(s),"missing noindex meta");
 require(s.includes("<h1>"+heading+"</h1>"),"wrong page identity or fallback");require(!/<link\s+rel=["']canonical["']/i.test(s),"unexpected preview canonical");
 const csp=Object.fromEntries((r.headers.get("content-security-policy")||"").split(";").map(v=>v.trim()).filter(Boolean).map(v=>{const [k,...values]=v.split(/\s+/);return [k,values.join(" ")];}));
 for(const [k,v] of Object.entries({"default-src":"'self'","script-src":"'self'","connect-src":"'self'","style-src":"'self'","object-src":"'none'","base-uri":"'none'","frame-ancestors":"'none'","form-action":"'none'"}))require(csp[k]===v,"unsafe or missing CSP "+k);
 require((r.headers.get("x-content-type-options")||"").toLowerCase()==="nosniff","missing nosniff");require(r.headers.get("referrer-policy")==="strict-origin-when-cross-origin","unexpected referrer policy");
 const scripts=[...s.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map(x=>x[0]);require(scripts.length===1&&scripts[0]==='<script type="module" src="/assets/app.mjs"></script>',"unexpected script in preview");
 })));
 return {origin,expected,passed:results.filter(x=>x.ok).length,total:results.length,results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await auditPreview(process.argv[2],process.argv[3]);console.log(JSON.stringify(result,null,2));if(result.passed!==result.total)process.exitCode=1;}catch(e){console.error(e.message);process.exitCode=1;}}
