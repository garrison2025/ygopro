const formatKeys={"TCG":"tcg","Genesys":"genesys","GOAT":"goat","Edison":"edison","Master Duel":"master-duel","Duel Links":"duel-links"};
export const formatPath=name=>formatKeys[name]?"/data/format-"+formatKeys[name]+".json":null;
export function dataPlan(kind,scope){
 const directory=["decks","archetypes","formats","sets"].includes(kind);
 const cards=!directory&&kind!=="maker";
 const art=["builder","theme","tester","database","set","pack","draft"].includes(kind);
 const format=kind==="builder"||kind==="tester"?(scope||"TCG"):kind==="theme"?"TCG":kind==="points"?"Genesys":kind==="ban"&&scope==="Master Duel"?"Master Duel":null;
 return {cards,cardPath:cards?(kind==="points"?"/data/point-cards.json":"/data/cards.json"):null,art,ruleArchive:kind==="points"?"/data/regional-genesys.json":kind==="ban"?"/data/regional-rules.json":null,format:formatPath(format)?format:null,starters:kind==="decks"||kind==="archetypes"||kind==="tester"&&format==="TCG",directoryIndex:kind==="archetypes"||kind==="sets"};
}
export function dataPaths(kind,scope){const p=dataPlan(kind,scope);return [...(p.cardPath?[p.cardPath]:[]),...(p.format?[formatPath(p.format)]:[]),...(p.starters?["/data/starters.json"]:[]),...(p.ruleArchive?[p.ruleArchive]:[]),...(p.directoryIndex?["/data/directory-index.json"]:[])];}
