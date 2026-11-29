import {themeNote} from "./catalog.mjs";
// This guidance is independent of the asynchronous catalog; render it with the initial document.
export function workspaceNotice(kind,scope=""){
 if(kind==="theme")return "Practice workspace. "+themeNote(scope)+" Generated starter decks are not competitive recommendations or official tournament lists.";
 if(kind==="builder")return "Uses available API format pool and restrictions; missing format data blocks automatic selection. Not a certified tournament verdict.";
 if(kind==="points")return "API-derived Genesys snapshot, not an independently certified official list. Import your event points file; missing IDs are unknown, not zero.";
 if(kind==="pack"||kind==="draft")return "Uniform training simulation. Set rarity labels are actual catalog printing labels, not official pull rates. No purchases or prizes.";
 return "";
}
