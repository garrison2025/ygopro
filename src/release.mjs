export function releasePolicy(raw,paths,requestedMode="preview"){
 if(!["preview","production"].includes(requestedMode))throw Error("Unknown release mode");
 if(requestedMode==="preview")return {mode:"preview",origin:null,index:new Set()};
 if(raw.mode!=="production"||!raw.productionOrigin||!Array.isArray(raw.approvedIndexPaths)||!raw.approvedIndexPaths.length)throw Error("Production blocked: explicit reviewed release policy required");
 const u=new URL(raw.productionOrigin);if(u.protocol!=="https:"||u.origin!==raw.productionOrigin||u.username||u.password||u.hostname.endsWith(".pages.dev")||u.hostname==="localhost"||!u.hostname.includes("."))throw Error("Use an approved HTTPS custom origin");
 const index=new Set(raw.approvedIndexPaths);if(index.size!==raw.approvedIndexPaths.length||[...index].some(p=>!paths.includes(p)))throw Error("Invalid approved index routes");
 return {mode:"production",origin:u.origin,index};
}
export function seoHead(policy,path,title,description){
 const e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const indexable=policy.index.has(path),url=policy.origin?policy.origin+path:null;
 return '<meta name="robots" content="'+(indexable?"index,follow":"noindex,nofollow")+'"><title>'+e(title)+'</title><meta name="description" content="'+e(description)+'">'+(url?'<link rel="canonical" href="'+e(url)+'"><meta property="og:url" content="'+e(url)+'">':"")+'<meta property="og:type" content="website"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(description)+'">';
}
export function sitemap(policy){if(!policy.origin)return null;return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...policy.index].sort().map(p=>'<url><loc>'+policy.origin+p+'</loc></url>').join("")+'</urlset>\n';}
