import {readFile} from "node:fs/promises";
import {routes} from "../src/routes.mjs";
import {releasePolicy} from "../src/release.mjs";
import {waitForPreview} from "./wait-preview.mjs";
const raw=JSON.parse(await readFile("release-policy.json","utf8"));
const paths=["/",...routes.map(r=>r.path),"/about/","/privacy/","/sources/","/terms/","/credits/","/contact/","/changelog/"];
if(raw.mode==="production")releasePolicy(raw,paths,"production");
const origin=raw.mode==="production"?raw.productionOrigin:"https://ygopro.pages.dev";
await waitForPreview(origin,process.argv[2],{policy:raw});
