import test from "node:test";
import assert from "node:assert/strict";
import {releasePolicy} from "../src/release.mjs";
import {adMarkup,cspDirectives,socialBarScript,socialBarURL} from "../src/advertising.mjs";
const raw={mode:"production",productionOrigin:"https://duelcardtools.com",approvedIndexPaths:["/"],contactEmail:"contact@duelcardtools.com",sourceReview:"pending",indexDecision:"owner-approved-nonmonetized",approvalNote:"Explicit operator decision",adsEnabled:true,adDecision:"owner-approved-adsterra-social-bar"};
test("exact publisher tag only in explicitly enabled production",()=>{
 const p=releasePolicy(raw,["/"],"production");
 assert.equal(adMarkup(p),'<script data-cfasync="false" src="https://bauval.org/14/dd1b7886a68806ece2d018e897717915"></script>');
 assert.equal(adMarkup(releasePolicy(raw,["/"],"preview")),"");
 assert.equal(adMarkup(releasePolicy({...raw,adsEnabled:false},["/"],"production")),"");
 assert.equal(p.index.size,1);
 assert.throws(()=>releasePolicy({...raw,adDecision:null},["/"],"production"));
 assert.equal(raw.sourceReview,"pending");
});
test("CSP permits supplied host only, no wildcard or unsafe executable inline",()=>{
 const p=releasePolicy(raw,["/"],"production");
 assert.equal(cspDirectives(p)["script-src"],"'self' https://bauval.org");
 assert.equal(cspDirectives(p)["connect-src"],"'self' https://bauval.org");
 assert.equal(cspDirectives(p)["object-src"],"'none'");
 assert.equal(cspDirectives({mode:"preview",adsEnabled:true})["script-src"],"'self'");
 assert.ok(socialBarScript.includes(socialBarURL));
});
