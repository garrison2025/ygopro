// Exact two-group sampling without replacement, including overlap.
function choose(n,k){if(k<0||k>n)return 0;k=Math.min(k,n-k);let out=1;for(let i=1;i<=k;i++)out*=((n-i+1)/i);return out;}
export function twoGroupProbability(N,A,B,O,draw,minA=1,minB=1){
 for(const x of [N,A,B,O,draw,minA,minB])if(!Number.isSafeInteger(x)||x<0)throw Error("Use nonnegative integers.");
 if(N<1||N>500||A>N||B>N||O>Math.min(A,B)||A+B-O>N||draw>N||draw>30)throw Error("Invalid group sizes or overlap. Use 1–500 cards and at most 30 draws.");
 const sizes=[A-O,B-O,O,N-A-B+O],den=choose(N,draw);
 let both=0,either=0,aHit=0,bHit=0,neither=0;
 const combinations=sizes.map(n=>Array.from({length:Math.min(n,draw)+1},(_,k)=>choose(n,k)));
 for(let a=0;a<=Math.min(sizes[0],draw);a++)for(let b=0;b<=Math.min(sizes[1],draw-a);b++)for(let o=0;o<=Math.min(sizes[2],draw-a-b);o++){
  const rest=draw-a-b-o;if(rest>sizes[3])continue;
  const p=combinations[0][a]*combinations[1][b]*combinations[2][o]*combinations[3][rest]/den;
  const x=a+o>=minA,y=b+o>=minB;
  if(x)aHit+=p;if(y)bHit+=p;if(x&&y)both+=p;if(x||y)either+=p;if(!x&&!y)neither+=p;
 }
 const clamp=x=>Math.max(0,Math.min(1,x));return Object.fromEntries(Object.entries({both,either,aHit,bHit,neither}).map(([k,v])=>[k,clamp(v)]));
}
export function groupsFromDeck(ids,groupA,groupB){
 const a=new Set(groupA),b=new Set(groupB);let A=0,B=0,O=0;
 for(const id of ids){const x=a.has(id),y=b.has(id);if(x)A++;if(y)B++;if(x&&y)O++;}
 return {N:ids.length,A,B,O};
}
export function cleanDeck(d){if(!d||typeof d!=="object")throw Error("Invalid deck.");const out={};for(const z of ["main","extra","side"]){if(!Array.isArray(d[z])||d[z].length>500||d[z].some(id=>!Number.isSafeInteger(id)||id<=0))throw Error("Invalid deck section: "+z);out[z]=[...d[z]];}return out;}
export function validateBackup(raw){
 if(!raw||raw.schema!=="card-workshop-backup"||raw.version!==1)throw Error("Unsupported backup format or version.");
 const deck=cleanDeck(raw.deck);if(!Array.isArray(raw.slots)||raw.slots.length>50)throw Error("Invalid saved deck library.");
 const slots=raw.slots.map(s=>{if(!s||typeof s.name!=="string"||!s.name.trim()||s.name.length>60)throw Error("Invalid saved deck name.");return {name:s.name,deck:cleanDeck(s.deck)};});
 if(!raw.collection||typeof raw.collection!=="object"||Array.isArray(raw.collection))throw Error("Invalid collection.");
 const entries=Object.entries(raw.collection);if(entries.length>100000||entries.some(([id,v])=>!/^[1-9]\d*$/.test(id)||!Number.isSafeInteger(Number(id))||typeof v!=="boolean"&&!(Number.isSafeInteger(v)&&v>=0&&v<=999)))throw Error("Invalid collection card entries.");
 return {schema:"card-workshop-backup",version:1,deck,slots,collection:Object.fromEntries(entries)};
}
export function writeBackup(storage,raw){
 const data=validateBackup(raw),keys=["deck","slots","collection"],old=keys.map(k=>storage.getItem("cw:"+k));
 try{for(const k of keys)storage.setItem("cw:"+k,JSON.stringify(data[k]));}
 catch(err){let restored=true;for(let i=0;i<keys.length;i++){try{if(old[i]===null)storage.removeItem("cw:"+keys[i]);else storage.setItem("cw:"+keys[i],old[i]);}catch{restored=false;}}throw Error(restored?"Restore failed; previous local data retained.":"Restore failed and rollback was incomplete; use your backup file.");}
 return data;
}
