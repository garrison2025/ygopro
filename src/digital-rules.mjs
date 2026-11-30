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

// Dated Speed Duel changes only, independently reported by YGOrganization and YgoCombo.
// No Rush Duel entries or effect text. The delta is not a complete new list.
export const duelLinksDecember=Object.freeze({effective:"2026-12-01",source:"https://www.ygocombo.com/news/duel-links-banlist-december-2026/",corroboration:"https://ygorganization.com/duel-links-forbidden-limited-list-and-skill-changes-for-november",changes:[
 ["Mementoal Tecuhtlica - Combined Creation",null,"Limited 1"],["Master of Ham",null,"Limited 1"],["Sinful Spoils of Betrayal - Silvera",null,"Limited 1"],["Number 90: Galaxy-Eyes Photon Lord",null,"Limited 1"],["Photon Jumper","Limited 2","Limited 1"],["Bystial Saronir","Limited 3","Limited 2"],["Mementotlan Bone Party",null,"Limited 3"],["Imsety, Glory of Horus",null,"Limited 3"],["Stand Up Centur-Ion!",null,"Limited 3"],["Centur-Ion Phalanx",null,"Limited 3"],['Therion "Empress" Alasia',"Limited 3",null]
]});
export const dlName=s=>String(s||"").normalize("NFKC").replace(/\s*\(Duel Links\)$/i,"").replace(/[’‘]/g,"'").replace(/[–—−]/g,"-").replace(/\s+/g," ").trim().toLowerCase();
export function duelLinksNameRules(pool){
 const map=new Map(),conflicts=new Set();
 if(!pool||pool.userProvided)return map;
 for(const row of [...(pool.rows||[]),...(pool.unmatched||[])]){const key=dlName(row.sourceName||row.name);if(!key||!["Forbidden","Limited 1","Limited 2","Limited 3"].includes(row.status))continue;if(map.has(key)&&map.get(key)!==row.status)conflicts.add(key);else map.set(key,row.status);}
 for(const key of conflicts)map.delete(key);return map;
}

// Independently reviewed historical release dates, not an assertion of account ownership,
// present acquisition, or unrestricted legality. Existing catalog IDs are reused.
export const duelLinksReleasedSupplement=Object.freeze([[37474917,"Catapult Warrior","2022-01-01","https://www.duellinksmeta.com/cards/Catapult%20Warrior"],[10158145,"Knightmare Corruptor Iblee","2022-12-31","https://www.duellinksmeta.com/cards/Knightmare%20Corruptor%20Iblee"],[10584050,"Springans Blast!","2025-03-26","https://www.duellinksmeta.com/cards/Springans%20Blast!"],[46924949,"Beatraptor","2025-03-26","https://www.duellinksmeta.com/cards/Beatraptor"],[31353051,"Exploderokket Dragon","2024-05-27","https://www.duellinksmeta.com/cards/Exploderokket%20Dragon"],[36239585,"Ghostrick Fairy","2024-10-24","https://www.duellinksmeta.com/cards/Ghostrick%20Fairy"],[59042331,"Hedge Guard","2024-10-24","https://www.duellinksmeta.com/cards/Hedge%20Guard"],[17658803,"Luster Dragon #2","2017-04-11","https://www.duellinksmeta.com/cards/Luster%20Dragon%20%232"],[63265554,"Power Tool Braver Dragon","2025-01-24","https://www.duellinksmeta.com/cards/Power%20Tool%20Braver%20Dragon"],[52323874,"Raidraptor - Fiend Eagle","2023-02-28","https://www.duellinksmeta.com/cards/Raidraptor%20-%20Fiend%20Eagle"],[79985120,"Raidraptor - Revolution Falcon - Air Raid","2024-05-01","https://www.duellinksmeta.com/cards/Raidraptor%20-%20Revolution%20Falcon%20-%20Air%20Raid"],[15092394,"Raidraptor - Stranger Falcon","2023-02-28","https://www.duellinksmeta.com/cards/Raidraptor%20-%20Stranger%20Falcon"],[58551308,"Spear Cretin","2023-05-30","https://www.duellinksmeta.com/cards/Spear%20Cretin"],[32986898,"Steel Star Regulator","2024-03-12","https://www.duellinksmeta.com/cards/Steel%20Star%20Regulator"],[48654323,"White Relic of Dogmatika","2025-07-25","https://www.duellinksmeta.com/cards/White%20Relic%20of%20Dogmatika"],[18027138,"Hippo Carnival","2024-10-24","https://www.duellinksmeta.com/cards/Hippo%20Carnival"],[53363708,"Supermagic Sword of Raptinus","2025-01-24","https://www.duellinksmeta.com/cards/Supermagic%20Sword%20of%20Raptinus"],[93087299,"Swords of Burning Light","2025-05-17","https://www.duellinksmeta.com/cards/Swords%20of%20Burning%20Light"],[36742774,"Synchro World","2026-05-21","https://www.duellinksmeta.com/cards/Synchro%20World"],[79844764,"The Monarchs Stormforth","2023-09-28","https://www.duellinksmeta.com/cards/The%20Monarchs%20Stormforth"],[3298689,"The Phantom Knights' Rank-Up-Magic Launch","2023-02-28","https://www.duellinksmeta.com/cards/The%20Phantom%20Knights'%20Rank-Up-Magic%20Launch"],[22047978,"Battle Break","2025-05-17","https://www.duellinksmeta.com/cards/Battle%20Break"],[19688343,"Battlin' Boxing Cross Counter","2026-02-02","https://www.duellinksmeta.com/cards/Battlin'%20Boxing%20Cross%20Counter"],[67095270,"Dimension Wall","2024-09-08","https://www.duellinksmeta.com/cards/Dimension%20Wall"],[52503575,"Final Attack Orders","2024-10-24","https://www.duellinksmeta.com/cards/Final%20Attack%20Orders"],[59277750,"Intruder Alarm - Yellow Alert","2024-07-05","https://www.duellinksmeta.com/cards/Intruder%20Alarm%20-%20Yellow%20Alert"],[68779682,"Labrynth Barrage","2026-05-21","https://www.duellinksmeta.com/cards/Labrynth%20Barrage"],[36183881,"Majespecter Tornado","2024-09-08","https://www.duellinksmeta.com/cards/Majespecter%20Tornado"],[44509898,"Pinpoint Guard","2025-05-17","https://www.duellinksmeta.com/cards/Pinpoint%20Guard"],[71782404,"Red-Eyes Burn","2026-01-12","https://www.duellinksmeta.com/cards/Red-Eyes%20Burn"],[23912837,"Resh Shaddoll Incarnation","2024-01-12","https://www.duellinksmeta.com/cards/Resh%20Shaddoll%20Incarnation"],[42945701,"Spiritual Fire Art - Kurenai","2022-11-06","https://www.duellinksmeta.com/cards/Spiritual%20Fire%20Art%20-%20Kurenai"],[50470982,"The Paths of Destiny","2024-05-01","https://www.duellinksmeta.com/cards/The%20Paths%20of%20Destiny"],[4582942,"Vaalmonica Followed Rhythm","2026-04-28","https://www.duellinksmeta.com/cards/Vaalmonica%20Followed%20Rhythm"],[47921178,"Battlin' Boxer Chief Second","2025-01-24","https://www.duellinksmeta.com/cards/Battlin'%20Boxer%20Chief%20Second"],[34475451,"Construction Train Signal Red","2025-01-24","https://www.duellinksmeta.com/cards/Construction%20Train%20Signal%20Red"],[8170654,"Giant Kra-Corn","2025-12-31","https://www.duellinksmeta.com/cards/Giant%20Kra-Corn"],[69764158,"Peropero Cerperus","2025-05-17","https://www.duellinksmeta.com/cards/Peropero%20Cerperus"],[99913726,"Predaplant Drosophyllum Hydra","2024-10-24","https://www.duellinksmeta.com/cards/Predaplant%20Drosophyllum%20Hydra"],[82489470,"The Golden Swordsoul","2025-09-30","https://www.duellinksmeta.com/cards/The%20Golden%20Swordsoul"],[78748366,"Void Vanishment","2022-11-06","https://www.duellinksmeta.com/cards/Void%20Vanishment"],[276357,"Shinobird Salvation","2025-12-15","https://www.duellinksmeta.com/cards/Shinobird%20Salvation"],[89789152,"Tachyon Spiral Galaxy","2026-02-02","https://www.duellinksmeta.com/cards/Tachyon%20Spiral%20Galaxy"],[31548814,"Void Feast","2022-11-06","https://www.duellinksmeta.com/cards/Void%20Feast"],[21200905,"Aromaseraphy Jasmine","2026-06-26","https://www.duellinksmeta.com/cards/Aromaseraphy%20Jasmine"],[10602628,"Blackwing - Boreastorm the Wicked Wind","2026-07-28","https://www.duellinksmeta.com/cards/Blackwing%20-%20Boreastorm%20the%20Wicked%20Wind"],[30432463,"Dimonno Vaalmonica","2026-04-28","https://www.duellinksmeta.com/cards/Dimonno%20Vaalmonica"],[45710945,"Galaxy-Eyes Tachyon Primal","2026-02-02","https://www.duellinksmeta.com/cards/Galaxy-Eyes%20Tachyon%20Primal"],[54512827,"Ghostrick Lantern","2024-10-24","https://www.duellinksmeta.com/cards/Ghostrick%20Lantern"],[6855503,"Masquerade the Blazing Dragon","2025-07-25","https://www.duellinksmeta.com/cards/Masquerade%20the%20Blazing%20Dragon"],[63767246,"Number 38: Hope Harbinger Dragon Titanic Galaxy","2026-02-02","https://www.duellinksmeta.com/cards/Number%2038%3A%20Hope%20Harbinger%20Dragon%20Titanic%20Galaxy"],[9674034,"Snake-Eye Ash","2026-07-28","https://www.duellinksmeta.com/cards/Snake-Eye%20Ash"],[45663742,"Snake-Eye Oak","2026-07-28","https://www.duellinksmeta.com/cards/Snake-Eye%20Oak"],[10604644,"Therion \"King\" Regulus","2026-04-01","https://www.duellinksmeta.com/cards/Therion%20%22King%22%20Regulus"],[2563463,"Wandering Gryphon Rider","2026-06-26","https://www.duellinksmeta.com/cards/Wandering%20Gryphon%20Rider"],[67378104,"Celestial Observatory","2025-09-30","https://www.duellinksmeta.com/cards/Celestial%20Observatory"],[41367003,"Draw Muscle","2023-12-31","https://www.duellinksmeta.com/cards/Draw%20Muscle"],[73244186,"Moray of Avarice","2026-02-02","https://www.duellinksmeta.com/cards/Moray%20of%20Avarice"],[82016179,"Sylvan Charity","2026-04-01","https://www.duellinksmeta.com/cards/Sylvan%20Charity"],[36415522,"Performapal Pinch Helper","2023-05-26","https://www.duellinksmeta.com/cards/Performapal%20Pinch%20Helper"],[92958307,"Performapal Show Down","2024-10-24","https://www.duellinksmeta.com/cards/Performapal%20Show%20Down"]]);
export function duelLinksReleasedPool(base,cards,date){
 const ids=new Set(base.ids||[]),apiPoolSize=base.apiPoolSize??ids.size,added=[],rejected=[];
 for(const [id,name,released,source] of duelLinksReleasedSupplement){
  if(released>date||ids.has(id))continue;
  if(dlName(cards.get(id)?.name)!==dlName(name)){rejected.push({id,name});continue;}
  ids.add(id);added.push({id,name,released,source});
 }
 return {ids:[...ids],apiPoolSize,releaseSupplement:added,releaseRejected:rejected};
}

export function duelLinksSnapshot(base,cards,date=new Date().toISOString().slice(0,10)){
 if(!base||base.userProvided||base.effective!=="2026-10-08"||!validEffectiveDate(date)||date<base.effective)return base;
 const useDelta=date>=duelLinksDecember.effective,all=new Map();
 for(const r of [...(base.rows||[]),...(base.unmatched||[])]){const name=r.sourceName||r.name,key=dlName(name);if(!key||all.has(key))return base;all.set(key,{name,status:r.status,preferred:r.id});}
 if(useDelta){for(const [name,previous,next] of duelLinksDecember.changes){const key=dlName(name),old=all.get(key);if((old?.status??null)!==previous)return {...base,deltaError:"December changes did not match the pinned baseline; verify in game."};if(next)all.set(key,{name,status:next,preferred:old?.preferred});else all.delete(key);}}
 const corrected=duelLinksReleasedPool(base,cards,date),ids=new Set(corrected.ids),lookup=new Map();for(const [id,c] of cards){const key=dlName(c?.name);if(!key)continue;const arr=lookup.get(key)||[];arr.push({id,name:c.name});lookup.set(key,arr);}
 const rows=[],unmatched=[],restrictions={},ambiguous=[];
 for(const [key,r] of all){const candidates=lookup.get(key)||[],inside=candidates.filter(c=>ids.has(c.id));const selected=inside.find(c=>c.id===r.preferred)||(inside.length===1?inside[0]:null);
 if(selected){rows.push({id:selected.id,status:r.status,sourceName:r.name,catalogName:selected.name});for(const c of inside)restrictions[c.id]=r.status;}
 else{if(inside.length>1)ambiguous.push({name:r.name,status:r.status,candidates:inside});unmatched.push({name:r.name,status:r.status,candidates:inside,outsidePool:candidates.filter(c=>!ids.has(c.id))});}}
 const counts=Object.fromEntries(["Forbidden","Limited 1","Limited 2","Limited 3"].map(s=>[s,[...all.values()].filter(x=>x.status===s).length]));
 return {...base,...corrected,rows,unmatched,ambiguous,restrictions,counts,sourceRows:all.size,matched:rows.length,coverage:"partial",effective:useDelta?duelLinksDecember.effective:base.effective,source:useDelta?duelLinksDecember.source:base.source,baseEffective:base.effective,derivedFromDelta:useDelta};
}

export function activeDigitalRestrictions(pool,today=new Date().toISOString().slice(0,10)){
 const r=pool?.restrictions;if(!r||typeof r!=="object"||Array.isArray(r)||!validEffectiveDate(pool.effective)||pool.effective>today)return null;
 return r;
}
// Exact names found outside the dated API pool are restriction references only.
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
 if(format==="Duel Links")notices.push("Speed Duel only; initial deck limits and shared restriction groups. Account unlocks and Skills are checked separately in the builder; Rush Duel is excluded.");
 if(pool?.restrictions&&!restrictions){notices.push("Restriction snapshot is invalid or not yet effective; current restrictions cannot be checked.");return {issues,notices,usage,restrictionsAvailable:false};}
 if(!restrictions){notices.push("No independent restriction list loaded; legality cannot be checked.");return {issues,notices,usage,restrictionsAvailable:false};}
 const outside=format==="Duel Links"?duelLinksOutsideReferences(pool,cards):new Map(),named=format==="Duel Links"?duelLinksNameRules(pool):new Map();const usedOutside=[...new Set([...deck.main,...deck.extra])].filter(id=>outside.has(id));for(const id of usedOutside)notices.push(cards.get(id).name+": dated outside-pool reference "+outside.get(id)+". Not verified available in Speed Duel.");
 for(const g of constructionGroups([...deck.main,...deck.extra],cards)){const order=format==="Master Duel"?{Forbidden:0,Limited:1,"Semi-Limited":2}:{Forbidden:0,"Limited 1":1,"Limited 2":2,"Limited 3":3};const found=g.members.map(([id,c])=>({name:c.name,status:restrictions[id]??outside.get(id)??named.get(dlName(c.name))})).filter(x=>Object.hasOwn(order,x.status)).sort((a,b)=>order[a.status]-order[b.status])[0];if(!found)continue;const {name,status:s}=found,n=g.n,cap=order[s];if(s==="Forbidden")issues.push(name+": Forbidden.");else if(format==="Master Duel"){if(n>cap)issues.push(name+": "+s+" (max "+cap+").");}else usage[cap]+=n;}
 if(format==="Duel Links")for(const cap of [1,2,3])if(usage[cap]>cap)issues.push("Shared Limited "+cap+" group: "+usage[cap]+"/"+cap+".");
 if(pool.releaseSupplement?.length)notices.push("Card pool: "+pool.apiPoolSize+" API IDs + "+pool.releaseSupplement.length+" independently documented released cards. Release evidence is not ownership or current acquisition; bans still apply.");if(pool.releaseRejected?.length)notices.push(pool.releaseRejected.length+" release supplement identities unavailable in this catalog.");
 if(pool.derivedFromDelta)notices.push("October baseline plus 11 dated Speed Duel changes, not a newly certified full list.");if(pool.deltaError)notices.push(pool.deltaError);
 notices.push((pool.userProvided?"User-imported":"Bundled community")+" restriction snapshot effective "+pool.effective+". Verify current in-game list; no certification.");
 if(pool.coverage==="partial")notices.push("Partial coverage: "+pool.matched+" / "+pool.sourceRows+" source records matched. "+pool.unmatched.length+" source cards not matched to the bundled Duel Links pool. "+outside.size+" exact outside-pool identities are reference-only; "+(pool.unmatched.length-outside.size)+" unresolved local identities. Named restrictions also check exact names in your local catalog; card availability is not inferred. Shared counts are lower-bound checks, not a full legality verdict.");else if(pool.unmatched?.length)notices.push(pool.unmatched.length+" unmatched source IDs.");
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
 {id:"favorite-duel",name:"Favorite Duel",source:"https://www.duellinksmeta.com/skills/Favorite%20Duel",description:"At least four differently named Elemental HERO Normal Monsters in the starting deck. Summon limitations during play are not evaluated."},
 {id:"precious-dark",name:"Precious Cards of the Dark",source:"https://www.duellinksmeta.com/skills/Precious%20Cards%20of%20the%20Dark",description:"Selected activation prerequisite: at least six DARK monster copies in the Main Deck."},
 {id:"precious-light",name:"Precious Cards of the Light",source:"https://www.duellinksmeta.com/skills/Precious%20Cards%20of%20the%20Light",description:"Selected activation prerequisite: at least six LIGHT monster copies in the Main Deck."},
 {id:"icejade-ripple",name:"Icejade Ripple",source:"https://www.duellinksmeta.com/skills/Icejade%20Ripple",description:"Selected activation prerequisite: at least nine Icejade monster copies in the Main Deck. Summon restrictions are not simulated."},
 {id:"eye-united-dragon",name:"The Eye of the United Dragon",source:"https://www.duellinksmeta.com/skills/The%20Eye%20of%20the%20United%20Dragon",description:"Selected activation prerequisite: 15 Main Deck copies named Dark Magician or mentioning it. Unknown card text remains unknown; import your permitted local effect text."},
 {id:"starlight-drive",name:"Starlight Drive",source:"https://www.duellinksmeta.com/skills/Starlight%20Drive",description:"Selected activation prerequisite: at least seven Tuners in the Main Deck."},
 {id:"stardust-acceleration",name:"Stardust Acceleration",source:"https://www.duellinksmeta.com/skills/Stardust%20Acceleration",description:"Selected activation prerequisite: Stardust Dragon in the initial Extra Deck. In-duel summon restrictions are not evaluated."},
 {id:"shooting-star-road",name:"Shooting Star Road",source:"https://www.duellinksmeta.com/skills/Shooting%20Star%20Road",description:"Initial Main Deck: eight Junk/Synchron monster copies; initial Extra Deck: Shooting Star Dragon and four Junk/Synchron/Stardust monster copies."}
]);
export function skillCheck(deck,cards,key,texts=new Map()){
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
 if(["precious-dark","precious-light"].includes(key)){const attribute=key==="precious-dark"?"DARK":"LIGHT",n=main.filter(c=>type(c)==="Monster"&&c.attribute===attribute).length,u=main.filter(c=>!type(c)||type(c)==="Monster"&&!c.attribute).length;min(attribute+" monster copies",n,6,u);}
 if(key==="icejade-ripple")min("Icejade monster copies",main.filter(c=>named(c,/\bIcejade\b/i)).length,9,unknownMain);
 if(key==="starlight-drive")min("Main Deck Tuner copies",main.filter(c=>/\bTuner\b/i.test(c?.type||"")).length,7,unknownMain);
 if(key==="stardust-acceleration")min("Stardust Dragon in Extra Deck",extra.filter(c=>c?.name==="Stardust Dragon").length,1,unknownExtra);
 if(key==="shooting-star-road"){min("Junk/Synchron Main Deck monsters",main.filter(c=>named(c,/\b(Junk|Synchron)\b/i)).length,8,unknownMain);min("Shooting Star Dragon in Extra Deck",extra.filter(c=>c?.name==="Shooting Star Dragon").length,1,unknownExtra);min("Junk/Synchron/Stardust Extra Deck monsters",extra.filter(c=>named(c,/\b(Junk|Synchron|Stardust)\b/i)).length,4,unknownExtra);}
 if(key==="eye-united-dragon"){let n=0,u=0;for(const id of deck.main){const c=cards.get(id);if(c?.name==="Dark Magician")n++;else if(!c||!texts.has(id))u++;else if(/"Dark Magician"|“Dark Magician”/i.test(texts.get(id)))n++;}min("Dark Magician or mentioning cards",n,15,u);}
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
 return {status:issues.length?"not-met":uncertain.length||unknownMain||(["starter-hand","hero-alliance","stardust-acceleration","shooting-star-road"].includes(key)&&unknownExtra)?"unknown":"met",issues,uncertain,unknown:unknownMain+unknownExtra,profile};
}

export function duelLinksReferenceRows(pool,cards){
 const outside=duelLinksOutsideReferences(pool,cards);
 const links={"Unsinkable Titanica":"https://www.duellinksmeta.com/cards/Unsinkable%20Titanica","Imitation":"https://www.duellinksmeta.com/cards/Imitation","Synch Realm (Duel Links)":"https://ftp.yugipedia.com/wiki/October_8%2C_2026_Lists","Kiteroid":"https://www.duellinksmeta.com/cards/Kiteroid"};
 const evidence=new Map((pool?.releaseSupplement||[]).map(r=>[r.id,r]));
 return [...(pool?.rows||[]).map(r=>({name:r.sourceName,status:r.status,identity:evidence.has(r.id)?"release-supplement":"matched",id:r.id,source:evidence.get(r.id)?.source||null,released:evidence.get(r.id)?.released||null})),...(pool?.unmatched||[]).map(r=>{const id=r.outsidePool?.length===1?r.outsidePool[0].id:null;return {name:r.name,status:r.status,identity:outside.has(id)?"outside-pool":"unresolved",id:outside.has(id)?id:null,source:links[r.name]||null};})];
}

export const duelLinksNameOnlyCards=Object.freeze(["Unsinkable Titanica","Imitation","Synch Realm (Duel Links)","Kiteroid"]);
export function duelLinksNameOnlyCheck(deck,cards,pool,additional={},today=new Date().toISOString().slice(0,10)){
 const base=digitalCheck(deck,cards,"Duel Links",pool,today),usage={...base.usage},issues=[],unknown=[],rows=[];
 const names=base.restrictionsAvailable?duelLinksNameRules(pool):new Map();
 for(const name of duelLinksNameOnlyCards){const n=additional[name]??0;if(!Number.isInteger(n)||n<0||n>3)throw Error("Use 0–3 additional copies per name.");
 const key=dlName(name),existing=[...deck.main,...deck.extra].filter(id=>dlName(cards.get(id)?.name)===key).length,status=names.get(key)||null;
 rows.push({name,n,existing,status});if(!n)continue;if(existing+n>3)issues.push(name+": combined count "+(existing+n)+"/3.");
 if(!status)unknown.push(name);else if(status==="Forbidden")issues.push(name+": Forbidden.");else usage[Number(status.slice(-1))]+=n;
 }
 if(base.restrictionsAvailable)for(const cap of [1,2,3])if(usage[cap]>cap)issues.push("Shared Limited "+cap+" group: "+usage[cap]+"/"+cap+".");
 return {rows,usage,issues,unknown,restrictionsAvailable:base.restrictionsAvailable};
}
