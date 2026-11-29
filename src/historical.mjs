const key=s=>String(s).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g,"");
export function matchRestrictions(rows,cards){
 const names=new Map();for(const c of cards){const k=key(c.name);const ids=names.get(k)||[];ids.push(c.id);names.set(k,ids);}
 const restrictions={},unmatched=[],ambiguous=[];
 for(const row of rows){const ids=names.get(key(row.name))||[];if(!ids.length){unmatched.push(row.name);continue;}if(ids.length>1){ambiguous.push({name:row.name,ids});}
 for(const id of ids){if(Object.hasOwn(restrictions,id)&&restrictions[id]!==row.status)throw Error("Conflicting historical restrictions");restrictions[id]=row.status;}}
 return {restrictions,unmatched,ambiguous};
}
export function historicalPool(catalog,formatData){const p=formatData?.formats?.Edison;if(!p)return [];const ids=new Set(p.ids);return catalog.filter(c=>ids.has(c.id)&&p.restrictions?.[c.id]!=="Forbidden");}
