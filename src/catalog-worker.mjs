import {normalize} from "./engine.mjs";

export function prepareCatalog(raw){
 if(!raw||typeof raw!=="object")throw Error("Invalid catalog payload.");
 const cards=raw.normalizedSchema===1&&Array.isArray(raw.cards)?raw.cards:normalize(raw.cards||raw);
 if(!Array.isArray(cards))throw Error("Invalid catalog records.");
 const byId=new Map();
 for(const card of cards){
  if(!Number.isSafeInteger(card.id)||card.id<1||typeof card.name!=="string"||!card.name.trim()||byId.has(card.id))throw Error("Catalog contains an invalid or duplicate card ID.");
  byId.set(card.id,card);
 }
 return {cards,byId};
}

if(typeof self!=="undefined"&&typeof self.addEventListener==="function"){
 self.addEventListener("message",async event=>{
  try{
   const url=event.data?.url;
   if(typeof url!=="string"||!url.startsWith("/data/")||url.includes(".."))throw Error("Invalid catalog path.");
   const response=await fetch(url,{cache:"force-cache"});
   if(!response.ok)throw Error("Catalog unavailable ("+response.status+").");
   const prepared=prepareCatalog(await response.json());
   self.postMessage({ok:true,cards:prepared.cards,byId:prepared.byId});
  }catch(error){self.postMessage({ok:false,error:String(error?.message||error)});}
 });
}
