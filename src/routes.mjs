export const core = [
["deck-builder","Yu-Gi-Oh! Deck Builder","builder","TCG"],
["pack-simulator","Yu-Gi-Oh! Pack Simulator","pack"],
["deck-tester","Yu-Gi-Oh! Deck Tester & Opening Hand Simulator","tester"],
["genesys-deck-builder","Yu-Gi-Oh! Genesys Deck Builder","builder","Genesys"],
["genesys-points-list","Yu-Gi-Oh! Genesys Points List","points"],
["banlist","Yu-Gi-Oh! TCG Banlist","ban","TCG"],
["master-duel-deck-builder","Master Duel Deck Builder","builder","Master Duel"],
["master-duel-banlist","Master Duel Banlist","ban","Master Duel"],
["goat-deck-builder","GOAT Format Deck Builder","builder","GOAT"],
["edison-format","Edison Format Deck Builder & Banlist","builder","Edison"],
["duel-links-deck-builder","Duel Links Deck Builder","builder","Duel Links"],
["ocg-banlist","Yu-Gi-Oh! OCG Banlist","ban","OCG"],
["card-maker","Yu-Gi-Oh! Fan Card Maker","maker"],
["banlist-maker","Yu-Gi-Oh! Banlist Maker","banmaker"],
["draft-simulator","Yu-Gi-Oh! Draft Simulator","draft"],
["card-database","Yu-Gi-Oh! Card Database","database"],
["formats","Yu-Gi-Oh! Formats","formats"],
["archetypes","Yu-Gi-Oh! Archetypes","archetypes"],
["decks","Yu-Gi-Oh! Deck Lists & Templates","decks"],
["card-sets","Yu-Gi-Oh! Card Sets","sets"]
];
const themes = "ancient-gear artmage blue-eyes branded buster-blader chaos crystal-beast cyber-dragon d-d-d dark-magician darklord doomz dracotail dragonmaid enneacraft exodia exosister gagaga gladiator-beast hecahands hero infernity kewl-tune lightsworn lunalight magnet-warrior mitsurugi predaplant purrely radiant-typhoon raidraptor shining-sarcophagus six-samurai sky-striker toon traptrix witchcrafter yubel yummy zombie".split(" ");
const sets = "alliance-insight battles-of-legend-glorious-gallery beyond-the-brave blazing-dominion burst-protocol chaos-origins doom-of-dimensions duelists-advance justice-hunters legendary-arc-v-decks legendary-modern-decks-2026 maze-of-muertos phantom-revenge retro-pack-2 the-chronicles-deck-spirit-charmers-all-foil-edition".split(" ");
export const slug = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const label = s => ({"d-d-d":"D/D/D","blue-eyes":"Blue-Eyes",hero:"HERO",doomz:"DoomZ"})[s] || s.split("-").map(x=>x[0].toUpperCase()+x.slice(1)).join(" ");
export const routes = [...core,...themes.map(s=>["decks/"+s,label(s)+" Deck Guide & Editable Deck List","theme",s]),...sets.map(s=>["card-sets/"+s,label(s)+" Card List & Set Guide","set",s])].map(([path,title,kind,scope])=>({path:"/"+path+"/",title,kind,scope:scope||"",index:false}));
