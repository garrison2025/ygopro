import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
export async function auditDeployedManifest(origin,commit,request=fetch,policy=null){
 const u=new URL(origin);if(u.origin!==origin||u.protocol!=="https:"||(policy?.mode==="production"?origin!==policy.productionOrigin||u.hostname.endsWith(".pages.dev"):!u.hostname.endsWith(".pages.dev")&&origin!==policy?.productionOrigin)||!/^[a-f0-9]{40}$/.test(commit))throw Error("Expected exact Pages origin and commit");
 const options=()=>({redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
 const res=await request(origin+"/release-manifest.json",options());
 if(!res.ok||!/application\/json/i.test(res.headers.get("content-type")||""))throw Error("Release manifest missing");
 const m=await res.json();
 if(m.schema!==1||m.commit!==commit||!Array.isArray(m.entries)||m.entries.length!==m.files||m.files>15000)throw Error("Manifest version or shape mismatch");
 const seen=new Set();
 for(const e of m.entries){if(typeof e.path!=="string"||!/^\/[a-zA-Z0-9_./-]+$/.test(e.path)||e.path.split("/").some(p=>p===".."||p===".")||e.path.includes("//")||seen.has(e.path)||!Number.isSafeInteger(e.bytes)||e.bytes<0||e.bytes>20*1024*1024||!/^[a-f0-9]{64}$/.test(e.sha256))throw Error("Invalid manifest entry");seen.add(e.path);}
 if(m.rawBytes!==m.entries.reduce((n,e)=>n+e.bytes,0))throw Error("Manifest total byte mismatch");
 for(const p of ["/assets/app.mjs","/assets/workspace.mjs","/data/cards.json","/data/format-master-duel.json","/data/format-duel-links.json","/data/regional-rules.json"])if(!seen.has(p))throw Error("Missing required manifest entry "+p);
 const styles=m.entries.filter(e=>/^\/assets\/style-[a-f0-9]{64}\.css$/.test(e.path));
 if(styles.length!==1||styles[0].path!=="/assets/style-"+styles[0].sha256+".css")throw Error("Missing or inconsistent content-addressed stylesheet");
 // Pages serves directory index documents at their clean URL. _headers is a
 // deployment configuration file, not a public asset; the HTTP policy is
 // validated separately by verify-preview. Custom 404 status is also separate.
 const entries=m.entries.filter(e=>e.path!=="/_headers"&&e.path!=="/404.html"),results=[];
 const publicPath=p=>p.endsWith("/index.html")?p.slice(0,-"index.html".length):p;
 for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(async e=>{try{const response=await request(origin+publicPath(e.path),options());if(!response.ok)throw Error("HTTP "+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(bytes.length!==e.bytes||createHash("sha256").update(bytes).digest("hex")!==e.sha256)throw Error("Content hash mismatch");results.push({path:e.path,ok:true});}catch(err){results.push({path:e.path,ok:false,error:err.message});}}));
 return {commit,manifestFiles:m.files,checked:results.length,passed:results.filter(x=>x.ok).length,excluded:m.entries.filter(e=>!entries.includes(e)).map(e=>e.path),results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await auditDeployedManifest(process.argv[2],process.argv[3]);console.log(JSON.stringify(result,null,2));if(result.checked!==result.passed)process.exitCode=1;}catch(e){console.error(e.message);process.exitCode=1;}}
