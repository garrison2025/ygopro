import {readFile} from "node:fs/promises";
import {eventDecks,resolveEventDeck} from "../src/event-decks.mjs";
import {competitiveReferences} from "../src/competitive-references.mjs";
import {routes} from "../src/routes.mjs";
const {cards}=JSON.parse(await readFile("data/cards.json","utf8"));
const today=Date.now(),themes=new Set(routes.filter(r=>r.kind==="theme").map(r=>r.scope));
const errors=[],seen=new Set(),records=[];
for(const record of eventDecks){
 const key=[record.format,record.event,record.date,record.placement].join("|");
 if(seen.has(key))errors.push("Duplicate event result: "+key);seen.add(key);
 const date=Date.parse(record.date+"T00:00:00Z");
 if(!Number.isFinite(date)||date>today||new Date(date).toISOString().slice(0,10)!==record.date)errors.push("Invalid event date: "+key);
 if(!themes.has(record.scope)||!["TCG","Genesys"].includes(record.format)||!Number.isSafeInteger(record.placement)||record.placement<1)errors.push("Invalid scope, format or position: "+key);
 const u=new URL(record.source);if(u.protocol!=="https:"||u.hostname!=="yugiohblog.konami.com")errors.push("Unexpected source: "+key);
 const result=resolveEventDeck(record,cards);errors.push(...result.errors.map(x=>key+": "+x));records.push({scope:record.scope,format:record.format,event:record.event,date:record.date,placement:record.placement,ageDays:Math.floor((today-date)/86400000),ready:result.ready,source:record.source});
}
console.log(JSON.stringify({checkedAt:new Date(today).toISOString(),scope:"local integrity and age only; no remote data downloaded",fullLists:records.length,externalReferences:competitiveReferences.length,records,errors},null,2));if(errors.length)process.exitCode=1;
