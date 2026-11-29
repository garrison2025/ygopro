import {routes} from './routes.mjs';
// Dated public evidence references, not copied decklists or a complete tournament sample.
export const competitiveReferences=Object.freeze([
 {scope:"radiant-typhoon",format:"TCG",title:"Radiant Typhoon",date:"2026-11-07",event:"YCS Orlando",result:"Top 8",url:"https://ygoprodeck.com/deck/743582",local:true},
 {scope:"sky-striker",format:"TCG",title:"Radiant Typhoon Sky Striker",date:"2026-11-07",event:"YCS Orlando",result:"Top 16",url:"https://ygoprodeck.com/deck/radiant-typhoon-743594",local:true},
 {scope:"artmage",format:"TCG",title:"Artmage",date:"2026-11-07",event:"YCS Orlando",result:"Top 32",url:"https://ygoprodeck.com/tournament/ycs-orlando-5264/"},
 {scope:"doomz",format:"TCG",title:"Ars Magna DoomZ",date:"2026-11-07",event:"YCS Orlando",result:"Top 32",url:"https://ygoprodeck.com/deck/743625"},
 {scope:"doomz",format:"Genesys",title:"DoomZ",date:"2026-11-07",event:"Genesys YCS Orlando",result:"Top 32",url:"https://ygoprodeck.com/deck/743829"},
 {scope:"darklord",format:"Genesys",title:"Darklord",date:"2026-11-07",event:"Genesys YCS Orlando",result:"Top 16",url:"https://ygoprodeck.com/deck/743770",local:true},
 {scope:"blue-eyes",format:"TCG",title:"Primite Blue-Eyes",date:"2026-11-14",event:"Spanish Fork WCQ Regional",result:"Top 4",url:"https://ygoprodeck.com/deck/primite-blue-eyes-745513/"},
 {scope:"toon",format:"TCG",title:"Tri-Brigade Toon",date:"2026-11-15",event:"Duluth WCQ Regional",result:"Runner-up",url:"https://ygoprodeck.com/deck/745062"},
 {scope:"branded",format:"TCG",title:"Despia Branded",date:"2026-11-08",event:"Carcassonne WCQ Regional",result:"Published tournament list",url:"https://ygoprodeck.com/deck/despia-branded-744492"},
 {scope:"witchcrafter",format:"Genesys",title:"Endymion Witchcrafter",date:"2026-11-22",event:"Genesys UK Open London 2027",result:"Published tournament list",url:"https://ygoprodeck.com/deck/endymion-witchcrafter-746483"},
 {scope:"lightsworn",format:"Edison",title:"Lightsworn",date:null,event:"EWCQMIL24",result:"9th",url:"https://www.formatlibrary.com/decks/36617"}
]);
export const competitionArchives=Object.freeze([
 {format:"TCG",title:"Official YCS Orlando Advanced lists (Nov 8, 2026)",url:"https://yugiohblog.konami.com/2026/ycs/ycs-orlando-advanced-main-event-top-32-deck-lists/"},
 {format:"Genesys",title:"Official YCS Orlando Genesys lists (Nov 8, 2026)",url:"https://yugiohblog.konami.com/2026/ycs/ycs-orlando-genesys-main-event-top-32-deck-lists/"},
 {format:"Genesys",title:"Official October / November 2026 recap",url:"https://yugiohblog.konami.com/2026/genesys/october-november-2026-genesys-recap/"},
 {format:"Master Duel",title:"EXW Arena #152 community tournament report (Nov 28, 2026)",url:"https://www.masterduelmeta.com/articles/tournaments/exw-arena/152/report"},
 {format:"TCG",title:"YGOPRODeck tournament archive",url:"https://ygoprodeck.com/tournaments/"},
 {format:"Genesys",title:"Genesys YCS Orlando",url:"https://ygoprodeck.com/tournament/genesys-ycs-orlando-5287"},
 {format:"OCG",title:"YGOPRODeck tournament archive (select OCG)",url:"https://ygoprodeck.com/tournaments/"},
 {format:"Master Duel",title:"Master Duel Meta community tournament statistics",url:"https://www.masterduelmeta.com/tier-list"},
 {format:"Duel Links",title:"Duel Links Meta community tournament statistics",url:"https://www.duellinksmeta.com/tier-list"},
 {format:"GOAT",title:"Goat Format tournament decklists",url:"https://beta.goatformat.com/decks"},
 {format:"Edison",title:"Format Library events",url:"https://www.formatlibrary.com/events/"},
 {format:"Edison",title:"Edison World Championship 2025",url:"https://www.formatlibrary.com/events/EWC2025"}
]);
export function referenceRows(scope="",format=""){return competitiveReferences.filter(x=>(!scope||x.scope===scope)&&(!format||x.format===format)).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||a.title.localeCompare(b.title));}
const e=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export function competitionMarkup(scope="",format=""){
 if(scope&&!routes.some(r=>r.kind==="theme"&&r.scope===scope))return "";
 const rows=referenceRows(scope,format),archives=competitionArchives.filter(x=>!format||x.format===format);
 
 return '<details class="task-guide"><summary>Competitive references and tournament archives</summary><p>Selected published results, not a complete sample, tier list or win-rate estimate. Formats are independent. External references link to the original list or event; they are not automatically importable. Local official event lists, when available, are separate from these references.</p>'+rows.map(x=>'<div class="deckrow"><span><a href="'+e(x.url)+'" target="_blank" rel="noopener noreferrer">'+e(x.title)+'</a><small> · '+e(x.format+" · "+x.event+(x.date?" · "+x.date:" · date not confirmed"))+'</small></span><strong>'+e(x.result)+'</strong></div>').join("")+'<h3>Format-specific archives</h3><ul>'+archives.map(x=>'<li><a href="'+e(x.url)+'" target="_blank" rel="noopener noreferrer">'+e(x.format+" · "+x.title)+'</a></li>').join("")+'</ul></details>';
}
