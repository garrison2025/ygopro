import {rng,shuffled} from "./engine.mjs";
import {simulateGroups,slotGroups} from "./playtest.mjs";
export function sampleBatch({pool,groups,size,number,seed,without=false,mix=null,set=""}){
 if(!Number.isInteger(size)||size<1||size>20||!Number.isInteger(number)||number<1||number>100||!Number.isSafeInteger(seed)||!Array.isArray(pool))throw Error("Invalid pack inputs.");
 let result;
 if(without){if(size*number>pool.length)throw Error("Not enough physical pool copies for these rounds.");const rows=shuffled(pool,rng(seed));result=Array.from({length:number},(_,i)=>rows.slice(i*size,(i+1)*size));}
 else result=simulateGroups(groups,number,seed);
 if(mix){if(!Number.isInteger(mix.number)||mix.number<1||number+mix.number>100)throw Error("Choose at most 100 packs.");const second=simulateGroups(mix.slots?slotGroups(mix.pool,mix.slots):[{label:"Uniform",count:mix.size,rows:mix.pool}],mix.number,seed^0x9e3779b9);result=[...result.map(p=>p.map(x=>({...x,set}))),...second.map(p=>p.map(x=>({...x,set:mix.set})))];}
 return result;
}
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope)self.addEventListener("message",e=>{try{self.postMessage({ok:true,result:sampleBatch(e.data)});}catch(error){self.postMessage({ok:false,error:String(error.message||error)});}});
