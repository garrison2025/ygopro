// Factual rarity mapping from the same API response as the digital pool.
export const raritySource="https://db.ygoprodeck.com/api/v7/cardinfo.php?format=master%20duel&misc=yes";
const labels={common:"N",normal:"N",n:"N",rare:"R",r:"R","super rare":"SR",sr:"SR","ultra rare":"UR",ur:"UR"};
export function makeRaritySnapshot(raw,ids,checked){
 const pool=new Set(ids),seen=new Set(),groups={N:[],R:[],SR:[],UR:[]};
 if(pool.size!==ids.length||!Array.isArray(raw?.data)||raw.data.length!==pool.size)throw Error("Master Duel rarity/pool count mismatch");
 for(const c of raw.data){const id=Number(c.id),rarity=labels[String(c.misc_info?.[0]?.md_rarity??"").trim().toLowerCase()];if(!pool.has(id)||seen.has(id)||!rarity)throw Error("Unknown, duplicate or missing Master Duel rarity: "+id);seen.add(id);groups[rarity].push(id);}
 for(const group of Object.values(groups))group.sort((a,b)=>a-b);
 return {schema:1,source:raritySource,sourceDocs:"https://ygoprodeck.com/api-guide/",checked,poolSize:ids.length,apiRows:raw.data.length,counts:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])),missing:0,unrecognized:{},outsidePool:0,craftabilityVerified:0,groups};
}
export function reconcileRarityAddition(old,next,ids){
 if(!old||!next||next.schema!==1||next.source!==raritySource||next.craftabilityVerified!==0||next.missing!==0||next.outsidePool!==0||next.poolSize!==ids.length||next.apiRows!==ids.length)throw Error("Missing complete matching Master Duel rarity candidate");
 const map=x=>{const out=new Map();for(const k of ["N","R","SR","UR"]){if(!Array.isArray(x.groups?.[k])||x.groups[k].length!==x.counts?.[k])throw Error("Invalid rarity groups");for(const id of x.groups[k]){if(!Number.isSafeInteger(id)||id<=0||out.has(id))throw Error("Duplicate rarity ID");out.set(id,k);}}return out;};
 const before=map(old),after=map(next),pool=new Set(ids);
 if(pool.size!==ids.length||after.size!==pool.size||[...after.keys()].some(id=>!pool.has(id)))throw Error("Rarity identity mismatch");
 for(const [id,k] of before)if(after.get(id)!==k)throw Error("Existing Master Duel rarity changed or removed: "+id);
 return next;
}
