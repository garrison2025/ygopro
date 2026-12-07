// Exact publisher-provided placement. Only production with an explicit operator decision.
export const socialBarURL="https://bauval.org/14/dd1b7886a68806ece2d018e897717915";
export const socialBarScript='<script data-cfasync="false" src="'+socialBarURL+'"></script>';
export const adsActive=policy=>policy?.mode==="production"&&policy.adsEnabled===true;
export const adMarkup=policy=>adsActive(policy)?socialBarScript:"";
export const cspDirectives=policy=>{
 const ad=adsActive(policy)?" https://bauval.org":"";
 return {"default-src":"'self'","img-src":"'self' data: blob:"+ad,"style-src":"'self'"+(ad?" 'unsafe-inline'":""),"script-src":"'self'"+ad,"connect-src":"'self'"+ad,...(ad?{"frame-src":"'self' https://bauval.org"}:{}),"object-src":"'none'","base-uri":"'none'","frame-ancestors":"'none'","form-action":"'none'"};
};
export const cspHeader=policy=>Object.entries(cspDirectives(policy)).map(([k,v])=>k+" "+v).join("; ");
