import {readFile,readdir,stat,writeFile} from "node:fs/promises";
import {join,relative,sep} from "node:path";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";
export async function releaseManifest(root,commit){
 const entries=[];
 async function walk(dir){for(const name of (await readdir(dir)).sort()){const p=join(dir,name),s=await stat(p);if(s.isDirectory()){await walk(p);continue;}const key="/"+relative(root,p).split(sep).join("/");if(key==="/release-manifest.json")continue;const bytes=await readFile(p);entries.push({path:key,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),gzipBytes:/\.(html|json|css|mjs|txt)$/.test(key)?gzipSync(bytes).length:null});}}
 await walk(root);entries.sort((a,b)=>a.path.localeCompare(b.path));return {schema:1,commit,files:entries.length,rawBytes:entries.reduce((n,x)=>n+x.bytes,0),maxFileBytes:Math.max(0,...entries.map(x=>x.bytes)),entries};
}
export async function writeReleaseManifest(root,commit){const manifest=await releaseManifest(root,commit);await writeFile(join(root,"release-manifest.json"),JSON.stringify(manifest,null,2));return manifest;}
export async function verifyReleaseManifest(root){const expected=JSON.parse(await readFile(join(root,"release-manifest.json"),"utf8")),actual=await releaseManifest(root,expected.commit);if(JSON.stringify(expected)!==JSON.stringify(actual))throw Error("Release manifest mismatch; restore a complete deployment, not individual files.");return actual;}
