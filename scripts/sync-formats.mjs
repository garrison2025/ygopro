import {readFile,writeFile,rename} from "node:fs/promises";
import {apiFormats} from "../src/rules.mjs";
const catalog=JSON.parse(await readFile("data/cards.json","utf8")),known=new Set(catalog.cards.map(c=>c.id));
const formats={};
for(const [name,format] of Object.entries(apiFormats)){
 const url=new URL("https://db.ygoprodeck.com/api/v7/cardinfo.php");url.searchParams.set("format",format);if(name==="Genesys")url.searchParams.set("misc","yes");
 const res=await fetch(url,{signal:AbortSignal.timeout(90000)});if(!res.ok)throw Error(name+" HTTP "+res.status);
 const body=await res.json();if(!Array.isArray(body.data)||body.data.length<100)throw Error(name+" incomplete pool");
 const ids=[...new Set(body.data.map(c=>+c.id))].sort((a,b)=>a-b);
 if(ids.some(id=>!known.has(id)))throw Error(name+" has IDs missing from catalog; refresh base snapshot first");
 const points={};
 if(name==="Genesys"){
  for(const c of body.data){const value=c.genesys_points??c.misc_info?.[0]?.genesys_points;
   if(value!==undefined&&value!==null&&value!==""&&Number.isInteger(Number(value))&&Number(value)>=0)points[c.id]=Number(value);
  }
  if(Object.values(points).filter(x=>x>0).length<100)throw Error("Genesys response did not contain expected positive point values");
 }
 formats[name]={source:url.href,ids,...(name==="Genesys"?{points}:{})};
 console.log(name,ids.length,"cards",Object.keys(points).length,"explicit point values");
}
const result={source:"YGOPRODeck API v7",officialVerified:false,formats};
const payload=JSON.stringify(result);if(Buffer.byteLength(payload)>20*1024*1024)throw Error("Format data exceeds budget");
await writeFile("data/formats.tmp.json",payload);await rename("data/formats.tmp.json","data/formats.json");
