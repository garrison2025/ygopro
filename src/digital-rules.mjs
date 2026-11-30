import {counts,constructionGroups} from "./engine.mjs";
export function mapMasterDuel(vector,rawCards){
 if(!validEffectiveDate(vector?.date)||!vector.regulation||typeof vector.regulation!=="object")throw Error("Invalid vector");
 const lookup=new Map();
 for(const c of rawCards){const cid=Number(c.misc_info?.[0]?.konami_id),id=Number(c.id);if(!Number.isSafeInteger(cid)||cid<=0||!Number.isSafeInteger(id)||id<=0)continue;const a=lookup.get(cid)||new Set();a.add(id);lookup.set(cid,a);}
 const restrictions={},unmatched=[],ambiguous=[];
 for(const [cid,value] of Object.entries(vector.regulation)){if(!/^[1-9]\d*$/.test(cid)||![0,1,2].includes(value))throw Error("Unexpected regulation entry "+cid);const ids=[...(lookup.get(+cid)||[])];if(!ids.length){unmatched.push(cid);continue;}if(ids.length>1)ambiguous.push({cid,ids});for(const id of ids){const status=["Forbidden","Limited","Semi-Limited"][value];if(restrictions[id]&&restrictions[id]!==status)throw Error("Conflicting status");restrictions[id]=status;}}
 return {effective:vector.date,restrictions,sourceRows:Object.keys(vector.regulation).length,unmatched,ambiguous};
}
export function validEffectiveDate(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const n=Date.parse(s+"T00:00:00Z");return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s;}
export function parseDigitalList(input,format){
 if(!input||input.format!==format||!validEffectiveDate(input.effective))throw Error("Expected matching format and effective date YYYY-MM-DD");
 if(!Array.isArray(input.rows)||input.rows.length<1||input.rows.length>2000)throw Error("Invalid list size");
 const statuses=format==="Duel Links"?["Forbidden","Limited 1","Limited 2","Limited 3"]:["Forbidden","Limited","Semi-Limited"];
 const restrictions={};
 for(const row of input.rows){if(!Number.isSafeInteger(row.id)||row.id<=0||!statuses.includes(row.status)||Object.hasOwn(restrictions,row.id))throw Error("Invalid or duplicate restriction");restrictions[row.id]=row.status;}
 return {effective:input.effective,restrictions,source:"User-provided list",userProvided:true};
}
export function activeDigitalRestrictions(pool,today=new Date().toISOString().slice(0,10)){
 const r=pool?.restrictions;if(!r||typeof r!=="object"||Array.isArray(r)||!validEffectiveDate(pool.effective)||pool.effective>today)return null;
 return r;
}
// Exact names found outside the dated API pool are restriction references only.
export const duelLinksExternalReferences=Object.freeze({
 "Unsinkable Titanica":"https://www.duellinksmeta.com/cards/Unsinkable%20Titanica",
 "Imitation":"https://www.duellinksmeta.com/cards/Imitation",
 "Synch Realm (Duel Links)":"https://ftp.yugipedia.com/wiki/Synchronized_Realm_(Duel_Links)",
 "Kiteroid":"https://www.duellinksmeta.com/cards/Kiteroid"
});
export function duelLinksReferenceRows(pool,cards){
 const outside=duelLinksOutsideReferences(pool,cards);
 return [...(pool.rows||[]).map(x=>({name:x.sourceName,status:x.status,identity:"matched",id:x.id})),...(pool.unmatched||[]).map(x=>{
  const ids=(x.outsidePool||[]).filter(c=>outside.get(c.id)===x.status);
  const link=duelLinksExternalReferences[x.name];
  return {name:x.name,status:x.status,identity:ids.length?"outside":link?"external":"unresolved",...(ids.length?{id:ids[0].id}:{}),...(link?{link}:{})};
 })];
}
export function duelLinksOutsideReferences(pool,cards){
 if(pool?.userProvided||pool?.coverage!=="partial")return new Map();
 const norm=s=>String(s||"").normalize("NFKC").replace(/\s*\(Duel Links\)$/i,"").replaceAll("’","'").trim().toLowerCase();
 const ids=new Set(pool.ids||[]),out=new Map(),conflicts=new Set();
 for(const row of pool.unmatched||[]){const candidates=row.outsidePool;if(candidates?.length!==1||!["Forbidden","Limited 1","Limited 2","Limited 3"].includes(row.status))continue;const c=candidates[0],actual=cards.get(c.id);if(!actual||ids.has(c.id)||norm(row.name)!==norm(actual.name)||norm(c.name)!==norm(actual.name))continue;if(out.has(c.id)&&out.get(c.id)!==row.status)conflicts.add(c.id);else out.set(c.id,row.status);}
 for(const id of conflicts)out.delete(id);
 return out;
}
export function digitalCheck(deck,cards,format,pool,today=new Date().toISOString().slice(0,10)){
 const issues=[],notices=[],usage={1:0,2:0,3:0};const restrictions=activeDigitalRestrictions(pool,today);
 if(deck.side.length)issues.push("Side Deck is not used in standard in-game ranked play.");
 if(format==="Duel Links"&&deck.extra.length>9)issues.push("Extra Deck exceeds the nine unlocked Speed Duel slots.");
 if(format==="Duel Links")notices.push("Speed Duel baseline only; account unlocks, Skills and Rush Duel are not evaluated.");
 if(pool?.restrictions&&!restrictions){notices.push("Restriction snapshot is invalid or not yet effective; current restrictions cannot be checked.");return {issues,notices,usage,restrictionsAvailable:false};}
 if(!restrictions){notices.push("No independent restriction list loaded; legality cannot be checked.");return {issues,notices,usage,restrictionsAvailable:false};}
 const outside=format==="Duel Links"?duelLinksOutsideReferences(pool,cards):new Map();const usedOutside=[...new Set([...deck.main,...deck.extra])].filter(id=>outside.has(id));for(const id of usedOutside)notices.push(cards.get(id).name+": dated outside-pool reference "+outside.get(id)+". Not verified available in Speed Duel.");
 for(const g of constructionGroups([...deck.main,...deck.extra],cards)){const order=format==="Master Duel"?{Forbidden:0,Limited:1,"Semi-Limited":2}:{Forbidden:0,"Limited 1":1,"Limited 2":2,"Limited 3":3};const found=g.members.map(([id,c])=>({name:c.name,status:restrictions[id]??outside.get(id)})).filter(x=>Object.hasOwn(order,x.status)).sort((a,b)=>order[a.status]-order[b.status])[0];if(!found)continue;const {name,status:s}=found,n=g.n,cap=order[s];if(s==="Forbidden")issues.push(name+": Forbidden.");else if(format==="Master Duel"){if(n>cap)issues.push(name+": "+s+" (max "+cap+").");}else usage[cap]+=n;}
 if(format==="Duel Links")for(const cap of [1,2,3])if(usage[cap]>cap)issues.push("Shared Limited "+cap+" group: "+usage[cap]+"/"+cap+".");
 notices.push((pool.userProvided?"User-imported":"Bundled community")+" restriction snapshot effective "+pool.effective+". Verify current in-game list; no certification.");
 if(pool.coverage==="partial")notices.push("Partial coverage: "+pool.matched+" / "+pool.sourceRows+" source records matched. "+pool.unmatched.length+" source cards not in the bundled Duel Links pool. "+outside.size+" exact outside-pool identities are reference-only. Shared counts are lower-bound checks, not a full legality verdict.");else if(pool.unmatched?.length)notices.push(pool.unmatched.length+" unmatched source IDs.");
 return {issues,notices,usage,restrictionsAvailable:true};
}

// Paste exact English names under restriction group headings; unknown and duplicate IDs fail closed.
export function parseNamedRestrictions(text,catalog,format,effective){const allowed=format==="Duel Links"?["Forbidden","Limited 1","Limited 2","Limited 3"]:["Forbidden","Limited","Semi-Limited"];const norm=s=>s.normalize("NFKC").trim().replaceAll("’","'").replace(/\s+/g," ").toLowerCase();const names=new Map();for(const c of catalog){const k=norm(c.name),ids=names.get(k)||new Set();ids.add(c.id);names.set(k,ids);}const rows=[],bad=[];let status=null;if(typeof text!=="string"||text.length>250000)throw Error("Text too long.");for(const [i,line] of text.split(/\r?\n/).entries()){const s=line.trim();if(!s)continue;const h=allowed.find(x=>norm(x)===norm(s.replace(/:$/,"")));if(h){status=h;continue;}const ids=names.get(norm(s));if(!status||!ids||ids.size!==1){bad.push("Line "+(i+1)+": "+s.slice(0,100));continue;}rows.push({id:[...ids][0],status});}if(bad.length)throw Error("Unmatched names or missing headings: "+bad.slice(0,5).join(" · "));return parseDigitalList({format,effective,rows},format);}

 // Selected construction-only checks from dated community skill reference pages. No duel effects simulated.
export const skillProfiles=Object.freeze([
 {id:"balance",name:"Balance",source:"https://www.duellinksmeta.com/skills/Balance",description:"At least six Main Deck cards of each of Monster, Spell and Trap."},
 {id:"starter-hand",name:"Starter Hand",source:"https://www.duellinksmeta.com/skills/Starter%20Hand",description:"More Main Deck monsters than spells and traps combined; one each of the four Hand monsters; Xyz-only Extra Deck."},
 {id:"gathering",name:"Gathering of Cards",source:"https://www.duellinksmeta.com/skills/Gathering%20of%20Cards",description:"At least ten LIGHT Warrior monsters in Main Deck."},
 {id:"blue-eyes-dimension",name:"Blue-Eyes Dimension",source:"https://www.duellinksmeta.com/skills/Blue-Eyes%20Dimension",description:"Initial Main Deck includes nine or more Blue-Eyes monster copies; summon restrictions are not simulated."},
 {id:"hero-alliance",name:"HERO Alliance",source:"https://www.duellinksmeta.com/skills/HERO%20Alliance",description:"Main Deck: ten or more HERO monster copies, all Elemental HERO. Extra Deck: five or more Fusion monsters; Fusion monsters must be from the Elemental HERO, Neos or Neo-Spacian groups."},
 {id:"favorite-duel",name:"Favorite Duel",source:"https://www.duellinksmeta.com/skills/Favorite%20Duel",description:"At least four differently named Elemental HERO Normal Monsters in the starting deck. Summon limitations during play are not evaluated."}
]);
export function skillCheck(deck,cards,key){
 const profile=skillProfiles.find(x=>x.id===key);if(!profile)return {status:"not-selected",issues:[],unknown:0};
 const main=deck.main.map(id=>cards.get(id)),extra=deck.extra.map(id=>cards.get(id));
 const type=c=>/Monster/i.test(c?.type||"")?"Monster":/Spell Card/i.test(c?.type||"")?"Spell":/Trap Card/i.test(c?.type||"")?"Trap":null;
 const unknownMain=main.filter(c=>!type(c)).length,unknownExtra=extra.filter(c=>!c?.type).length,issues=[],uncertain=[];
 const count=t=>main.filter(c=>type(c)===t).length;
 function min(label,n,required,unknown){if(n<required){const msg=label+": "+n+"/"+required;if(n+unknown<required)issues.push(msg);else uncertain.push(msg+" (unknown records may affect result)");}}
 if(key==="balance")for(const t of ["Monster","Spell","Trap"])min(t,count(t),6,unknownMain);
 if(key==="starter-hand"){
  min("Main Deck monster majority",count("Monster"),Math.floor(main.length/2)+1,unknownMain);
  for(const name of ["Magic Hand","Fire Hand","Ice Hand","Prominence Hand"])min(name,main.filter(c=>c?.name===name).length,1,unknownMain);
  for(const c of extra)if(c?.type&&!/Xyz Monster/i.test(c.type))issues.push(c.name+": Extra Deck must contain only Xyz monsters.");
 }
 if(key==="gathering"){const known=main.filter(c=>type(c)==="Monster"&&c.attribute==="LIGHT"&&c.race==="Warrior").length,unknown=main.filter(c=>!type(c)||type(c)==="Monster"&&(!c.attribute||!c.race)).length;min("LIGHT Warrior monsters",known,10,unknown);if(unknown)uncertain.push("Some monster attributes or types are unknown.");}
 const named=(c,pattern)=>type(c)==="Monster"&&pattern.test(c.name||"");
 if(key==="blue-eyes-dimension")min("Blue-Eyes monster copies",main.filter(c=>named(c,/\bBlue-Eyes\b/i)).length,9,unknownMain);
 if(key==="hero-alliance"){
  const heroes=main.filter(c=>named(c,/\bHERO\b/));
  min("HERO monster copies",heroes.length,10,unknownMain);
  for(const c of heroes)if(!/\bElemental HERO\b/.test(c.name))issues.push(c.name+": not an Elemental HERO.");
  const fusion=extra.filter(c=>/Fusion Monster/i.test(c?.type||""));
  min("Fusion monster copies",fusion.length,5,unknownExtra);
  for(const c of fusion)if(!/\b(Elemental HERO|Neos|Neo-Spacian)\b/.test(c.name||""))issues.push(c.name+": outside the selected Fusion groups.");
 }
 if(key==="favorite-duel"){const names=new Set(main.filter(c=>/Normal Monster/i.test(c?.type||"")&&named(c,/\bElemental HERO\b/)).map(c=>c.name));min("Different Elemental HERO Normal Monsters",names.size,4,unknownMain);}
 return {status:issues.length?"not-met":uncertain.length||unknownMain||(["starter-hand","hero-alliance"].includes(key)&&unknownExtra)?"unknown":"met",issues,uncertain,unknown:unknownMain+unknownExtra,profile};
}
