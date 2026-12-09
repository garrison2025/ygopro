// Cloudflare production main follows the reviewed repository policy. Branch previews never inherit it.
export function buildReleaseMode(raw,env={}){
 if(env.CF_PAGES==="1"&&env.CF_PAGES_BRANCH&&env.CF_PAGES_BRANCH!=="main")return "preview";
 if(env.CF_PAGES==="1"&&env.CF_PAGES_BRANCH==="main")return raw.mode==="production"?"production":"preview";
 if(env.RELEASE_MODE)return env.RELEASE_MODE;
 return "preview";
}
export function releasePolicy(raw,paths,requestedMode="preview"){
 if(!["preview","production"].includes(requestedMode))throw Error("Unknown release mode");
 if(requestedMode==="preview")return {mode:"preview",origin:null,index:new Set(),contact:raw.mode==="preview"&&typeof raw.contactEmail==="string"&&raw.contactEmail.length<=254&&/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(raw.contactEmail)?raw.contactEmail:null};
 if(raw.mode!=="production"||!raw.productionOrigin||!Array.isArray(raw.approvedIndexPaths)||!raw.approvedIndexPaths.length)throw Error("Production blocked: explicit reviewed release policy required");
 const u=new URL(raw.productionOrigin);if(u.protocol!=="https:"||u.origin!==raw.productionOrigin||u.username||u.password||u.hostname.endsWith(".pages.dev")||u.hostname==="localhost"||!u.hostname.includes("."))throw Error("Use an approved HTTPS custom origin");
 const index=new Set(raw.approvedIndexPaths);if(index.size!==raw.approvedIndexPaths.length||[...index].some(p=>!paths.includes(p)))throw Error("Invalid approved index routes");
 const contact=raw.contactEmail;
 if(typeof contact!=="string"||contact.length>254||!(/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(contact)))throw Error("Production blocked: valid public contact email required");
 const ads=raw.adsEnabled===true;
 if(ads&&raw.adDecision!=="owner-approved-adsterra-social-bar")throw Error("Production blocked: explicit Social Bar approval required");
 const ownerAd=ads&&raw.sourceReview==="pending"&&raw.indexDecision==="owner-approved-nonmonetized"&&raw.adDecision==="owner-approved-adsterra-social-bar";
 const indexOnly=raw.sourceReview==="pending"&&raw.indexDecision==="owner-approved-nonmonetized"&&raw.adsEnabled===false;
 if((raw.sourceReview!=="operator-reviewed"&&!indexOnly&&!ownerAd)||typeof raw.approvalNote!=="string"||!raw.approvalNote.trim())throw Error("Production blocked: record source reuse review or explicit nonmonetized index decision");
 const adsensePublisherId=raw.adsensePublisherId;
 if(adsensePublisherId!==undefined&&(typeof adsensePublisherId!=="string"||!/^pub-\d{16}$/.test(adsensePublisherId)))throw Error("Invalid AdSense publisher ID");
 return {mode:"production",origin:u.origin,index,contact,adsEnabled:ads,adsensePublisherId};
}
export function seoHead(policy,path,title,description){
 const e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const indexable=policy.index.has(path),url=policy.origin?policy.origin+path:null;
 return '<meta name="robots" content="'+(indexable?"index,follow":"noindex,nofollow")+'"><title>'+e(title)+'</title><meta name="description" content="'+e(description)+'">'+(url?'<link rel="canonical" href="'+e(url)+'"><meta property="og:url" content="'+e(url)+'">':"")+'<meta property="og:type" content="website"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'">';
}
export function sitemap(policy){if(!policy.origin)return null;return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...policy.index].sort().map(p=>'<url><loc>'+policy.origin+p+'</loc></url>').join("")+'</urlset>\n';}

export function breadcrumbTrail(route){
 if(!route||route.path==="/")return [];
 const parents=route.kind==="theme"?[{path:"/decks/",name:"Deck Lists"}]:route.kind==="set"?[{path:"/card-sets/",name:"Card Sets"}]:[];
 return [{path:"/",name:"Home"},...parents,{path:route.path,name:route.title}];
}
export function breadcrumbHTML(route){
 const trail=breadcrumbTrail(route),e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 if(!trail.length)return "";
 return '<nav class="breadcrumb" aria-label="Breadcrumb"><ol>'+trail.map((x,i)=>'<li>'+(i===trail.length-1?'<span aria-current="page">'+e(x.name)+'</span>':'<a href="'+e(x.path)+'">'+e(x.name)+'</a>')+'</li>').join("")+'</ol></nav>';
}
// Only describe visible pages. No fabricated author, ratings, or review claims.
export function structuredData(policy,path,title,description,brand="Duel Card Tools",route=null,citations=[]){
 if(!policy.origin||!policy.index.has(path))return "";
 const url=policy.origin+path,graph=[{"@type":"WebPage","@id":url+"#page",url,name:title,description,inLanguage:"en",isPartOf:{"@id":policy.origin+"/#website"}}];
 if(citations.length)graph[0].citation=[...new Set(citations.filter(x=>typeof x==="string"&&x.startsWith("https://")))];
 graph[0].isAccessibleForFree=true;
 graph.push({"@type":"WebSite","@id":policy.origin+"/#website",url:policy.origin+"/",name:brand,inLanguage:"en"});
 const trail=breadcrumbTrail(route);if(trail.length&&route.path===path&&trail.every(x=>policy.index.has(x.path))){const id=url+"#breadcrumb";graph[0].breadcrumb={"@id":id};graph.push({"@type":"BreadcrumbList","@id":id,itemListElement:trail.map((x,i)=>({"@type":"ListItem",position:i+1,name:x.name,item:policy.origin+x.path}))});}
 if(route?.path===path&&["builder","tester","pack","draft","maker","banmaker","database","points","ban"].includes(route.kind)){const id=url+"#app";graph[0].mainEntity={"@id":id};graph.push({"@type":"WebApplication","@id":id,name:route.title,url,description,applicationCategory:"GameApplication",operatingSystem:"Any",browserRequirements:"Requires JavaScript",isAccessibleForFree:true,offers:{"@type":"Offer",price:0,priceCurrency:"USD"},inLanguage:"en"});}
 return '<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":graph}).replaceAll("<","\\u003c").replaceAll(">","\\u003e").replaceAll("&","\\u0026")+'</script>';
}
