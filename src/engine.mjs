export const emptyDeck=()=>({main:[],extra:[],side:[]});
export const zones=["main","extra","side"];
export function parseYDK(text){
 const deck=emptyDeck();let zone=null;const invalid=[];
 for(const line of String(text).split(/\r?\n/)){
  const s=line.trim();if(!s)continue;
  if(s==="#main"||s==="#extra"||s==="!side"){zone=s.replace(/^[#!]/,"");continue;}
  if(/^[#!]/.test(s))continue;
  if(zone&&/^\d{1,8}$/.test(s)&&Number(s)>0&&deck[zone].length<500)deck[zone].push(Number(s));else invalid.push(s);
 }
 return {deck,invalid};
}
export const exportYDK=d=>"#created by Card Workshop\n#main\n"+d.main.join("\n")+"\n#extra\n"+d.extra.join("\n")+"\n!side\n"+d.side.join("\n")+"\n";
export function counts(ids){const m=new Map();for(const id of ids)m.set(id,(m.get(id)||0)+1);return m;}
// Construction identities only: conditional name-changing effects do not merge identities.
const constructionNames=new Map([
 ["neo-spacian marine dolphin","neo-spacian aqua dolphin"],["neo-spacian twinkle moss","neo-spacian glow moss"],
 ...["Harpie Lady 1","Harpie Lady 2","Harpie Lady 3","Cyber Harpie Lady"].map(n=>[n.toLowerCase(),"harpie lady"]),
 ...["A Legendary Ocean","Lemuria, the Forgotten City","Pacifis, the Phantasm City","Magellanica, the Deep Sea City"].map(n=>[n.toLowerCase(),"umi"])
]);
export function constructionKey(card,id){const name=typeof card?.name==="string"?card.name.trim().toLowerCase():"";return name?"name:"+(constructionNames.get(name)||name):"id:"+id;}
export function constructionCounts(ids,cards){const m=new Map();for(const id of ids){const key=constructionKey(cards.get(id),id);m.set(key,(m.get(key)||0)+1);}return m;}
const groupIndexes=new WeakMap();
export function constructionGroups(ids,cards){
 if(!ids.length)return []; // An empty deck does not require a catalog-wide identity index.
 let members=groupIndexes.get(cards);if(!members){members=new Map();for(const [id,c] of cards){const key=constructionKey(c,id),a=members.get(key)||[];a.push([id,c]);members.set(key,a);}groupIndexes.set(cards,members);}
 return [...constructionCounts(ids,cards)].map(([key,n])=>({key,n,members:members.get(key)||[],name:key.startsWith("name:")?key.slice(5):"#"+key.slice(3)}));
}
export const isExtra=c=>/Fusion|Synchro|Xyz|Link/i.test(c.type||"");
export function structuralCheck(d,cards,format="TCG"){
 const issues=[],unknown=[];const goat=format==="GOAT",min=format==="Duel Links"?20:40,max=goat?Infinity:format==="Duel Links"?30:60;
 if(d.main.length<min||d.main.length>max)issues.push(goat?"Main Deck requires at least 40 cards.":"Main Deck size outside "+min+"–"+max+".");
 if(goat){if(d.side.length!==0&&d.side.length!==15)issues.push("GOAT Side Deck must be empty or exactly 15 cards.");}else if(d.extra.length>15||d.side.length>15)issues.push("Extra/Side Deck exceeds 15 (generic check only).");
 for(const [id,n] of counts(zones.flatMap(z=>d[z]))){const c=cards.get(id);if(c&&/Token|Skill Card/i.test(c.type))issues.push(c.name+" cannot be included as a normal deck card.");if(!c)unknown.push(id);if(format==="Genesys"&&c&&/Link|Pendulum/i.test(c.type))issues.push(c.name+" is excluded by the baseline Genesys rules; verify current rules.");}
 for(const [key,n] of constructionCounts(zones.flatMap(z=>d[z]),cards))if(n>3)issues.push("More than three copies of "+(key.startsWith("name:")?key.slice(5):"#"+key.slice(3))+" (combined deck sections).");
 for(const z of ["main","extra"])for(const id of d[z]){const c=cards.get(id);if(c&&(isExtra(c)!==(z==="extra")||(goat&&z==="extra"&&!/Fusion/i.test(c.type))))issues.push(c.name+" is in the wrong deck section.");}
 return {issues:[...new Set(issues)],unknown,complete:false};
}
export function atLeast(N,K,n,k=1){
 for(const x of [N,K,n,k])if(!Number.isInteger(x)||x<0)throw Error("Use nonnegative integers.");
 if(N>500||K>N||n>N)throw Error("Check deck size, targets and draw size.");
 if(k===0)return 1;if(k>Math.min(K,n))return 0;
 // DP for sampling without replacement; avoids overflow.
 let p=[1];
 for(let i=0;i<n;i++){const next=Array(i+2).fill(0);for(let j=0;j<p.length;j++){if(!p[j])continue;const q=(K-j)/(N-i);if(q>0)next[j+1]+=p[j]*q;if(q<1)next[j]+=p[j]*(1-q);}p=next;}
 return Math.max(0,Math.min(1,p.slice(k).reduce((a,b)=>a+b,0)));
}
export function rng(seed){let a=Number(seed)>>>0;return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};}
export function shuffled(ids,random=Math.random){const a=[...ids];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function packs(pool,size,number,seed){if(!pool.length||!Number.isInteger(size)||size<1||size>20||!Number.isInteger(number)||number<1||number>100)throw Error("Choose a nonempty pool, 1–20 cards and 1–100 packs.");const random=rng(seed);return Array.from({length:number},()=>Array.from({length:size},()=>pool[Math.floor(random()*pool.length)]));}
export function normalize(raw){const arr=Array.isArray(raw)?raw:raw.data;if(!Array.isArray(arr))throw Error("Expected a card array.");const seen=new Set();return arr.filter(c=>Number.isSafeInteger(+c.id)&&+c.id>0&&typeof c.name==="string"&&!seen.has(+c.id)&&(seen.add(+c.id),true)).map(c=>({id:+c.id,name:c.name,type:String(c.type||""),race:String(c.race||""),attribute:String(c.attribute||""),atk:Number.isFinite(c.atk)?c.atk:null,def:Number.isFinite(c.def)?c.def:null,level:Number.isFinite(c.level)?c.level:null,archetype:String(c.archetype||""),sets:(Array.isArray(c.card_sets)?c.card_sets:Array.isArray(c.sets)?c.sets:[]).filter(s=>s&&typeof(s.set_name||s.name)==="string").map(s=>({name:s.set_name||s.name,code:String(s.set_code||s.code||""),rarity:String(s.set_rarity||s.rarity||"")})),ban:c.banlist_info||c.ban||{}}));}

// Exact-name imports only: never silently choose a near match or discard rows.
export function parseNamedDeck(text,catalog){
 const deck=emptyDeck(),invalid=[],byName=new Map(),key=s=>String(s).normalize("NFKC").trim().replaceAll("’","'").replace(/\s+/g," ").toLowerCase();
 for(const c of catalog){const k=key(c.name),ids=byName.get(k)||new Set();ids.add(c.id);byName.set(k,ids);}
 let zone=null;const input=String(text);if(input.length>100000)return {deck,invalid:["Input too long"]};
 for(const [index,line] of input.split(/\r?\n/).entries()){const s=line.trim();if(!s)continue;const h=s.match(/^(?:[# !]*)(main|extra|side)(?:\s+deck)?(?:\s*[:–-]?\s*\(?\d+\)?)?\s*:?$/i);if(h){zone=h[1].toLowerCase();continue;}
 const m=s.match(/^([1-9]\d?)\s*(?:[x×]\s*)?\s+(.+)$/i)||s.match(/^([1-9]\d?)[x×]\s*(.+)$/i);const ids=m?byName.get(key(m[2])):null,n=m?Number(m[1]):0;
 if(!zone||!ids||ids.size!==1||n>3||deck[zone].length+n>500){invalid.push("Line "+(index+1)+": "+s.slice(0,160));continue;}deck[zone].push(...Array(n).fill([...ids][0]));
 }return {deck,invalid};
}

// Only for user-imported data; the public build does not bundle card effect text.
export function localCardText(raw){const arr=Array.isArray(raw)?raw:raw?.data;if(!Array.isArray(arr))return new Map();const out=new Map();for(const c of arr){const id=Number(c?.id),v=c?.desc??c?.effectText;if(Number.isSafeInteger(id)&&id>0&&typeof v==="string"&&v.trim()&&v.length<=12000&&!out.has(id))out.set(id,v.trim());}return out;}
// An effect-only overlay preserves the loaded catalog and all format pools.
export function parseEffectOverlay(raw,known){
 const rows=Array.isArray(raw)?raw:raw?.cards??raw?.data;if(!Array.isArray(rows)||rows.length>30000)throw Error("Expected a card text array (maximum 30,000 rows).");
 const texts=new Map(),seen=new Set();let unmatched=0,empty=0;
 for(const row of rows){const id=Number(row?.id),value=row?.desc??row?.effectText;if(!Number.isSafeInteger(id)||id<=0||seen.has(id))throw Error("Invalid or duplicate card text ID: "+row?.id);seen.add(id);
 if(value==null||typeof value==="string"&&!value.trim()){empty++;continue;}if(typeof value!=="string"||value.length>12000)throw Error("Invalid or oversized card text: "+id);
 if(!known.has(id)){unmatched++;continue;}texts.set(id,value.trim());}
 if(!texts.size)throw Error("No matching non-empty card text records.");
 return {texts,unmatched,empty};
}
export function officialCardURL(card){const u=new URL("https://www.db.yugioh-card.com/yugiohdb/card_search.action");u.searchParams.set("request_locale","en");u.searchParams.set("ope","1");u.searchParams.set("stype","1");u.searchParams.set("keyword",card.name);return u.href;}

// Game stats: -1 is the source's variable/unknown sentinel, not an actual number.
export function cardStat(card,field){
 if(!/Monster/i.test(card?.type||"")||field==="def"&&/Link Monster/i.test(card.type))return null;
 const value=card[field];return Number.isFinite(value)&&value>=0?value:value===-1&&["atk","def"].includes(field)?"?":null;
}
export function cardStatNumber(card,field){const value=cardStat(card,field);return typeof value==="number"?value:null;}
export function cardStatText(card,field,label){const value=cardStat(card,field);return value===null?"":label+" "+value;}
