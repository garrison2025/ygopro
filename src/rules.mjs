import {counts,zones,structuralCheck,constructionGroups} from "./engine.mjs";
import {digitalCheck,activeDigitalRestrictions} from "./digital-rules.mjs";
export function preferredTCGSnapshot(rows,today=new Date().toISOString().slice(0,10)){return rows.filter(x=>x.format==="TCG"&&x.region==="AMER"&&x.officialCompared&&x.ready&&x.referenceOnly&&x.rows?.length===x.sourceRows&&x.effective<=today).sort((a,b)=>b.effective.localeCompare(a.effective))[0]||null;}
export function withTCGSnapshot(pool,row,user=false){return row?{...pool,localRestrictions:Object.fromEntries(row.rows.map(x=>[x.id,x.status])),ruleRegion:row.region,ruleEffective:row.effective,ruleSource:user?"user":"official-reference"}:pool;}
export function genesysPointMap(pool,cards,row=null){
 const ids=new Set(pool?.ids||[]),source=row?Object.fromEntries(row.rows.map(x=>[x.id,x.points])):pool?.points||{},out={};
 for(const [id,p] of Object.entries(source)){const c=cards.get(Number(id));if(ids.has(Number(id))&&c&&!/Link|Pendulum|Token|Skill Card/i.test(c.type)&&Number.isSafeInteger(p)&&p>=0)out[id]=p;}
 if(row?.completeClaim===true&&!row.referenceOnly)for(const id of ids){const c=cards.get(id);if(c&&!/Link|Pendulum|Token|Skill Card/i.test(c.type)&&!Object.hasOwn(out,id))out[id]=0;}
 return out;
}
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
 if(banKey){for(const g of constructionGroups(all,cards)){const known=g.members.map(([id,c])=>({name:c.name,status:local?local[id]:c.ban?.[banKey]})).filter(x=>Object.hasOwn(limit,x.status)).sort((a,b)=>limit[a.status]-limit[b.status])[0];if(known&&g.n>limit[known.status])issues.push(known.name+": "+known.status+" (max "+limit[known.status]+", combined construction identity).");}notices.push(local?(pool.ruleSource==="official-reference"?"Official-reference":"User-selected local")+" restriction version "+pool.ruleRegion+" · "+pool.ruleEffective+". Missing entries unknown; not official certification.":"API restrictions are a snapshot, not an official tournament certification.");}
 if(format==="Edison"){if(pool?.restrictions){for(const g of constructionGroups(all,cards)){const known=g.members.map(([id,c])=>({name:c.name,status:pool.restrictions[id]})).filter(x=>Object.hasOwn(limit,x.status)).sort((a,b)=>limit[a.status]-limit[b.status])[0];if(known&&g.n>limit[known.status])issues.push(known.name+": "+known.status+" (max "+limit[known.status]+", March 2010).");}notices.push("March 1, 2010 Advanced list; historical API pool. Historical rulings and errata are not validated.");}else notices.push("Historical restriction snapshot unavailable.");}
 let digital=null;if(["Master Duel","Duel Links"].includes(format)){digital=digitalCheck(deck,cards,format,pool);issues.push(...digital.issues);notices.push(...digital.notices);}
 let points=null;
 if(format==="Genesys"){
  const costs=genesysPointMap(pool,cards),missing=[],rows=[];let total=0;
  for(const [id,n] of counts(all)){if(!Object.hasOwn(costs,id)){missing.push(id);continue;}const p=costs[id];total+=p*n;rows.push({id,n,p});}
  points={total,cap,missing,rows};
  if(total>cap)issues.push("Genesys point cap exceeded by "+(total-cap)+".");
  if(missing.length)notices.push(missing.length+" unique cards have unknown points; no zero-cost assumption.");
  notices.push("Genesys uses its own points system, not the TCG banlist.");if(pool?.zeroPolicy==="user-declared-complete")notices.push("Unlisted eligible cards use zero only under your declared complete snapshot; not independently certified.");
 }
 return {...result,issues:[...new Set(issues)],notices,points,digital,complete:false};
}
export function poolCards(catalog,data,format,today=new Date().toISOString().slice(0,10)){const p=data?.formats?.[format];if(!p)return [];const ids=new Set(p.ids);const restrictions=format==="Edison"?p.restrictions:["Master Duel","Duel Links"].includes(format)?activeDigitalRestrictions(p,today):null;return catalog.filter(c=>ids.has(c.id)&&restrictions?.[c.id]!=="Forbidden"&&p.localRestrictions?.[c.id]!=="Forbidden");}
