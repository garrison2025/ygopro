import {deflateSync} from "node:zlib";
import {writeFile} from "node:fs/promises";
export const favicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#142638"/><rect x="22" y="12" width="29" height="42" rx="5" fill="#1b4a47" stroke="#73e2c2" stroke-width="3"/><rect x="12" y="8" width="29" height="42" rx="5" fill="#203b4d" stroke="#e7b86d" stroke-width="3"/><path d="m26.5 16 8 10-8 10-8-10z" fill="#73e2c2"/><path d="M19 42h15" stroke="#e7b86d" stroke-width="3" stroke-linecap="round"/></svg>';
const font={A:["01110","10001","10001","11111","10001","10001","10001"],C:["01111","10000","10000","10000","10000","10000","01111"],D:["11110","10001","10001","10001","10001","10001","11110"],H:["10001","10001","10001","11111","10001","10001","10001"],K:["10001","10010","10100","11000","10100","10010","10001"],O:["01110","10001","10001","10001","10001","10001","01110"],P:["11110","10001","10001","11110","10000","10000","10000"],R:["11110","10001","10001","11110","10100","10010","10001"],S:["01111","10000","10000","01110","00001","00001","11110"],W:["10001","10001","10001","10101","10101","11011","10001"]};
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(type,body){const t=Buffer.from(type),size=Buffer.alloc(4),crc=Buffer.alloc(4);size.writeUInt32BE(body.length);crc.writeUInt32BE(crc32(Buffer.concat([t,body])));return Buffer.concat([size,t,body,crc]);}
export function socialCard(){const w=1200,h=630,rows=Buffer.alloc(h*(w*3+1)),rgb=(x,y,r,g,b)=>{if(x<0||y<0||x>=w||y>=h)return;const i=y*(w*3+1)+1+x*3;rows[i]=r;rows[i+1]=g;rows[i+2]=b;};for(let y=0;y<h;y++)for(let x=0;x<w;x++)rgb(x,y,13+Math.round(x/w*15),24+Math.round(x/w*34),39+Math.round(x/w*25));
 const rect=(x,y,ww,hh,c)=>{for(let j=y;j<y+hh;j++)for(let i=x;i<x+ww;i++)rgb(i,j,...c);};
 rect(60,60,1080,4,[115,226,194]);rect(60,566,1080,4,[115,226,194]);rect(785,165,190,282,[115,226,194]);rect(791,171,178,270,[27,74,71]);rect(740,133,190,282,[231,184,109]);rect(746,139,178,270,[32,59,77]);for(let y=190;y<314;y++)for(let x=771;x<899;x++)if(Math.abs(x-835)+Math.abs(y-252)<62)rgb(x,y,115,226,194);rect(775,359,120,9,[231,184,109]);
 const draw=(str,x,y,scale,c)=>{for(const letter of str){const bits=font[letter];if(bits)bits.forEach((line,j)=>[...line].forEach((v,i)=>{if(v==="1")rect(x+i*scale,y+j*scale,scale,scale,c);}));x+=6*scale;}};
 draw("CARD",72,185,15,[242,246,251]);draw("WORKSHOP",72,314,12,[115,226,194]);
 const header=Buffer.alloc(13);header.writeUInt32BE(w,0);header.writeUInt32BE(h,4);header[8]=8;header[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",header),chunk("IDAT",deflateSync(rows)),chunk("IEND",Buffer.alloc(0))]);
}
export const originalImagePaths=new Set(["/assets/favicon.svg","/assets/social-card.png"]);
export async function writeBrandAssets(out){await writeFile(out+"/assets/favicon.svg",favicon);await writeFile(out+"/assets/social-card.png",socialCard());}
