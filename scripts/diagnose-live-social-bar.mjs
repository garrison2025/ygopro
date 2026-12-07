import {chromium} from "playwright";
const origin="https://duelcardtools.com",src="https://bauval.org/14/dd1b7886a68806ece2d018e897717915";
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const requests=[],responses=[],failures=[],violations=[],errors=[];
 const host=u=>{try{return new URL(u).origin}catch{return String(u).slice(0,80)}};
 const external=u=>host(u)!==origin&&/^https?:/.test(u);
 await page.exposeFunction("reportCSP",v=>violations.push(v));
 await page.addInitScript(()=>document.addEventListener("securitypolicyviolation",e=>{let blocked=e.blockedURI;try{blocked=new URL(blocked).origin}catch{};window.reportCSP({directive:e.effectiveDirective,blocked});}));
 page.on("request",r=>{if(external(r.url()))requests.push({origin:host(r.url()),type:r.resourceType(),initial:r.url()===src});});
 page.on("response",r=>{if(external(r.url()))responses.push({origin:host(r.url()),status:r.status(),type:r.request().resourceType(),initial:r.url()===src});});
 page.on("requestfailed",r=>{if(external(r.url()))failures.push({origin:host(r.url()),type:r.resourceType(),error:r.failure()?.errorText,initial:r.url()===src});});
 page.on("pageerror",e=>errors.push(String(e.message).slice(0,200)));
 const response=await page.goto(origin+"/",{waitUntil:"domcontentloaded",timeout:30000});
 await page.waitForTimeout(12000);
 const placement=await page.evaluate(src=>({count:[...document.scripts].filter(s=>s.src===src).length,frames:[...document.querySelectorAll("iframe")].map(x=>{try{return new URL(x.src).origin}catch{return x.src?"non-http":"empty"}}),fixed:[...document.querySelectorAll("body *")].filter(x=>getComputedStyle(x).position==="fixed"&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0).slice(0,25).map(x=>({tag:x.tagName,w:Math.round(x.getBoundingClientRect().width),h:Math.round(x.getBoundingClientRect().height)}))}),src);
 console.log("LIVE_SOCIAL_BAR "+JSON.stringify({status:response.status(),csp:response.headers()["content-security-policy"],placement,requests,responses,failures,violations,errors}));
}finally{await browser.close()}
