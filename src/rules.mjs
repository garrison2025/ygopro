import {counts,zones,structuralCheck} from "./engine.mjs";
import {digitalCheck,activeDigitalRestrictions} from "./digital-rules.mjs";
export const apiFormats={"TCG":"tcg","Genesys":"genesys","GOAT":"goat","Master Duel":"master duel","Duel Links":"duel links"};
export function inspectDeck(deck,cards,format,data,cap=100){
 const result=structuralCheck(deck,cards,format), issues=[...result.issues], notices=[];
 const pool=data?.formats?.[format], ids=pool?new Set(pool.ids):null;
 const all=zones.flatMap(z=>deck[z]);
 if(ids){for(const id of new Set(all))if(!ids.has(id))issues.push((cards.get(id)?.name||"#"+id)+" is outside the API format pool.");}
 else notices.push("Format pool not verified or available.");
 const limit={Forbidden:0,Limited:1,"Semi-Limited":2};
 const banKey={TCG:"ban_tcg",GOAT:"ban_goat"}[format];
 const local=pool?.localRestrictions;
 if(banKey){for(const [id,n] of counts(all)){const card=cards.get(id),status=local?local[id]:card?.ban?.[banKey];if(status in limit&&n>limit[status])issues.push(card.name+": "+status+" (max "+limit[status]+").");}notices.push(local?"User-selected local restriction version "+pool.ruleRegion+" · "+pool.ruleEffective+". Missing entries unknown; not official certification.":"API restrictions are a snapshot, not an official tournament certification.");}
 if(format==="Edison"){if(pool?.restrictions){for(const [id,n] of counts(all)){const status=pool.restrictions[id];if(status in limit&&n>limit[status])issues.push((cards.get(id)?.name||"#"+id)+": "+status+" (max "+limit[status]+", March 2010).");}notices.push("March 1, 2010 Advanced list; historical API pool. Historical rulings and errata are not validated.");}else notices.push("Historical restriction snapshot unavailable.");}
 let digital=null;if(["Master Duel","Duel Links"].includes(format)){digital=digitalCheck(deck,cards,format,pool);issues.push(...digital.issues);notices.push(...digital.notices);}
 let points=null;
 if(format==="Genesys"){
  const costs=pool?.points||{},missing=[],rows=[];let total=0;
  for(const [id,n] of counts(all)){if(!Object.hasOwn(costs,id)){missing.push(id);continue;}const p=costs[id];total+=p*n;rows.push({id,n,p});}
  points={total,cap,missing,rows};
  if(total>cap)issues.push("Genesys point cap exceeded by "+(total-cap)+".");
  if(missing.length)notices.push(missing.length+" unique cards have unknown points; no zero-cost assumption.");
  notices.push("Genesys uses its own points system, not the TCG banlist.");
 }
 return {...result,issues:[...new Set(issues)],notices,points,digital,complete:false};
}
export function poolCards(catalog,data,format,today=new Date().toISOString().slice(0,10)){const p=data?.formats?.[format];if(!p)return [];const ids=new Set(p.ids);const restrictions=format==="Edison"?p.restrictions:["Master Duel","Duel Links"].includes(format)?activeDigitalRestrictions(p,today):null;return catalog.filter(c=>ids.has(c.id)&&restrictions?.[c.id]!=="Forbidden"&&p.localRestrictions?.[c.id]!=="Forbidden");}
