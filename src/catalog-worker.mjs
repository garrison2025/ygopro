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

// Bound each structured-clone task instead of transferring a multi-megabyte
// array and a duplicate Map in one message.
export function* catalogBatches(cards,size=384){
 if(!Array.isArray(cards)||!Number.isSafeInteger(size)||size<1)throw Error("Invalid catalog batch");
 for(let i=0;i<cards.length;i+=size)yield cards.slice(i,i+size);
}

if(typeof self!=="undefined"&&typeof self.addEventListener==="function"){
 self.addEventListener("message",async event=>{
  try{
   const url=event.data?.url;
   if(typeof url!=="string"||!url.startsWith("/data/")||url.includes(".."))throw Error("Invalid catalog path.");
   const response=await fetch(url,{cache:"force-cache"});
   if(!response.ok)throw Error("Catalog unavailable ("+response.status+").");
   const prepared=prepareCatalog(await response.json());
   for(const cards of catalogBatches(prepared.cards))self.postMessage({ok:true,kind:"batch",cards});
   self.postMessage({ok:true,kind:"done",count:prepared.cards.length});
  }catch(error){self.postMessage({ok:false,error:String(error?.message||error)});}
 });
}
