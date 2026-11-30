import {auditPreview} from "./verify-preview.mjs";
import {auditDeployedManifest} from "./verify-deployed-manifest.mjs";
import {pathToFileURL} from "node:url";
export async function waitForPreview(origin,expected,{request=fetch,check=auditPreview,manifest=auditDeployedManifest,sleep=ms=>new Promise(r=>setTimeout(r,ms)),attempts=12,log=console.log,policy=null}={}){
 const u=new URL(origin);if(u.origin!==origin||u.protocol!=="https:"||(policy?.mode==="production"?origin!==policy.productionOrigin||u.hostname.endsWith(".pages.dev"):!u.hostname.endsWith(".pages.dev")&&origin!==policy?.productionOrigin)||!/^[0-9a-f]{40}$/.test(expected||""))throw Error("Expected preview origin and exact SHA");
 let last="not observed";
 const probe=async()=>{const response=await request(origin+"/build-info.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error("build info HTTP "+response.status);const info=await response.json();if(info.commit!==expected||info.mode!==(policy?.mode==="production"?"production":"preview"))throw Error("observed "+info.commit+" ("+info.mode+")");};
 for(let attempt=1;attempt<=attempts;attempt++){
  try{
   await probe();const a=await check(origin,expected,request,policy);if(a.passed!==a.total){log(JSON.stringify(a,null,2));throw Error("Preview checks "+a.passed+"/"+a.total);}
   const b=await manifest(origin,expected,request,policy);if(b.passed!==b.checked){log(JSON.stringify(b,null,2));throw Error("Manifest checks "+b.passed+"/"+b.checked);}
   await probe();log(JSON.stringify(a,null,2));log(JSON.stringify(b,null,2));return {preview:a,manifest:b};
  }catch(e){last=e.message;log("Deployment probe "+attempt+" expected "+expected+": "+last);if(attempt<attempts)await sleep(10000);}
 }
 throw Error("Exact consistent preview deployment not verified within bounded retry window: "+last);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{await waitForPreview(process.argv[2],process.argv[3]);}catch(e){console.error(e.message);process.exitCode=1;}}
