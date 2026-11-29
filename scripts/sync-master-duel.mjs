import {readFile,writeFile,rename} from "node:fs/promises";
import {mapMasterDuel} from "../src/digital-rules.mjs";
const source="https://dawnbrandbots.github.io/yaml-yugi-limit-regulation/master-duel/current.vector.json";
const api="https://db.ygoprodeck.com/api/v7/cardinfo.php?misc=yes";
async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error(url+" HTTP "+r.status);return r.json();}
const vector=await json(source),raw=await json(api);
if(!Array.isArray(raw.data)||raw.data.length<10000)throw Error("Incomplete catalog");
const result=mapMasterDuel(vector,raw.data),catalog=JSON.parse(await readFile("data/cards.json","utf8")),known=new Set(catalog.cards.map(c=>c.id));
const absent=Object.keys(result.restrictions).filter(id=>!known.has(+id));if(result.sourceRows<100||result.unmatched.length||result.ambiguous.length||absent.length)throw Error("Incomplete identity mapping "+JSON.stringify({unmatched:result.unmatched,ambiguous:result.ambiguous,absent}));
if(result.effective>new Date().toISOString().slice(0,10))throw Error("Future banlist not effective yet");
const snapshot={...result,source,identitySource:api,officialVerified:false};
await writeFile("data/master-duel.tmp.json",JSON.stringify(snapshot,null,2));await rename("data/master-duel.tmp.json","data/master-duel.json");
console.log("Master Duel import",JSON.stringify({effective:snapshot.effective,sourceRows:snapshot.sourceRows,mapped:Object.keys(snapshot.restrictions).length,counts:Object.fromEntries(["Forbidden","Limited","Semi-Limited"].map(s=>[s,Object.values(snapshot.restrictions).filter(v=>v===s).length]))}));
