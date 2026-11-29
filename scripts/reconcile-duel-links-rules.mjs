import {readFile,mkdir,writeFile} from "node:fs/promises";
const source=JSON.parse(await readFile("research/duel-links-2026-10-08.json","utf8"));
const catalog=JSON.parse(await readFile("data/cards.json","utf8")),formats=JSON.parse(await readFile("data/formats.json","utf8"));
const pool=new Set(formats.formats["Duel Links"].ids),known=new Map(catalog.cards.map(c=>[c.id,c]));
const norm=s=>String(s).normalize("NFKC").replace(/’/g,"'").replace(/\s+/g," ").trim().toLowerCase();
const byName=new Map();for(const id of pool){const c=known.get(id);if(!c)continue;const key=norm(c.name),a=byName.get(key)||[];a.push(c);byName.set(key,a);}
const rows=[],unmatched=[],ambiguous=[],used=new Set(),counts={Forbidden:0,"Limited 1":0,"Limited 2":0,"Limited 3":0};
for(const {name,status} of source.rows){if(!Object.hasOwn(counts,status))throw Error("Unknown restriction group");const stripped=name.replace(/ \(Duel Links\)$/,"");const exact=byName.get(norm(name))||[],base=byName.get(norm(stripped))||[];const matches=exact.length?exact:base;if(matches.length!==1){(matches.length?ambiguous:unmatched).push({name,status,candidates:matches.map(c=>({id:c.id,name:c.name})),outsidePool:catalog.cards.filter(c=>norm(c.name)===norm(stripped)).map(c=>({id:c.id,name:c.name}))});continue;}const c=matches[0];if(used.has(c.id))throw Error("Duplicate identity "+c.id);used.add(c.id);counts[status]++;rows.push({id:c.id,status,sourceName:name,catalogName:c.name});}
const result={format:"Duel Links",mode:"Speed Duel",effective:source.effective,source:source.source,announcement:source.announcement,sourceRows:source.rows.length,matched:rows.length,counts,unmatched,ambiguous,rows,officialVerified:false,ready:rows.length===source.rows.length};
await mkdir("reports",{recursive:true});await writeFile("reports/duel-links-rule-candidate.json",JSON.stringify(result,null,2));console.log("DUEL_LINKS_RESULT",JSON.stringify({...result,rows:undefined}));for(let i=0;i<rows.length;i+=50)console.log("DL_CHUNK",JSON.stringify(rows.slice(i,i+50)));// Full mapping remains a separate reported outcome. Require the exact reviewed partition.
const published=JSON.parse(await readFile("data/duel-links-rules.json","utf8"));
if(result.ambiguous.length||JSON.stringify(result.rows)!==JSON.stringify(published.rows)||JSON.stringify(result.unmatched)!==JSON.stringify(published.unmatched)||result.sourceRows!==published.sourceRows)throw Error("Reviewed restriction partition changed; re-review before publishing.");
console.log("Reviewed partition verified; full mapping ready:",result.ready);
