import {auditPreview} from "./verify-preview.mjs";
const [origin,expected]=process.argv.slice(2);
const u=new URL(origin);if(u.origin!==origin||u.protocol!=="https:"||!u.hostname.endsWith(".pages.dev")||!/^[0-9a-f]{40}$/.test(expected||""))throw Error("Expected preview origin and exact SHA");
let observed=null;
for(let attempt=1;attempt<=12;attempt++){
 try{const response=await fetch(origin+"/build-info.json",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});if(response.ok){const info=await response.json();observed=info.commit;if(info.commit===expected){if(info.mode!=="preview")throw Error("Expected preview mode");break;}}}catch(e){console.log("Deployment probe:",e.message);}
 console.log("Deployment probe",attempt,"expected",expected,"observed",observed);
 if(attempt<12)await new Promise(r=>setTimeout(r,10000));
}
if(observed!==expected)throw Error("Exact main deployment not observed within bounded retry window: "+observed);
const result=await auditPreview(origin,expected);console.log(JSON.stringify(result,null,2));if(result.passed!==result.total)process.exitCode=1;
