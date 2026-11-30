import {resolveMx,resolveTxt,resolveCname} from "node:dns/promises";
import {readFile} from "node:fs/promises";
import {routes} from "../src/routes.mjs";
import {releasePolicy} from "../src/release.mjs";
import {waitForPreview} from "./wait-preview.mjs";
const raw=JSON.parse(await readFile("release-policy.json","utf8"));
const paths=["/",...routes.map(r=>r.path),"/about/","/privacy/","/sources/","/terms/","/credits/","/contact/","/changelog/"];
if(raw.mode==="production")releasePolicy(raw,paths,"production");
const origin=raw.mode==="production"?raw.productionOrigin:"https://ygopro.pages.dev";
if(raw.productionOrigin){const host=new URL(raw.productionOrigin).hostname;const inspect=async(name,fn)=>{try{return {name,records:await fn()};}catch(e){return {name,error:e.code||e.message};}};const dns=await Promise.all([inspect("MX",()=>resolveMx(host)),inspect("SPF",async()=>(await resolveTxt(host)).map(x=>x.join("")).filter(x=>x.startsWith("v=spf1"))),inspect("www CNAME",()=>resolveCname("www."+host))]);console.log("CUSTOM_DOMAIN_DNS",JSON.stringify(dns));try{const r=await fetch("https://www."+host+"/",{redirect:"manual",signal:AbortSignal.timeout(10000)});console.log("WWW_ENTRY",JSON.stringify({status:r.status,location:r.headers.get("location")}));}catch(e){console.log("WWW_ENTRY",JSON.stringify({error:e.message}));}}
await waitForPreview(origin,process.argv[2],{policy:raw});
if(raw.mode==="preview"&&raw.productionOrigin){const u=new URL(raw.productionOrigin);if(u.protocol!=="https:"||u.origin!==raw.productionOrigin||u.hostname.endsWith(".pages.dev")||u.username||u.password)throw Error("Invalid configured custom domain");await waitForPreview(raw.productionOrigin,process.argv[2],{policy:raw});console.log("CUSTOM_DOMAIN_VERIFIED",raw.productionOrigin);}

