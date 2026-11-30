import {counts,zones,structuralCheck,constructionGroups} from "./engine.mjs";
import {digitalCheck,activeDigitalRestrictions,duelLinksNameRules,dlName} from "./digital-rules.mjs";
export function preferredTCGSnapshot(rows,today=new Date().toISOString().slice(0,10)){return rows.filter(x=>x.format==="TCG"&&x.region==="AMER"&&x.officialCompared&&x.ready&&x.referenceOnly&&x.rows?.length===x.sourceRows&&x.effective<=today).sort((a,b)=>b.effective.localeCompare(a.effective))[0]||null;}
export function withTCGSnapshot(pool,row,user=false){return row?{...pool,localRestrictions:Object.fromEntries(row.rows.map(x=>[x.id,x.status])),ruleRegion:row.region,ruleEffective:row.effective,ruleSource:user?"user":"official-reference"}:pool;}
const pointEligible=c=>Boolean(c&&typeof c.type==="string"&&c.type&&!/Link|Pendulum|Token|Skill Card/i.test(c.type));
const pointName=(c,id)=>typeof c?.name==="string"&&c.name.trim()?"name:"+c.name.normalize("NFKC").trim().toLowerCase():"id:"+id;
export function validateGenesysPointRows(rows,pool,cards){
 if(!Array.isArray(rows)||!rows.length||rows.length>30000)throw Error("Expected 1–30,000 Genesys point rows.");
 const ids=new Set(pool?.ids||[]),seen=new Set(),names=new Map();
 for(const x of rows){const id=x?.id,c=cards.get(id);if(!Number.isSafeInteger(id)||id<=0||seen.has(id)||!ids.has(id)||!pointEligible(c)||!Number.isSafeInteger(x.points)||x.points<0)throw Error("Invalid, duplicate or ineligible Genesys card ID: "+id);seen.add(id);const key=pointName(c,id);if(names.has(key)&&names.get(key)!==x.points)throw Error("Conflicting points for same-name card: "+c.name);names.set(key,x.points);}
 return rows.map(({id,points})=>({id,points}));
}
export function genesysPointMap(pool,cards,row=null){
 const ids=new Set(pool?.ids||[]),source=row?Object.fromEntries(row.rows.map(x=>[x.id,x.points])):pool?.points||{},out={},values=new Map();
 // Exact card names unify alternative printing IDs, not different cards sharing
 // an always-treated-as construction name. Conflicting values stay unknown.
 for(const [raw,p] of Object.entries(source)){const id=Number(raw),c=cards.get(id);if(ids.has(id)&&pointEligible(c)&&Number.isSafeInteger(p)&&p>=0){const key=pointName(c,id),v=values.get(key)||new Set();v.add(p);values.set(key,v);}}
 for(const id of ids){const c=cards.get(id);if(!pointEligible(c))continue;const v=values.get(pointName(c,id));if(v?.size===1)out[id]=v.values().next().value;else if(!v&&row?.completeClaim===true&&!row.referenceOnly)out[id]=0;}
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
export function poolCards(catalog,data,format,today=new Date().toISOString().slice(0,10)){const p=data?.formats?.[format];if(!p)return [];const ids=new Set(p.ids);const restrictions=format==="Edison"?p.restrictions:["Master Duel","Duel Links"].includes(format)?activeDigitalRestrictions(p,today):null;const names=format==="Duel Links"&&restrictions?duelLinksNameRules(p):new Map();return catalog.filter(c=>ids.has(c.id)&&restrictions?.[c.id]!=="Forbidden"&&(format!=="Duel Links"||names.get(dlName(c.name))!=="Forbidden")&&p.localRestrictions?.[c.id]!=="Forbidden");}

export function genesysCoverage(pool,cards,values){const eligible=[...new Set(pool?.ids||[])].filter(id=>pointEligible(cards.get(id)));const known=eligible.filter(id=>values.has(id));return {eligible,known:known.length,zero:known.filter(id=>values.get(id)===0).length,unknown:eligible.length-known.length};}
