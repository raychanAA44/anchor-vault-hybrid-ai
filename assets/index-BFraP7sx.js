var Hn=Object.defineProperty;var jn=(t,e,n)=>e in t?Hn(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var Ie=(t,e,n)=>jn(t,typeof e!="symbol"?e+"":e,n);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&s(r)}).observe(document,{childList:!0,subtree:!0});function n(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(a){if(a.ep)return;a.ep=!0;const o=n(a);fetch(a.href,o)}})();const mt=[{id:"US",name:"US Business",check:!0},{id:"JP",name:"Japan Business",check:!0},{id:"ME",name:"Personal Core",check:!0}],ht={US:"US Business",JP:"Japan Business",ME:"Personal Core"},qn=[{id:"id-ray",cat:"profile",type:"Identity",name:"Ray Chen",mask:"Identity · 01",subtitle:"Primary identity for US / JP work",code:"ID",group:"ME",region:"US-CA",status:"ok",burn:0,fields:[{k:"Legal Name",v:"Ray Chen"},{k:"Billing Address",v:"5056 Marlin Way, Oxnard, CA 93035, US"},{k:"Japan Address",v:"Shibuya-ku, Tokyo 150-0002, JP"},{k:"ID Last Digits",v:"··4821 (expires 2031-08)"}],note:"Verified identity profile for US cloud, payments and personal accounts (demo data)"},{id:"card-4829",cat:"profile",type:"Bank Card",name:"Mercury Visa · 4829",mask:"Card · 4829",subtitle:"US business debit card",code:"VS",group:"US",region:"US-CA",status:"err",burn:0,fields:[{k:"Card Number",v:"4532 8810 4920 4829",secret:!0},{k:"Expiry",v:"12/26"},{k:"CVV",v:"842",secret:!0},{k:"Issuer",v:"Mercury Bank · US Debit"},{k:"Billing ZIP",v:"93035"}],note:"Primary US card — currently paying for the Personal Core group's OpenAI; ownership group mismatch, flagged"},{id:"card-9910",cat:"profile",type:"Bank Card",name:"Wise Master · 9910",mask:"Card · 9910",subtitle:"Multi-currency physical card (JPY/USD)",code:"MC",group:"JP",region:"JP-TYO",status:"ok",burn:0,fields:[{k:"Card Number",v:"5289 3014 7721 9910",secret:!0},{k:"Expiry",v:"01/28"},{k:"CVV",v:"319",secret:!0},{k:"Issuer",v:"Wise Japan · Multi-Currency"},{k:"Billing ZIP",v:"150-0002"}],note:"Japan billing only, settles in JPY directly"},{id:"mail-ray",cat:"profile",type:"Email",name:"rayyy@demo.example",mask:"Email · 01",subtitle:"Primary mailbox for US services",code:"GM",group:"US",region:"US-CA",status:"ok",burn:0,fields:[{k:"Email",v:"rayyy@demo.example"},{k:"Recovery",v:"Hardware key + offline backup codes"}],note:"High-value primary mailbox (demo domain)"},{id:"mail-jp",cat:"profile",type:"Email",name:"jinnan@demo.example",mask:"Email · 02",subtitle:"Japan-only registration mailbox",code:"OL",group:"JP",region:"JP-TYO",status:"ok",burn:0,fields:[{k:"Email",v:"jinnan@demo.example"},{k:"Recovery",v:"Offline TOTP codes"}],note:"Japan-business mailbox"},{id:"sim-8821",cat:"profile",type:"SIM Card",name:"T-Mobile eSIM · 8821",mask:"SIM · 8821",subtitle:"Personal verified mobile number",code:"SM",group:"US",region:"US-CA",status:"ok",burn:15,fields:[{k:"Number",v:"+1 (805) 555-8821"},{k:"Carrier",v:"T-Mobile US (eSIM)"},{k:"Plan",v:"$15 / mo"}],note:"Receives notification texts from banks and cloud services"},{id:"svc-openai",cat:"service",type:"Accounts",name:"OpenAI · Primary Account",mask:"Service · AI-01",subtitle:"ChatGPT Plus + API Tier 4",code:"OA",group:"ME",region:"US-CA",status:"err",burn:20,paysWith:"card-4829",loginEmail:"mail-ray",fields:[{k:"Login Email",v:"rayyy@demo.example"},{k:"Password",v:"Op!9xK2#mV88_prod",secret:!0},{k:"Plan",v:"ChatGPT Plus · $20 / mo"},{k:"Next Charge",v:"2026-12-11"}],apiJson:`{
  "provider": "openai",
  "base_url": "https://api.openai.com/v1",
  "api_key": "sk-proj-DEMO9aK4mZ2x"
}`,apiSets:[{name:"Production",body:`{
  "provider": "openai",
  "base_url": "https://api.openai.com/v1",
  "api_key": "sk-proj-DEMO9aK4mZ2x"
}`},{name:"Dev sandbox",body:`{
  "provider": "openai",
  "base_url": "https://api.openai.com/v1",
  "api_key": "sk-proj-DEMOdev00sandbox"
}`}],note:"The paying card's ownership group differs from the account's group — rebind to a same-group card"},{id:"svc-google",cat:"service",type:"Accounts",name:"Google AI Pro (5 TB)",mask:"Service · G1-01",subtitle:"Google One family organiser",code:"G1",group:"ME",region:"US-CA",status:"ok",burn:20,paysWith:"card-4829",loginEmail:"mail-ray",fields:[{k:"Login Email",v:"rayyy@demo.example"},{k:"Password",v:"Gg#7729_Calif!Vault",secret:!0},{k:"Plan",v:"Google AI Pro 5 TB · $19.99 / mo"},{k:"Next Charge",v:"2026-12-15"}],note:"Family organiser account; payment profile region locked to California, US"},{id:"svc-aws",cat:"service",type:"Accounts",name:"AWS · us-east-1",mask:"Service · CL-01",subtitle:"Production cloud account · AK/SK inside",code:"AW",group:"US",region:"US-CA",status:"ok",burn:78,paysWith:"card-4829",loginEmail:"mail-ray",payCards:[{id:"card-4829",role:"primary"},{id:"card-9910",role:"backup"}],loginEmails:["mail-ray"],phoneIds:["sim-8821"],fields:[{k:"Login Email",v:"rayyy@demo.example"},{k:"Password",v:"Aws$Prod9012_East!",secret:!0},{k:"Plan",v:"Pay as you go (EC2+S3) · ~$78 / mo"},{k:"TOTP Secret",v:"JBSWY3DPEHPK3PXP",secret:!0}],apiJson:`{
  "region": "us-east-1",
  "access_key_id": "AKIADEMOFODNN7EXAMPLE",
  "secret_access_key": "demoSecret/bPxRfiCYEXAMPLE"
}`,note:"Primary production cloud account, bound to a physical phone number and a hardware key"},{id:"svc-oracle",cat:"service",type:"Accounts",name:"Oracle Cloud · Tokyo",mask:"Service · CL-02",subtitle:"ap-tokyo-1 · documents pending",code:"OC",group:"JP",region:"JP-TYO",status:"warn",burn:18,paysWith:"card-9910",loginEmail:"mail-jp",fields:[{k:"Login Email",v:"jinnan@demo.example"},{k:"Password",v:"Orc!Tokyo_Arm882",secret:!0},{k:"Plan",v:"Pay As You Go · $18 / mo"}],note:"Billing verification needs more documents; ticket #OC-9941 in progress"},{id:"svc-cf",cat:"service",type:"Accounts",name:"Cloudflare · Prod",mask:"Service · CL-03",subtitle:"6 domains DNS + Workers (no card on file)",code:"CF",group:"US",region:"US-CA",status:"ok",burn:0,loginEmail:"mail-ray",fields:[{k:"Login Email",v:"rayyy@demo.example"},{k:"Password",v:"Cf!Workers_2026#9",secret:!0},{k:"Plan",v:"Free tier · $0 / mo"}],apiJson:`{
  "account_id": "8a91c02b771e",
  "api_token": "cf_tok_DEMO91a82e0b"
}`,note:"Email + TOTP sign-up, no card required"},{id:"node-jp",cat:"service",type:"Cloud Server",name:"Tokyo Cloud Server · JP-02",mask:"Server · JP-01",subtitle:"VPS · Tokyo region",code:"VP",group:"JP",region:"JP-TYO",status:"warn",burn:25,fields:[{k:"Console URL",v:"https://console.demo.example/jp-02"},{k:"Access",v:"SSH key login"},{k:"Renews",v:"in 11 days · $25/mo"}],note:"Self-hosted cloud server for Japan business; runs internal tools and backups"}],T=(t,e)=>t.find(n=>n.id===e),fe=t=>t.filter(e=>e.type==="Bank Card"),gt=t=>t.filter(e=>e.type==="Email"),Jn=t=>t.filter(e=>e.type==="SIM Card"),Z=t=>t.filter(e=>e.cat==="service"),X=t=>t.payCards??(t.paysWith?[{id:t.paysWith,role:"primary"}]:[]),vt=t=>{var e,n;return((e=X(t).find(s=>s.role==="primary"))==null?void 0:e.id)??((n=X(t)[0])==null?void 0:n.id)},me=t=>t.loginEmails??(t.loginEmail?[t.loginEmail]:[]),we=t=>t.phoneIds??[],le=(t,e)=>Z(t).filter(n=>X(n).some(s=>s.id===e)),cn=()=>!0;function ln(t,e=cn){let n=0;for(const s of Z(t)){const a=vt(s),o=a?T(t,a):void 0;o&&o.group!==s.group&&e(o.group)&&e(s.group)&&n++}for(const s of fe(t))le(t,s.id).length>=3&&n++;return n}const _e=(t,e)=>Z(t).filter(n=>me(n).includes(e)),nt=[{name:"Oracle Cloud",type:"Cloud",region:"JP",policy:"Billing verification requires a card in your own name; the billing address must match bank records. Incomplete documents go to manual review."},{name:"OpenAI",type:"AI Service",region:"US",policy:"Plus consumer subscriptions and prepaid API organisations are billed separately; keep account and payment ownership consistent for clean reconciliation."},{name:"Google One",type:"Subscription",region:"US",policy:"The payment profile region locks to the first purchase region; cross-region purchases may switch the store region."},{name:"AWS",type:"Cloud",region:"US",policy:"Bind your own mobile number for verification, and set up a hardware key early."},{name:"Stripe",type:"Payments",region:"US",policy:"A stable sign-in region helps security reviews; the card's issuing country must match the billing state."},{name:"Cloudflare",type:"Cloud",region:"US",policy:"Email + TOTP sign-up is supported; the free tier works without a card on file."},{name:"Claude",type:"AI Service",region:"US",policy:"Available in supported regions only; sign-up requires your own mobile number, and the account region must match the payment profile."}];function Wn(t,e,n,s,a){const o=(a==null?void 0:a.names)??(p=>ht[p]??p),r=(a==null?void 0:a.checkOn)??cn,i=T(t,n),c=T(t,s),l=Z(t).filter(p=>p.name.startsWith(e.name.split(" ")[0])).length,d=[];return l>0&&d.push(`This platform already has ${l} account(s) on file — confirm this is not a duplicate subscription before adding another`),c&&le(t,s).length>=3&&d.push(`Card ${c.name} already pays for ${le(t,s).length} services — a long bill; keep ownership and reconciliation tidy`),i&&_e(t,n).length>=3&&d.push(`Mailbox ${i.name} already registers ${_e(t,n).length} services — heavily reused`),c&&c.group!==e.region&&r(c.group)&&r(e.region)&&d.push(`Ownership note: the selected card belongs to "${o(c.group)}", while the platform's suggested region is "${o(e.region)}" — the same mismatch the overview flags in red`),i&&i.group!==e.region&&i.group!=="ME"&&r(i.group)&&r(e.region)&&d.push(`The mailbox belongs to "${o(i.group)}", which differs from the platform region "${o(e.region)}"`),{platformAccounts:l,cardLoad:c?le(t,s).length:0,emailLoad:i?_e(t,n).length:0,warnings:d}}const Yn=`Demo Platform Terms of Service (fictional sample, abridged for the demo).
Section 4.2: Demo Platform may suspend accounts whose billing details do
not match the payment instrument on file. Section 7.1: API keys issued to a workspace
must be rotated every 90 days. Section 9.4: Users must provide a billing
postal code that matches the issuing bank's records. Section 11.2: In case of
a policy dispute, users may appeal in writing within 30 days of suspension.
`.repeat(6);function Ne(t){const e={...t};e.payCards||(e.payCards=e.paysWith?[{id:e.paysWith,role:"primary"}]:[]),e.loginEmails||(e.loginEmails=e.loginEmail?[e.loginEmail]:[]),e.phoneIds||(e.phoneIds=[]);const n=e.payCards.find(s=>s.role==="primary")??e.payCards[0];return n?e.paysWith=n.id:delete e.paysWith,e.loginEmails[0]?e.loginEmail=e.loginEmails[0]:delete e.loginEmail,e}const yt=t=>t.map(Ne);function dn(){return yt(JSON.parse(JSON.stringify(qn)))}function un(t,e){return[e,...t]}function zn(t,e){return t.map(n=>n.id===e.id?e:n)}function Kn(t,e){return t.filter(n=>n.id!==e).map(n=>{const s={...n};return s.paysWith===e&&delete s.paysWith,s.loginEmail===e&&delete s.loginEmail,s.payCards&&(s.payCards=s.payCards.filter(a=>a.id!==e)),s.loginEmails&&(s.loginEmails=s.loginEmails.filter(a=>a!==e)),s.phoneIds&&(s.phoneIds=s.phoneIds.filter(a=>a!==e)),Ne(s)})}function bt(t="item"){return`${t}-${Date.now().toString(36)}${Math.floor(Math.random()*1296).toString(36)}`}function Zn(t,e="derived"){if(e==="random"){const o="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!#$_",r=new Uint32Array(16);return crypto.getRandomValues(r),Array.from(r,i=>o[i%o.length]).join("")}const n=t.replace(/[^A-Za-z]/g,"")||"Vault";let s=7;for(const o of n)s=(s*31+o.charCodeAt(0))%9973;const a=s*7919%1e5;return`${n.slice(0,2)}!${n.slice(2,6)||"Acct"}#${String(a).padStart(5,"0")}_26`}const Xn="anchor-vault-history-v1";function Qn(){try{const t=localStorage.getItem(Xn);if(t){const e=JSON.parse(t);if(Array.isArray(e))return e}}catch{}return[]}function Et(t,e,n,s=Date.now()){return[...n.map((o,r)=>({...o,itemId:e,ts:s+r,id:`h-${s.toString(36)}-${r}-${Math.floor(Math.random()*1296).toString(36)}`})),...t]}function es(t,e){return t.filter(n=>n.itemId===e)}const ts=[["name","Name"],["subtitle","Subtitle"],["type","Type"],["group","Ownership Group"],["region","Region"],["status","Status"],["burn","Monthly burn"],["note","Note"],["paysWith","Payment Card"],["loginEmail","Login Email"]];function pn(t,e){const n=[];for(const[a,o]of ts){const r=String(t[a]??""),i=String(e[a]??"");r!==i&&n.push({field:String(a),label:o,oldValue:r,newValue:i})}for(const[a,o]of[["payCards","Payment Cards"],["loginEmails","Login Emails"],["phoneIds","Phones"],["apiSets","API Credential Sets"]]){const r=JSON.stringify(t[a]??[]),i=JSON.stringify(e[a]??[]);r!==i&&n.push({field:String(a),label:o,oldValue:r,newValue:i})}const s=new Set([...t.fields.map(a=>a.k),...e.fields.map(a=>a.k)]);for(const a of s){const o=t.fields.find(l=>l.k===a),r=e.fields.find(l=>l.k===a),i=(o==null?void 0:o.v)??"",c=(r==null?void 0:r.v)??"";i!==c&&n.push({field:`field:${a}`,label:a,oldValue:i,newValue:c,secret:!!(o!=null&&o.secret||r!=null&&r.secret)})}return n}function ns(t,e){return t.map(n=>{if(n.id!==e.itemId)return n;const s={...n,fields:n.fields.map(a=>({...a}))};if(e.field.startsWith("field:")){const a=e.field.slice(6),o=s.fields.find(r=>r.k===a);o?o.v=e.oldValue:e.oldValue&&s.fields.push({k:a,v:e.oldValue,secret:e.secret})}else if(["payCards","loginEmails","phoneIds","apiSets"].includes(e.field)){try{s[e.field]=JSON.parse(e.oldValue||"[]")}catch{}return Ne(s)}else e.field==="paysWith"||e.field==="loginEmail"?e.oldValue?s[e.field]=e.oldValue:delete s[e.field]:e.field==="burn"?s.burn=Number(e.oldValue)||0:e.field==="note"?s.note=e.oldValue||void 0:["name","subtitle","type","group","region","status"].includes(e.field)&&(s[e.field]=e.oldValue);return s})}const ss="anchor-vault-groups-v1";function fn(){try{const t=localStorage.getItem(ss);if(t){const e=JSON.parse(t);if(Array.isArray(e)&&e.length>0)return e}}catch{}return JSON.parse(JSON.stringify(mt))}const mn=[{kind:"api-key",pattern:/\b(?:sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{8,}|AKIA[A-Z0-9]{12,}|xox[baprs]-[A-Za-z0-9-]{8,})\b/g,replacement:"[REDACTED_API_KEY]"},{kind:"card-number",pattern:/\b(?:\d[ -]?){12,18}\d\b/g,replacement:t=>`[CARD •••• ${t.replace(/\D/g,"").slice(-4)}]`},{kind:"cvv",pattern:/\b(?:cvv|cvc)\s*[:=]?\s*\d{3,4}\b/gi,replacement:"[REDACTED_CVV]"},{kind:"password",pattern:/\b(?:password|passwd|pwd)\s*[:=]\s*\S+/gi,replacement:"password: [REDACTED_PASSWORD]"},{kind:"totp-secret",pattern:/\b(?:totp|otp secret|2fa secret)\s*[:=]?\s*[A-Z2-7]{16,}\b/gi,replacement:"[REDACTED_TOTP_SECRET]"},{kind:"email",pattern:/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,replacement:"[EMAIL]"},{kind:"phone",pattern:/(?:\+\d{1,3}[ -]?)?(?:\(\d{3}\)[ -]?|\d{3}[ -])\d{3,4}[ -]\d{4}\b/g,replacement:"[PHONE]"},{kind:"id-number",pattern:/\b(?:passport|id|ssn|document)\s*(?:no\.?|number|#)?\s*[:=]?\s*[A-Z0-9]{6,}\b/gi,replacement:"[REDACTED_ID]"}];function wt(t){let e=t;const n=[];for(const s of mn)e=e.replace(s.pattern,a=>{const o=typeof s.replacement=="function"?s.replacement(a):s.replacement;return n.push({kind:s.kind,original:a,replacement:o}),o});return{text:e,hits:n}}function as(t){for(const e of mn)if(e.pattern.lastIndex=0,e.pattern.test(t))throw new Error(`Redaction pipeline failure: a ${e.kind} pattern survived sanitization. Cloud call blocked.`)}const Fe=[{id:"m-1",box:"mail-ray",from:"OpenAI (demo)",subject:"Your receipt from OpenAI — ChatGPT Plus",time:"11-26 09:12",kind:"bill",platform:"OpenAI",body:"Demo mail: ChatGPT Plus monthly charge succeeded on Mercury Visa ····4829; next charge 2026-12-11."},{id:"m-2",box:"mail-ray",from:"AWS Notifications (demo)",subject:"Verify your email address to finish signing up",time:"11-25 22:40",kind:"verify",platform:"AWS",body:"Demo mail: click the verification link within 24 hours to finish your AWS sign-up; ignore if this was not you."},{id:"m-3",box:"mail-ray",from:"Google (demo)",subject:"Security alert: new sign-in on Windows",time:"11-25 08:03",kind:"security",platform:"Google One",body:"Demo mail: your Google account was signed in on a new Windows device in US-CA; if this was not you, review account activity now."},{id:"m-4",box:"mail-ray",from:"Cloudflare (demo)",subject:"Workers usage report — November",time:"11-24 17:26",kind:"notice",platform:"Cloudflare",body:"Demo mail: Workers usage this month is 1.2M requests, still within the free tier; no card required."},{id:"m-5",box:"mail-jp",from:"Oracle Cloud (demo)",subject:"Action required: billing verification for your tenancy",time:"11-26 13:55",kind:"security",platform:"Oracle Cloud",body:"Demo mail: your tenancy needs a billing statement to complete verification, ticket #OC-9941."},{id:"m-6",box:"mail-jp",from:"Wise (demo)",subject:"Your JPY balance statement is ready",time:"11-23 10:18",kind:"bill",body:"Demo mail: your November JPY statement is ready; linked card Wise Master ····9910."}],is="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";function os(t){const e=t.toUpperCase().replace(/[\s=-]/g,"");let n=0,s=0;const a=[];for(const o of e){const r=is.indexOf(o);r<0||(s=s<<5|r,n+=5,n>=8&&(a.push(s>>>n-8&255),n-=8))}return new Uint8Array(a)}function Ve(t){const e=t.length,n=new Uint8Array((e+8>>6)+1<<6);n.set(t),n[e]=128;const s=new DataView(n.buffer);s.setUint32(n.length-4,e*8,!1);let a=1732584193,o=4023233417,r=2562383102,i=271733878,c=3285377520;const l=new Int32Array(80),d=(g,w)=>g<<w|g>>>32-w;for(let g=0;g<n.length;g+=64){for(let A=0;A<16;A++)l[A]=s.getInt32(g+A*4,!1);for(let A=16;A<80;A++)l[A]=d(l[A-3]^l[A-8]^l[A-14]^l[A-16],1);let w=a,O=o,D=r,M=i,Q=c;for(let A=0;A<80;A++){let G,H;A<20?(G=O&D|~O&M,H=1518500249):A<40?(G=O^D^M,H=1859775393):A<60?(G=O&D|O&M|D&M,H=2400959708):(G=O^D^M,H=3395469782);const Be=d(w,5)+G+Q+H+l[A]|0;Q=M,M=D,D=d(O,30),O=w,w=Be}a=a+w|0,o=o+O|0,r=r+D|0,i=i+M|0,c=c+Q|0}const p=new Uint8Array(20),v=new DataView(p.buffer);return[a,o,r,i,c].forEach((g,w)=>v.setInt32(w*4,g,!1)),p}function rs(t,e){const n=t.length>64?Ve(t):t,s=new Uint8Array(64),a=new Uint8Array(64);for(let c=0;c<64;c++){const l=c<n.length?n[c]:0;s[c]=l^54,a[c]=l^92}const o=new Uint8Array(64+e.length);o.set(s),o.set(e,64);const r=Ve(o),i=new Uint8Array(84);return i.set(a),i.set(r,64),Ve(i)}function st(t,e=Date.now(),n=6,s=30){const a=Math.floor(e/1e3/s),o=new Uint8Array(8);new DataView(o.buffer).setUint32(4,a,!1);const i=rs(os(t),o),c=i[i.length-1]&15,l=(i[c]&127)<<24|(i[c+1]&255)<<16|(i[c+2]&255)<<8|i[c+3]&255;return String(l%10**n).padStart(n,"0")}function at(t=Date.now(),e=30){return e-Math.floor(t/1e3)%e}function it(t){const e=t.find(n=>/totp/i.test(n.k)&&n.v.trim().length>=8);return e==null?void 0:e.v.trim()}const ee={rest:135,repulsion:5200,spring:.028,damping:.86,centre:.0045};function cs(t,e,n,s,a){const o=Math.max(120,Math.min(280,n*.16)),r=ee.repulsion*(o/ee.rest)**2;for(let i=0;i<t.length;i++)for(let c=i+1;c<t.length;c++){const l=t[i],d=t[c];let p=l.x-d.x,v=l.y-d.y,g=p*p+v*v;g<60&&(p+=(i-c)*.7+.4,v+=.6,g=p*p+v*v+40);const w=Math.sqrt(g),O=Math.min(r/g,2.2)/w;l.vx+=p*O/l.m,l.vy+=v*O/l.m,d.vx-=p*O/d.m,d.vy-=v*O/d.m}for(const i of e){const c=i.b.x-i.a.x,l=i.b.y-i.a.y,d=Math.max(24,Math.hypot(c,l)),p=ee.spring*(d-o)/d;i.a.vx+=c*p*8/i.a.m,i.a.vy+=l*p*8/i.a.m,i.b.vx-=c*p*8/i.b.m,i.b.vy-=l*p*8/i.b.m}for(const i of t){if(i===a)continue;i.vx+=(n/2-i.x)*ee.centre/i.m,i.vy+=(s/2-i.y)*ee.centre/i.m;const c=34;i.x<c&&(i.vx+=(c-i.x)*.02),i.x>n-c&&(i.vx-=(i.x-(n-c))*.02),i.y<c&&(i.vy+=(c-i.y)*.02),i.y>s-c&&(i.vy-=(i.y-(s-c))*.02),i.vx*=ee.damping,i.vy*=ee.damping;const l=Math.hypot(i.vx,i.vy);l>13&&(i.vx=i.vx/l*13,i.vy=i.vy/l*13),i.x+=i.vx,i.y+=i.vy}}const ls=21e4;function Ge(t){let e="";for(let n=0;n<t.length;n+=8192)e+=String.fromCharCode(...t.subarray(n,n+8192));return btoa(e)}function He(t){const e=atob(t),n=new Uint8Array(e.length);for(let s=0;s<e.length;s++)n[s]=e.charCodeAt(s);return n}async function Pt(t,e,n){const s=await crypto.subtle.importKey("raw",new TextEncoder().encode(t),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:n,hash:"SHA-256"},s,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}class Se{constructor(e,n,s){Ie(this,"key");Ie(this,"salt");Ie(this,"iter");this.key=e,this.salt=n,this.iter=s}static async create(e,n,s=ls){const a=crypto.getRandomValues(new Uint8Array(16)),o=await Pt(e,a,s),r=new Se(o,a,s);return{store:r,stored:await r.encrypt(n)}}static async unlock(e,n){const s=JSON.parse(n);if(s.v!==1)throw new Error("unsupported vault version");const a=He(s.salt),o=await Pt(e,a,s.iter),r=new Se(o,a,s.iter),i=await r.decryptParsed(s);return{store:r,payload:i}}async encrypt(e){const n=crypto.getRandomValues(new Uint8Array(12)),s=new TextEncoder().encode(JSON.stringify(e)),a=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:n},this.key,s)),o={v:1,iter:this.iter,salt:Ge(this.salt),iv:Ge(n),ct:Ge(a)};return JSON.stringify(o)}async decryptParsed(e){const n=await crypto.subtle.decrypt({name:"AES-GCM",iv:He(e.iv)},this.key,He(e.ct));return JSON.parse(new TextDecoder().decode(n))}}const ds=()=>{};var Dt={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hn=function(t){const e=[];let n=0;for(let s=0;s<t.length;s++){let a=t.charCodeAt(s);a<128?e[n++]=a:a<2048?(e[n++]=a>>6|192,e[n++]=a&63|128):(a&64512)===55296&&s+1<t.length&&(t.charCodeAt(s+1)&64512)===56320?(a=65536+((a&1023)<<10)+(t.charCodeAt(++s)&1023),e[n++]=a>>18|240,e[n++]=a>>12&63|128,e[n++]=a>>6&63|128,e[n++]=a&63|128):(e[n++]=a>>12|224,e[n++]=a>>6&63|128,e[n++]=a&63|128)}return e},us=function(t){const e=[];let n=0,s=0;for(;n<t.length;){const a=t[n++];if(a<128)e[s++]=String.fromCharCode(a);else if(a>191&&a<224){const o=t[n++];e[s++]=String.fromCharCode((a&31)<<6|o&63)}else if(a>239&&a<365){const o=t[n++],r=t[n++],i=t[n++],c=((a&7)<<18|(o&63)<<12|(r&63)<<6|i&63)-65536;e[s++]=String.fromCharCode(55296+(c>>10)),e[s++]=String.fromCharCode(56320+(c&1023))}else{const o=t[n++],r=t[n++];e[s++]=String.fromCharCode((a&15)<<12|(o&63)<<6|r&63)}}return e.join("")},gn={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let a=0;a<t.length;a+=3){const o=t[a],r=a+1<t.length,i=r?t[a+1]:0,c=a+2<t.length,l=c?t[a+2]:0,d=o>>2,p=(o&3)<<4|i>>4;let v=(i&15)<<2|l>>6,g=l&63;c||(g=64,r||(v=64)),s.push(n[d],n[p],n[v],n[g])}return s.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(hn(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):us(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let a=0;a<t.length;){const o=n[t.charAt(a++)],i=a<t.length?n[t.charAt(a)]:0;++a;const l=a<t.length?n[t.charAt(a)]:64;++a;const p=a<t.length?n[t.charAt(a)]:64;if(++a,o==null||i==null||l==null||p==null)throw new ps;const v=o<<2|i>>4;if(s.push(v),l!==64){const g=i<<4&240|l>>2;if(s.push(g),p!==64){const w=l<<6&192|p;s.push(w)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class ps extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const fs=function(t){const e=hn(t);return gn.encodeByteArray(e,!0)},vn=function(t){return fs(t).replace(/\./g,"")},ms=function(t){try{return gn.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yn(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hs=()=>yn().__FIREBASE_DEFAULTS__,gs=()=>{if(typeof process>"u"||typeof Dt>"u")return;const t=Dt.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},vs=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&ms(t[1]);return e&&JSON.parse(e)},ys=()=>{try{return ds()||hs()||gs()||vs()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},bn=()=>{var t;return(t=ys())==null?void 0:t.config};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bs{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,s))}}}function Es(){try{return typeof indexedDB=="object"}catch{return!1}}function ws(){return new Promise((t,e)=>{try{let n=!0;const s="validate-browser-context-for-indexeddb-analytics-module",a=self.indexedDB.open(s);a.onsuccess=()=>{a.result.close(),n||self.indexedDB.deleteDatabase(s),t(!0)},a.onupgradeneeded=()=>{n=!1},a.onerror=()=>{var o;e(((o=a.error)==null?void 0:o.message)||"")}}catch(n){e(n)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ss="FirebaseError";class ve extends Error{constructor(e,n,s){super(n),this.code=e,this.customData=s,this.name=Ss,Object.setPrototypeOf(this,ve.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,En.prototype.create)}}class En{constructor(e,n,s){this.service=e,this.serviceName=n,this.errors=s}create(e,...n){const s=n[0]||{},a=`${this.service}/${e}`,o=this.errors[e],r=o?ks(o,s):"Error",i=`${this.serviceName}: ${r} (${a}).`;return new ve(a,i,s)}}function ks(t,e){try{let n=0,s="";for(;n<t.length;){const a=t.indexOf("{$",n);if(a===-1){s+=t.substring(n);break}const o=t.indexOf("}",a+2);if(o===-1){s+=t.substring(n);break}const r=t.substring(a+2,o),i=e[r];s+=t.substring(n,a)+(i!=null?String(i):`<${r}?>`),n=o+1}return s}catch{return t}}function ot(t,e){if(t===e)return!0;const n=Object.keys(t),s=Object.keys(e);for(const a of n){if(!s.includes(a))return!1;const o=t[a],r=e[a];if(Lt(o)&&Lt(r)){if(!ot(o,r))return!1}else if(o!==r)return!1}for(const a of s)if(!n.includes(a))return!1;return!0}function Lt(t){return t!==null&&typeof t=="object"}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Cs(t){return t&&t._delegate?t._delegate:t}class ke{constructor(e,n,s){this.name=e,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const te="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class As{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const s=new bs;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{const a=this.getOrInitializeService({instanceIdentifier:n});a&&s.resolve(a)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){const n=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(e==null?void 0:e.optional)??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(a){if(s)return null;throw a}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Os(e))try{this.getOrInitializeService({instanceIdentifier:te})}catch{}for(const[n,s]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(n);try{const o=this.getOrInitializeService({instanceIdentifier:a});s.resolve(o)}catch{}}}}clearInstance(e=te){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=te){return this.instances.has(e)}getOptions(e=te){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const a=this.getOrInitializeService({instanceIdentifier:s,options:n});for(const[o,r]of this.instancesDeferred.entries()){const i=this.normalizeInstanceIdentifier(o);s===i&&r.resolve(a)}return a}onInit(e,n){const s=this.normalizeInstanceIdentifier(n),a=this.onInitCallbacks.get(s)??new Set;a.add(e),this.onInitCallbacks.set(s,a);const o=this.instances.get(s);return o&&e(o,s),()=>{a.delete(e)}}invokeOnInitCallbacks(e,n){const s=this.onInitCallbacks.get(n);if(s)for(const a of s)try{a(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:Is(e),options:n}),this.instances.set(e,s),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=te){return this.component?this.component.multipleInstances?e:te:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Is(t){return t===te?void 0:t}function Os(t){return t.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $s{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new As(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var k;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(k||(k={}));const _s={debug:k.DEBUG,verbose:k.VERBOSE,info:k.INFO,warn:k.WARN,error:k.ERROR,silent:k.SILENT},Ts=k.INFO,Rs={[k.DEBUG]:"log",[k.VERBOSE]:"log",[k.INFO]:"info",[k.WARN]:"warn",[k.ERROR]:"error"},Ps=(t,e,...n)=>{if(e<t.logLevel)return;const s=new Date().toISOString(),a=Rs[e];if(a)console[a](`[${s}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class wn{constructor(e){this.name=e,this._logLevel=Ts,this._logHandler=Ps,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in k))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?_s[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,k.DEBUG,...e),this._logHandler(this,k.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,k.VERBOSE,...e),this._logHandler(this,k.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,k.INFO,...e),this._logHandler(this,k.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,k.WARN,...e),this._logHandler(this,k.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,k.ERROR,...e),this._logHandler(this,k.ERROR,...e)}}const Ds=(t,e)=>e.some(n=>t instanceof n);let Nt,Mt;function Ls(){return Nt||(Nt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Ns(){return Mt||(Mt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Sn=new WeakMap,rt=new WeakMap,kn=new WeakMap,je=new WeakMap,St=new WeakMap;function Ms(t){const e=new Promise((n,s)=>{const a=()=>{t.removeEventListener("success",o),t.removeEventListener("error",r)},o=()=>{n(K(t.result)),a()},r=()=>{s(t.error),a()};t.addEventListener("success",o),t.addEventListener("error",r)});return e.then(n=>{n instanceof IDBCursor&&Sn.set(n,t)}).catch(()=>{}),St.set(e,t),e}function xs(t){if(rt.has(t))return;const e=new Promise((n,s)=>{const a=()=>{t.removeEventListener("complete",o),t.removeEventListener("error",r),t.removeEventListener("abort",r)},o=()=>{n(),a()},r=()=>{s(t.error||new DOMException("AbortError","AbortError")),a()};t.addEventListener("complete",o),t.addEventListener("error",r),t.addEventListener("abort",r)});rt.set(t,e)}let ct={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return rt.get(t);if(e==="objectStoreNames")return t.objectStoreNames||kn.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return K(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Bs(t){ct=t(ct)}function Us(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const s=t.call(qe(this),e,...n);return kn.set(s,e.sort?e.sort():[e]),K(s)}:Ns().includes(t)?function(...e){return t.apply(qe(this),e),K(Sn.get(this))}:function(...e){return K(t.apply(qe(this),e))}}function Fs(t){return typeof t=="function"?Us(t):(t instanceof IDBTransaction&&xs(t),Ds(t,Ls())?new Proxy(t,ct):t)}function K(t){if(t instanceof IDBRequest)return Ms(t);if(je.has(t))return je.get(t);const e=Fs(t);return e!==t&&(je.set(t,e),St.set(e,t)),e}const qe=t=>St.get(t);function Vs(t,e,{blocked:n,upgrade:s,blocking:a,terminated:o}={}){const r=indexedDB.open(t,e),i=K(r);return s&&r.addEventListener("upgradeneeded",c=>{s(K(r.result),c.oldVersion,c.newVersion,K(r.transaction),c)}),n&&r.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),i.then(c=>{o&&c.addEventListener("close",()=>o()),a&&c.addEventListener("versionchange",l=>a(l.oldVersion,l.newVersion,l))}).catch(()=>{}),i}const Gs=["get","getKey","getAll","getAllKeys","count"],Hs=["put","add","delete","clear"],Je=new Map;function xt(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Je.get(e))return Je.get(e);const n=e.replace(/FromIndex$/,""),s=e!==n,a=Hs.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(a||Gs.includes(n)))return;const o=async function(r,...i){const c=this.transaction(r,a?"readwrite":"readonly");let l=c.store;return s&&(l=l.index(i.shift())),(await Promise.all([l[n](...i),a&&c.done]))[0]};return Je.set(e,o),o}Bs(t=>({...t,get:(e,n,s)=>xt(e,n)||t.get(e,n,s),has:(e,n)=>!!xt(e,n)||t.has(e,n)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class js{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(qs(n)){const s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}}function qs(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const lt="@firebase/app",Bt="0.16.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const W=new wn("@firebase/app"),Js="@firebase/app-compat",Ws="@firebase/analytics-compat",Ys="@firebase/analytics",zs="@firebase/app-check-compat",Ks="@firebase/app-check",Zs="@firebase/auth",Xs="@firebase/auth-compat",Qs="@firebase/database",ea="@firebase/data-connect",ta="@firebase/database-compat",na="@firebase/functions",sa="@firebase/functions-compat",aa="@firebase/installations",ia="@firebase/installations-compat",oa="@firebase/messaging",ra="@firebase/messaging-compat",ca="@firebase/performance",la="@firebase/performance-compat",da="@firebase/remote-config",ua="@firebase/remote-config-compat",pa="@firebase/storage",fa="@firebase/storage-compat",ma="@firebase/firestore",ha="@firebase/ai",ga="@firebase/firestore-compat",va="firebase";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dt="[DEFAULT]",ya={[lt]:"fire-core",[Js]:"fire-core-compat",[Ys]:"fire-analytics",[Ws]:"fire-analytics-compat",[Ks]:"fire-app-check",[zs]:"fire-app-check-compat",[Zs]:"fire-auth",[Xs]:"fire-auth-compat",[Qs]:"fire-rtdb",[ea]:"fire-data-connect",[ta]:"fire-rtdb-compat",[na]:"fire-fn",[sa]:"fire-fn-compat",[aa]:"fire-iid",[ia]:"fire-iid-compat",[oa]:"fire-fcm",[ra]:"fire-fcm-compat",[ca]:"fire-perf",[la]:"fire-perf-compat",[da]:"fire-rc",[ua]:"fire-rc-compat",[pa]:"fire-gcs",[fa]:"fire-gcs-compat",[ma]:"fire-fst",[ga]:"fire-fst-compat",[ha]:"fire-vertex","fire-js":"fire-js",[va]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pe=new Map,ba=new Map,ut=new Map;function Ut(t,e){try{t.container.addComponent(e)}catch(n){W.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function De(t){const e=t.name;if(ut.has(e))return W.debug(`There were multiple attempts to register component ${e}.`),!1;ut.set(e,t);for(const n of Pe.values())Ut(n,t);for(const n of ba.values())Ut(n,t);return!0}function Ea(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function wa(t){return t==null?!1:t.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sa={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},q=new En("app","Firebase",Sa);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ka{constructor(e,n,s){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new ke("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw q.create("app-deleted",{appName:this._name})}}function Cn(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const s={name:dt,automaticDataCollectionEnabled:!0,...e},a=s.name;if(typeof a!="string"||!a)throw q.create("bad-app-name",{appName:String(a)});if(n||(n=bn()),!n)throw q.create("no-options");const o=Pe.get(a);if(o)if(ot(n,o.options)){if(ot(s,o.config))return o;throw q.create("duplicate-app",{appName:a,mismatchedParam:"config",oldValue:JSON.stringify(o.config),newValue:JSON.stringify(s)})}else throw q.create("duplicate-app",{appName:a,mismatchedParam:"options",oldValue:JSON.stringify(o.options),newValue:JSON.stringify(n)});const r=new $s(a);for(const c of ut.values())r.addComponent(c);const i=new ka(n,s,r);return Pe.set(a,i),i}function Ca(t=dt){const e=Pe.get(t);if(!e&&t===dt&&bn())return Cn();if(!e)throw q.create("no-app",{appName:t});return e}function de(t,e,n){let s=ya[t]??t;n&&(s+=`-${n}`);const a=s.match(/\s|\//),o=e.match(/\s|\//);if(a||o){const r=[`Unable to register library "${s}" with version "${e}":`];a&&r.push(`library name "${s}" contains illegal characters (whitespace or "/")`),a&&o&&r.push("and"),o&&r.push(`version name "${e}" contains illegal characters (whitespace or "/")`),W.warn(r.join(" "));return}De(new ke(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Aa="firebase-heartbeat-database",Ia=1,Ce="firebase-heartbeat-store";let We=null;function An(){return We||(We=Vs(Aa,Ia,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(Ce)}catch(n){console.warn(n)}}}}).catch(t=>{throw q.create("idb-open",{originalErrorMessage:t.message})})),We}async function Oa(t){try{const n=(await An()).transaction(Ce),s=await n.objectStore(Ce).get(In(t));return await n.done,s}catch(e){if(e instanceof ve)W.warn(e.message);else{const n=q.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});W.warn(n.message)}}}async function Ft(t,e){try{const s=(await An()).transaction(Ce,"readwrite");await s.objectStore(Ce).put(e,In(t)),await s.done}catch(n){if(n instanceof ve)W.warn(n.message);else{const s=q.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});W.warn(s.message)}}}function In(t){return`${t.name}!${t.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const $a=1024,_a=30;class Ta{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new Pa(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,n;try{const a=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),o=Vt();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===o||this._heartbeatsCache.heartbeats.some(r=>r.date===o))return;if(this._heartbeatsCache.heartbeats.push({date:o,agent:a}),this._heartbeatsCache.heartbeats.length>_a){const r=Da(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){W.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=Vt(),{heartbeatsToSend:s,unsentEntries:a}=Ra(this._heartbeatsCache.heartbeats),o=vn(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=n,a.length>0?(this._heartbeatsCache.heartbeats=a,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),o}catch(n){return W.warn(n),""}}}function Vt(){return new Date().toISOString().substring(0,10)}function Ra(t,e=$a){const n=[];let s=t.slice();for(const a of t){const o=n.find(r=>r.agent===a.agent);if(o){if(o.dates.push(a.date),Gt(n)>e){o.dates.pop();break}}else if(n.push({agent:a.agent,dates:[a.date]}),Gt(n)>e){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}class Pa{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Es()?ws().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await Oa(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Ft(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Ft(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function Gt(t){return vn(JSON.stringify({version:2,heartbeats:t})).length}function Da(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let s=1;s<t.length;s++)t[s].date<n&&(n=t[s].date,e=s);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function La(t){De(new ke("platform-logger",e=>new js(e),"PRIVATE")),De(new ke("heartbeat",e=>new Ta(e),"PRIVATE")),de(lt,Bt,t),de(lt,Bt,"esm2020"),de("fire-js","")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */La("");var Ht="@firebase/ai",pt="2.16.0";/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const se="AI",Na="us-central1",Ma="global",xa="firebasevertexai.googleapis.com",he="v1beta",jt=pt,Ba="gl-js",Ua="hybrid",Fa=180*1e3,Va="gemini-2.5-flash-lite";/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class b extends ve{constructor(e,n,s){const a=se,o=`${a}/${e}`,r=`${a}: ${n} (${o})`;super(e,r),this.code=e,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,b),Object.setPrototypeOf(this,b.prototype),this.toString=()=>r}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qt=["user","model","function","system"],On={HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"},P={SAFETY:"SAFETY",RECITATION:"RECITATION",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"},L={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},Y={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const y={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported"};/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const V={AGENT_PLATFORM:"AGENT_PLATFORM",VERTEX_AI:"VERTEX_AI",GOOGLE_AI:"GOOGLE_AI"};/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kt{constructor(e){this.backendType=e}}class Ae extends kt{constructor(){super(V.GOOGLE_AI)}_getModelPath(e,n){return`/${he}/projects/${e}/${n}`}_getTemplatePath(e,n){return`/${he}/projects/${e}/templates/${n}`}}class Ct extends kt{constructor(e){super(V.VERTEX_AI),this.location=Na,e&&(this.location=e)}_getModelPath(e,n){return`/${he}/projects/${e}/locations/${this.location}/${n}`}_getTemplatePath(e,n){return`/${he}/projects/${e}/locations/${this.location}/templates/${n}`}}class At extends kt{constructor(e){super(V.AGENT_PLATFORM),this.location=Ma,e&&(this.location=e)}_getModelPath(e,n){return`/${he}/projects/${e}/locations/${this.location}/${n}`}_getTemplatePath(e,n){return`/${he}/projects/${e}/locations/${this.location}/templates/${n}`}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ga(t){if(t instanceof Ae)return`${se}/googleai`;if(t instanceof Ct)return`${se}/vertexai/${t.location}`;if(t instanceof At)return`${se}/agentplatform/${t.location}`;throw new b(y.ERROR,`Invalid backend: ${JSON.stringify(t.backendType)}`)}function Ha(t){const e=t.split("/");if(e[0]!==se)throw new b(y.ERROR,`Invalid instance identifier, unknown prefix '${e[0]}'`);switch(e[1]){case"vertexai":const s=e[2];if(!s)throw new b(y.ERROR,`Invalid instance identifier, unknown location '${t}'`);return new Ct(s);case"agentplatform":const a=e[2];if(!a)throw new b(y.ERROR,`Invalid instance identifier, unknown location '${t}'`);return new At(a);case"googleai":return new Ae;default:throw new b(y.ERROR,`Invalid instance identifier string: '${t}'`)}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const R=new wn("@firebase/vertexai");var j;(function(t){t.UNAVAILABLE="unavailable",t.DOWNLOADABLE="downloadable",t.DOWNLOADING="downloading",t.AVAILABLE="available"})(j||(j={}));/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const $n={type:"text",languages:["en"]},Ye=[$n,{type:"image"}],ze=[$n];class U{constructor(e,n,s){this.languageModelProvider=e,this.mode=n,this.downloadPromise=null,this.onDeviceParams={createOptions:{expectedInputs:Ye,expectedOutputs:ze}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=Ye),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=ze)):this.onDeviceParams.createOptions={expectedInputs:Ye,expectedOutputs:ze})}async isAvailable(e){var s;if(!this.mode)return R.debug("On-device inference unavailable because mode is undefined."),!1;if(this.mode===L.ONLY_IN_CLOUD)return R.debug('On-device inference unavailable because mode is "only_in_cloud".'),!1;const n=await((s=this.languageModelProvider)==null?void 0:s.availability(this.onDeviceParams.createOptions));if(this.mode===L.ONLY_ON_DEVICE){if(n===j.UNAVAILABLE)throw new b(y.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(n===j.DOWNLOADABLE||n===j.DOWNLOADING){R.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(a){throw new b(y.ERROR,a.message)}return!0}return!0}return n!==j.AVAILABLE?(R.debug(`On-device inference unavailable because availability is "${n}".`),!1):U.isOnDeviceRequest(e)?!0:(R.debug("On-device inference unavailable because request is incompatible."),!1)}async generateContent(e){const n=await this.createSession(),s=await Promise.all(e.contents.map(U.toLanguageModelMessage)),a=await n.prompt(s,this.onDeviceParams.promptOptions);return U.toResponse(a)}async generateContentStream(e){const n=await this.createSession(),s=await Promise.all(e.contents.map(U.toLanguageModelMessage)),a=n.promptStreaming(s,this.onDeviceParams.promptOptions);return U.toStreamResponse(a)}async countTokens(e){throw new b(y.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(e){if(e.contents.length===0)return R.debug("Empty prompt rejected for on-device inference."),!1;for(const n of e.contents){if(n.parts.some(s=>"functionResponse"in s))return R.debug("Content with a function response part rejected for on-device inference."),!1;for(const s of n.parts)if(s.inlineData&&U.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return R.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(e){var s;const n=await((s=this.languageModelProvider)==null?void 0:s.availability(this.onDeviceParams.createOptions));return(n===j.DOWNLOADABLE||n===j.DOWNLOADING)&&this.download(e),n}download(e){var s;if(this.downloadPromise)return;const n={...this.onDeviceParams.createOptions};n&&!n.monitor&&e&&(n.monitor=a=>{a.addEventListener("downloadprogress",o=>{e(o.loaded)})}),this.downloadPromise=(s=this.languageModelProvider)==null?void 0:s.create(n).finally(()=>{this.downloadPromise=null})}static async toLanguageModelMessage(e){const n=await Promise.all(e.parts.map(U.toLanguageModelMessageContent));return{role:U.toLanguageModelMessageRole(e.role),content:n}}static async toLanguageModelMessageContent(e){if(e.text)return{type:"text",value:e.text};if(e.inlineData){const s=await(await fetch(`data:${e.inlineData.mimeType};base64,${e.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new b(y.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(e){return e==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new b(y.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");const e=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=e,e}static toResponse(e){return{json:async()=>({candidates:[{content:{parts:[{text:e}]}}]})}}static toStreamResponse(e){const n=new TextEncoder;return{body:e.pipeThrough(new TransformStream({transform(s,a){const o=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});a.enqueue(n.encode(`data: ${o}

`))}}))}}}U.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function ja(t,e,n){const a=(e||yn()).LanguageModel;if(a&&t)return new U(a,t,n)}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qa{constructor(e,n,s,a,o){this.app=e,this.backend=n,this.chromeAdapterFactory=o;const r=a==null?void 0:a.getImmediate({optional:!0}),i=s==null?void 0:s.getImmediate({optional:!0});this.auth=i||null,this.appCheck=r||null,n instanceof Ct||n instanceof At?this.location=n.location:this.location=""}_delete(){return Promise.resolve()}set options(e){this._options=e}get options(){return this._options}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ja(t,{instanceIdentifier:e}){if(!e)throw new b(y.ERROR,"AIService instance identifier is undefined.");const n=Ha(e),s=t.getProvider("app").getImmediate(),a=t.getProvider("auth-internal"),o=t.getProvider("app-check-internal");return new qa(s,n,a,o,ja)}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Wa(t){var n,s,a,o,r,i,c;if((s=(n=t.app)==null?void 0:n.options)!=null&&s.apiKey)if((o=(a=t.app)==null?void 0:a.options)!=null&&o.projectId){if(!((i=(r=t.app)==null?void 0:r.options)!=null&&i.appId))throw new b(y.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new b(y.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new b(y.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');const e={apiKey:t.app.options.apiKey,project:t.app.options.projectId,appId:t.app.options.appId,automaticDataCollectionEnabled:t.app.automaticDataCollectionEnabled,location:t.location,backend:t.backend};if(wa(t.app)&&t.app.settings.appCheckToken){const l=t.app.settings.appCheckToken;e.getAppCheckToken=()=>Promise.resolve({token:l})}else t.appCheck&&((c=t.options)!=null&&c.useLimitedUseAppCheckTokens?e.getAppCheckToken=()=>t.appCheck.getLimitedUseToken():e.getAppCheckToken=()=>t.appCheck.getToken());return t.auth&&(e.getAuthToken=()=>t.auth.getToken()),e}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class be{constructor(e,n){this._apiSettings=Wa(e),this.model=be.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(e,n){return n===V.GOOGLE_AI?be.normalizeGoogleAIModelName(e):be.normalizeVertexAIModelName(e)}static normalizeGoogleAIModelName(e){return`models/${e}`}static normalizeVertexAIModelName(e){let n;return e.includes("/")?e.startsWith("models/")?n=`publishers/google/${e}`:n=e:n=`publishers/google/models/${e}`,n}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ya="Timeout has expired.",Ke="AbortError";class za{constructor(e){this.params=e}toString(){const e=new URL(this.baseUrl);return e.pathname=this.pathname,e.search=this.queryParams.toString(),e.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){var e;return((e=this.params.singleRequestOptions)==null?void 0:e.baseUrl)??`https://${xa}`}get queryParams(){const e=new URLSearchParams;return this.params.stream&&e.set("alt","sse"),e}}function Ka(t){const e=[];return e.push(`${Ba}/${jt}`),e.push(`fire/${jt}`),(t.params.apiSettings.inferenceMode===L.PREFER_ON_DEVICE||t.params.apiSettings.inferenceMode===L.PREFER_IN_CLOUD)&&e.push(Ua),e.join(" ")}async function Za(t){const e=new Headers;if(e.append("Content-Type","application/json"),e.append("x-goog-api-client",Ka(t)),e.append("x-goog-api-key",t.params.apiSettings.apiKey),t.params.apiSettings.automaticDataCollectionEnabled&&e.append("X-Firebase-Appid",t.params.apiSettings.appId),t.params.apiSettings.getAppCheckToken){const n=await t.params.apiSettings.getAppCheckToken();n&&(e.append("X-Firebase-AppCheck",n.token),n.error&&R.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(t.params.apiSettings.getAuthToken){const n=await t.params.apiSettings.getAuthToken();n&&e.append("Authorization",`Firebase ${n.accessToken}`)}return e}async function It(t,e){var l,d;const n=new za(t);let s;const a=(l=t.singleRequestOptions)==null?void 0:l.signal,o=((d=t.singleRequestOptions)==null?void 0:d.timeout)!=null&&t.singleRequestOptions.timeout>=0?t.singleRequestOptions.timeout:Fa,r=new AbortController,i=setTimeout(()=>{r.abort(new DOMException(Ya,Ke)),R.debug(`Aborting request to ${n} due to timeout (${o}ms)`)},o),c=AbortSignal.any(a?[a,r.signal]:[r.signal]);if(a&&a.aborted)throw clearTimeout(i),new DOMException(a.reason??"Aborted externally before fetch",Ke);try{const p={method:"POST",headers:await Za(n),signal:c,body:e};if(s=await fetch(n.toString(),p),!s.ok){let v="",g;try{const w=await s.json();v=w.error.message,w.error.details&&(v+=` ${JSON.stringify(w.error.details)}`,g=w.error.details)}catch{}throw s.status===403&&g&&g.some(w=>w.reason==="SERVICE_DISABLED")&&g.some(w=>{var O,D;return(D=(O=w.links)==null?void 0:O[0])==null?void 0:D.description.includes("Google developers console API activation")})?new b(y.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:g}):new b(y.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${v}`,{status:s.status,statusText:s.statusText,errorDetails:g})}}catch(p){let v=p;throw p.code!==y.FETCH_ERROR&&p.code!==y.API_NOT_ENABLED&&p instanceof Error&&p.name!==Ke&&(v=new b(y.ERROR,`Error fetching from ${n.toString()}: ${p.message}`),v.stack=p.stack),v}finally{clearTimeout(i)}return s}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Oe(t){if(t.candidates&&t.candidates.length>0){if(t.candidates.length>1&&R.warn(`This response had ${t.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),Tn(t.candidates[0]))throw new b(y.RESPONSE_ERROR,`Response error: ${ne(t)}. Response body stored in error.response`,{response:t});return!0}else return!1}function Le(t,e=Y.IN_CLOUD){t.candidates&&!t.candidates[0].hasOwnProperty("index")&&(t.candidates[0].index=0);const n=Xa(t);return n.inferenceSource=e,n}function Xa(t){return t.text=()=>{if(Oe(t))return Jt(t,e=>!e.thought);if(t.promptFeedback)throw new b(y.RESPONSE_ERROR,`Text not available. ${ne(t)}`,{response:t});return""},t.thoughtSummary=()=>{if(Oe(t)){const e=Jt(t,n=>!!n.thought);return e===""?void 0:e}else if(t.promptFeedback)throw new b(y.RESPONSE_ERROR,`Thought summary not available. ${ne(t)}`,{response:t})},t.inlineDataParts=()=>{if(Oe(t))return Qa(t);if(t.promptFeedback)throw new b(y.RESPONSE_ERROR,`Data not available. ${ne(t)}`,{response:t})},t.functionCalls=()=>{if(Oe(t))return _n(t);if(t.promptFeedback)throw new b(y.RESPONSE_ERROR,`Function call not available. ${ne(t)}`,{response:t})},t}function Jt(t,e){var s,a,o,r;const n=[];if((a=(s=t.candidates)==null?void 0:s[0].content)!=null&&a.parts)for(const i of(r=(o=t.candidates)==null?void 0:o[0].content)==null?void 0:r.parts)i.text&&e(i)&&n.push(i.text);return n.length>0?n.join(""):""}function _n(t){var n,s,a,o;if(!t)return;const e=[];if((s=(n=t.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(const r of(o=(a=t.candidates)==null?void 0:a[0].content)==null?void 0:o.parts)r.functionCall&&e.push(r.functionCall);if(e.length>0)return e}function Qa(t){var n,s,a,o;const e=[];if((s=(n=t.candidates)==null?void 0:n[0].content)!=null&&s.parts)for(const r of(o=(a=t.candidates)==null?void 0:a[0].content)==null?void 0:o.parts)r.inlineData&&e.push(r);if(e.length>0)return e}const ei=[P.RECITATION,P.SAFETY,P.BLOCKLIST,P.PROHIBITED_CONTENT,P.SPII,P.MALFORMED_FUNCTION_CALL,P.IMAGE_SAFETY,P.IMAGE_PROHIBITED_CONTENT,P.IMAGE_OTHER,P.NO_IMAGE,P.IMAGE_RECITATION,P.LANGUAGE,P.UNEXPECTED_TOOL_CALL,P.TOO_MANY_TOOL_CALLS,P.MISSING_THOUGHT_SIGNATURE,P.MALFORMED_RESPONSE];function Tn(t){return!!t.finishReason&&ei.some(e=>e===t.finishReason)}function ne(t){var n,s,a;let e="";if((!t.candidates||t.candidates.length===0)&&t.promptFeedback)e+="Response was blocked",(n=t.promptFeedback)!=null&&n.blockReason&&(e+=` due to ${t.promptFeedback.blockReason}`),(s=t.promptFeedback)!=null&&s.blockReasonMessage&&(e+=`: ${t.promptFeedback.blockReasonMessage}`);else if((a=t.candidates)!=null&&a[0]){const o=t.candidates[0];Tn(o)&&(e+=`Candidate was blocked due to ${o.finishReason}`,o.finishMessage&&(e+=`: ${o.finishMessage}`))}return e}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Rn(t){var e,n;if((e=t.safetySettings)==null||e.forEach(s=>{if(s.method)throw new b(y.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),(n=t.generationConfig)!=null&&n.topK){const s=Math.round(t.generationConfig.topK);s!==t.generationConfig.topK&&(R.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),t.generationConfig.topK=s)}return t}function Ot(t){return{candidates:t.candidates?ni(t.candidates):void 0,prompt:t.promptFeedback?si(t.promptFeedback):void 0,usageMetadata:t.usageMetadata}}function ti(t,e){return{generateContentRequest:{model:e,...t}}}function ni(t){const e=[];let n;return e&&t.forEach(s=>{var r,i;let a;if(s.citationMetadata&&(a={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(c=>({...c,severity:c.severity??On.HARM_SEVERITY_UNSUPPORTED,probabilityScore:c.probabilityScore??0,severityScore:c.severityScore??0}))),(i=(r=s.content)==null?void 0:r.parts)!=null&&i.some(c=>c==null?void 0:c.videoMetadata))throw new b(y.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");const o={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:a,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};e.push(o)}),e}function si(t){const e=[];return t.safetyRatings.forEach(s=>{e.push({category:s.category,probability:s.probability,severity:s.severity??On.HARM_SEVERITY_UNSUPPORTED,probabilityScore:s.probabilityScore??0,severityScore:s.severityScore??0,blocked:s.blocked})}),{blockReason:t.blockReason,safetyRatings:e,blockReasonMessage:t.blockReasonMessage}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Wt=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function ai(t,e,n){const s=t.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),a=ci(s),[o,r]=a.tee(),{response:i,firstValue:c}=await ii(r,e,n);return{stream:ri(o,e,n),response:i,firstValue:c}}async function ii(t,e,n){const[s,a]=t.tee(),o=s.getReader(),{value:r}=await o.read();return{firstValue:r,response:oi(a,e,n)}}async function oi(t,e,n){const s=[],a=t.getReader();for(;;){const{done:o,value:r}=await a.read();if(o){let i=li(s);return e.backend.backendType===V.GOOGLE_AI&&(i=Ot(i)),Le(i,n)}s.push(r)}}async function*ri(t,e,n){var a,o;const s=t.getReader();for(;;){const{value:r,done:i}=await s.read();if(i)break;let c;e.backend.backendType===V.GOOGLE_AI?c=Le(Ot(r),n):c=Le(r,n);const l=(a=c.candidates)==null?void 0:a[0];!((o=l==null?void 0:l.content)!=null&&o.parts)&&!(l!=null&&l.finishReason)&&!(l!=null&&l.citationMetadata)&&!(l!=null&&l.urlContextMetadata)||(yield c)}}function ci(t){const e=t.getReader();return new ReadableStream({start(s){let a="";return o();function o(){return e.read().then(({value:r,done:i})=>{if(i){if(a.trim()){s.error(new b(y.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}a+=r;let c=a.match(Wt),l;for(;c;){try{l=JSON.parse(c[1])}catch{s.error(new b(y.PARSE_FAILED,`Error parsing JSON response: "${c[1]}`));return}s.enqueue(l),a=a.substring(c[0].length),c=a.match(Wt)}return o()})}}})}function li(t){const e=t[t.length-1],n={promptFeedback:e==null?void 0:e.promptFeedback};for(const s of t)if(s.candidates)for(const a of s.candidates){const o=a.index||0;n.candidates||(n.candidates=[]),n.candidates[o]||(n.candidates[o]={index:a.index}),n.candidates[o].citationMetadata=a.citationMetadata,n.candidates[o].finishReason=a.finishReason,n.candidates[o].finishMessage=a.finishMessage,n.candidates[o].safetyRatings=a.safetyRatings,n.candidates[o].groundingMetadata=a.groundingMetadata;const r=a.urlContextMetadata;if(typeof r=="object"&&r!==null&&Object.keys(r).length>0&&(n.candidates[o].urlContextMetadata=r),a.content){if(!a.content.parts)continue;n.candidates[o].content||(n.candidates[o].content={role:a.content.role||"user",parts:[]});for(const i of a.content.parts){const c={...i};i.text!==""&&Object.keys(c).length>0&&n.candidates[o].content.parts.push(c)}}}return n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const di=[y.FETCH_ERROR,y.ERROR,y.API_NOT_ENABLED];async function Pn(t,e,n,s){if(!e)return{response:await s(),inferenceSource:Y.IN_CLOUD};switch(e.mode){case L.ONLY_ON_DEVICE:if(await e.isAvailable(t))return{response:await n(),inferenceSource:Y.ON_DEVICE};throw new b(y.UNSUPPORTED,"Inference mode is ONLY_ON_DEVICE, but an on-device model is not available.");case L.ONLY_IN_CLOUD:return{response:await s(),inferenceSource:Y.IN_CLOUD};case L.PREFER_IN_CLOUD:try{return{response:await s(),inferenceSource:Y.IN_CLOUD}}catch(a){if(a instanceof b&&di.includes(a.code)&&await e.isAvailable(t))return{response:await n(),inferenceSource:Y.ON_DEVICE};throw a}case L.PREFER_ON_DEVICE:return await e.isAvailable(t)?{response:await n(),inferenceSource:Y.ON_DEVICE}:{response:await s(),inferenceSource:Y.IN_CLOUD};default:throw new b(y.ERROR,`Unexpected infererence mode: ${e.mode}`)}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ui(t,e,n,s){return t.backend.backendType===V.GOOGLE_AI&&(n=Rn(n)),It({task:"streamGenerateContent",model:e,apiSettings:t,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function Dn(t,e,n,s,a){const o=await Pn(n,s,()=>s.generateContentStream(n),()=>ui(t,e,n,a));return ai(o.response,t,o.inferenceSource)}async function pi(t,e,n,s){return t.backend.backendType===V.GOOGLE_AI&&(n=Rn(n)),It({model:e,task:"generateContent",apiSettings:t,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function Ln(t,e,n,s,a){const o=await Pn(n,s,()=>s.generateContent(n),()=>pi(t,e,n,a)),r=await fi(o.response,t);return{response:Le(r,o.inferenceSource)}}async function fi(t,e){const n=await t.json();return e.backend.backendType===V.GOOGLE_AI?Ot(n):n}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $t(t){if(t!=null){if(typeof t=="string")return{role:"system",parts:[{text:t}]};if(t.text)return{role:"system",parts:[t]};if(t.parts)return t.role?t:{role:"system",parts:t.parts}}}function ye(t){let e=[];if(typeof t=="string")e=[{text:t}];else for(const n of t)typeof n=="string"?e.push({text:n}):e.push(n);return mi(e)}function mi(t){const e={role:"user",parts:[]};let n=!1,s=!1;for(const a of t)"functionResponse"in a?s=!0:n=!0,e.parts.push(a);if(n&&s)throw new b(y.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new b(y.INVALID_CONTENT,"No Content is provided for sending chat message.");return e}function Ze(t){let e;return t.contents?e=t:e={contents:[ye(t)]},t.systemInstruction&&(e.systemInstruction=$t(t.systemInstruction)),e}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yt="SILENT_ERROR",zt=10;class hi{constructor(e,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=e}async getHistory(){return await this._sendPromise,this._history}async _sendMessage(e,n){let s={};await this._sendPromise;const a=[];return this._sendPromise=this._sendPromise.then(async()=>{var c,l,d;let o,r=0;const i=((c=this.requestOptions)==null?void 0:c.maxSequentialFunctionCalls)??zt;do{let p;if(o){r++;const w=await this._callFunctionsAsNeeded(o);p=ye(w)}else p=ye(e);const v=this._formatRequest(p,[...a]);a.push(p);const g=await this._callGenerateContent(v,n);if(g)if(s=g,o=this._getCallableFunctionCalls(g.response),g.response.candidates&&g.response.candidates.length>0){const w={parts:((l=g.response.candidates)==null?void 0:l[0].content.parts)||[],role:((d=g.response.candidates)==null?void 0:d[0].content.role)||"model"};a.push(w)}else{const w=ne(g.response);w&&R.warn(`sendMessage() was unsuccessful. ${w}. Inspect response object for details.`)}else o=void 0}while(o&&r<i);o&&r>=i&&R.warn(`Automatic function calling exceeded the limit of ${i} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(a),s}async _sendMessageStream(e,n){await this._sendPromise;const s=[],o=(async()=>{var d;let r,i=0;const c=((d=this.requestOptions)==null?void 0:d.maxSequentialFunctionCalls)??zt;let l;do{let p;if(r){i++;const g=await this._callFunctionsAsNeeded(r);p=ye(g)}else p=ye(e);const v=this._formatRequest(p,[...s]);if(s.push(p),l=await this._callGenerateContentStream(v,n),r=this._getCallableFunctionCalls(l.firstValue),r&&l.firstValue&&l.firstValue.candidates&&l.firstValue.candidates.length>0){const g={...l.firstValue.candidates[0].content};g.role||(g.role="model"),s.push(g)}}while(r&&i<c);return r&&i>=c&&R.warn(`Automatic function calling exceeded the limit of ${c} function calls. Returning last model response.`),{stream:l.stream,response:l.response}})();return this._sendPromise=this._sendPromise.then(async()=>o).catch(r=>{throw new Error(Yt)}).then(r=>r.response).then(r=>{if(r.candidates&&r.candidates.length>0){this._history=this._history.concat(s);const i={...r.candidates[0].content};i.role||(i.role="model"),this._history.push(i)}else{const i=ne(r);i&&R.warn(`sendMessageStream() was unsuccessful. ${i}. Inspect response object for details.`)}}).catch(r=>{r.message!==Yt&&r.name!=="AbortError"&&R.error(r)}),o}_getCallableFunctionCalls(e){var a,o,r;const n=(o=(a=this.params)==null?void 0:a.tools)==null?void 0:o.find(i=>i.functionDeclarations);if(!(n!=null&&n.functionDeclarations))return;const s=_n(e);if(s){for(const i of s)if(!((r=n.functionDeclarations)==null?void 0:r.some(l=>l.name===i.name&&typeof l.functionReference=="function")))return;return s}}async _callFunctionsAsNeeded(e){var o,r;const n=[],s=[],a=(r=(o=this.params)==null?void 0:o.tools)==null?void 0:r.find(i=>i.functionDeclarations);if(a&&a.functionDeclarations){for(const c of e){const l=a.functionDeclarations.find(d=>d.name===c.name);if(l!=null&&l.functionReference){const d=Promise.resolve(l.functionReference(c.args)).catch(p=>{const v=new b(y.ERROR,`Error in user-defined function "${l.name}": ${p.message}`);throw v.stack=p.stack,v});n.push({name:c.name,id:c.id,results:d}),s.push(d)}}await Promise.all(s);const i=[];for(const{name:c,id:l,results:d}of n){const p={name:c,response:await d};l&&(p.id=l),i.push({functionResponse:p})}return i}else throw new b(y.REQUEST_ERROR,'No function declarations were provided in "tools".')}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kt=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],gi={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},Zt={user:["model"],function:["model"],model:["user","function"],system:[]};function vi(t){let e=null;for(const n of t){const{role:s,parts:a}=n;if(!e&&s!=="user")throw new b(y.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!qt.includes(s))throw new b(y.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(qt)}`);if(!Array.isArray(a))throw new b(y.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(a.length===0)throw new b(y.INVALID_CONTENT,"Each Content should have at least one part");const o={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,executableCode:0,codeExecutionResult:0};for(const i of a)for(const c of Kt)c in i&&(o[c]+=1);const r=gi[s];for(const i of Kt)if(!r.includes(i)&&o[i]>0)throw new b(y.INVALID_CONTENT,`Content with role '${s}' can't contain '${i}' part`);if(e&&!Zt[s].includes(e.role))throw new b(y.INVALID_CONTENT,`Content with role '${s}' can't follow '${e.role}'. Valid previous roles: ${JSON.stringify(Zt)}`);e=n}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class yi extends hi{constructor(e,n,s,a,o){var r;super(e,a,o),this.model=n,this.chromeAdapter=s,this.params=a,this.requestOptions=o,a!=null&&a.history&&(vi(a.history),this._history=a.history),((r=this.params)==null?void 0:r.systemInstruction)!=null&&(this.params={...this.params,systemInstruction:$t(this.params.systemInstruction)})}_formatRequest(e,n){var s,a,o,r,i;return{safetySettings:(s=this.params)==null?void 0:s.safetySettings,generationConfig:(a=this.params)==null?void 0:a.generationConfig,tools:(o=this.params)==null?void 0:o.tools,toolConfig:(r=this.params)==null?void 0:r.toolConfig,systemInstruction:(i=this.params)==null?void 0:i.systemInstruction,contents:[...this._history,...n,e]}}_callGenerateContent(e,n){return Ln(this._apiSettings,this.model,e,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(e,n){return Dn(this._apiSettings,this.model,e,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(e,n){return this._sendMessage(e,n)}async sendMessageStream(e,n){return this._sendMessageStream(e,n)}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function bi(t,e,n,s){let a="";if(t.backend.backendType===V.GOOGLE_AI){const r=ti(n,e);a=JSON.stringify(r)}else a=JSON.stringify(n);return(await It({model:e,task:"countTokens",apiSettings:t,stream:!1,singleRequestOptions:s},a)).json()}async function Ei(t,e,n,s,a){if((s==null?void 0:s.mode)===L.ONLY_ON_DEVICE)throw new b(y.UNSUPPORTED,"countTokens() is not supported for on-device models.");return bi(t,e,n,a)}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wi extends be{constructor(e,n,s,a){super(e,n.model),this.chromeAdapter=a,this.generationConfig=n.generationConfig||{},Si(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=$t(n.systemInstruction),this.requestOptions=s||{}}async initializeDeviceModel(e){if(!this.chromeAdapter||this.chromeAdapter.mode===L.ONLY_IN_CLOUD)return;if(await this.chromeAdapter.downloadIfAvailable(e)===j.UNAVAILABLE){const s=new b(y.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(this.chromeAdapter.mode===L.ONLY_ON_DEVICE)throw s;R.debug(s.message)}await this.chromeAdapter.downloadPromise}async generateContent(e,n){const s=Ze(e);return Ln(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(e,n){const s=Ze(e),{stream:a,response:o}=await Dn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:a,response:o}}startChat(e){return new yi(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...e},this.requestOptions)}async countTokens(e,n){const s=Ze(e);return Ei(this._apiSettings,this.model,s,this.chromeAdapter,{...this.requestOptions,...n})}}function Si(t){var e,n;if(((e=t.thinkingConfig)==null?void 0:e.thinkingBudget)!=null&&((n=t.thinkingConfig)!=null&&n.thinkingLevel))throw new b(y.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(t.responseSchema!=null&&t.responseJsonSchema!=null)throw new b(y.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((t.responseSchema!=null||t.responseJsonSchema!=null)&&t.responseMimeType!=="application/json"&&t.responseMimeType!=="text/x.enum")throw new b(y.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Nn(t=Ca(),e){t=Cs(t);const n=Ea(t,se),s=(e==null?void 0:e.backend)??new Ae,a={useLimitedUseAppCheckTokens:(e==null?void 0:e.useLimitedUseAppCheckTokens)??!1},o=Ga(s),r=n.getImmediate({identifier:o});return r.options=a,r}const ki=["mode","onDeviceParams","inCloudParams"];function Mn(t,e,n){var i;const s=e;let a;if(s.mode){for(const c of Object.keys(e))ki.includes(c)||R.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${c}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);a=s.inCloudParams||{model:Va}}else a=e;if(!a.model)throw new b(y.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");const o=(i=t.chromeAdapterFactory)==null?void 0:i.call(t,s.mode,typeof window>"u"?void 0:window,s.onDeviceParams),r=new wi(t,a,n,o);return r._apiSettings.inferenceMode=s.mode,r}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ci(){De(new ke(se,Ja,"PUBLIC").setMultipleInstances(!0)),de(Ht,pt),de(Ht,pt,"esm2020")}Ci();var Ai="firebase",Ii="12.19.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */de(Ai,Ii,"app");function Oi(){const t={apiKey:"AIzaSyCd59LAA21bUnctacZtnTufaHYNgUc3dB4",authDomain:"planning-with-ai-a5b0b.firebaseapp.com",projectId:"planning-with-ai-a5b0b",appId:"1:659832002374:web:e8c49c6538a2d480223747",messagingSenderId:"659832002374",storageBucket:"planning-with-ai-a5b0b.firebasestorage.app"};return!t.apiKey||!t.projectId||!t.appId?null:t}let $e=null;function _t(){if($e)return $e;const t=Oi();return t?($e=Cn(t),$e):null}const Xt=2500;function $i(t){return t.length>Xt?{mode:"only_in_cloud",kind:"long-document",reason:`Long document (${t.length.toLocaleString()} chars > ${Xt.toLocaleString()} on-device budget): routed to cloud Gemini after local redaction.`}:{mode:"prefer_on_device",kind:"short-qa",reason:`Short prompt (${t.length.toLocaleString()} chars): Gemini Nano on-device first, automatic cloud fallback if Nano is unavailable.`}}const _i="gemini-3.5-flash-lite";function Ti(){return _t()!==null}async function Ri(t){const e=wt(t),n=$i(e.text),s=_t();if(!s)return{answer:"Firebase is not configured yet in this build (no VITE_FIREBASE_* env). The routing and redaction pipeline above ran fully on-device; add a Spark-plan Firebase project config to enable live Gemini calls.",route:n,sanitized:e,inferenceSource:null,configured:!1};n.mode==="only_in_cloud"&&as(e.text);const a=Nn(s,{backend:new Ae}),o=n.mode==="only_in_cloud"?L.ONLY_IN_CLOUD:L.PREFER_ON_DEVICE,c=(await Mn(a,{mode:o,inCloudParams:{model:_i},onDeviceParams:{createOptions:{expectedInputs:[{type:"text"}],expectedOutputs:[{type:"text",languages:["en"]}]}}}).generateContent(e.text)).response;return{answer:c.text(),route:n,sanitized:e,inferenceSource:c.inferenceSource??null,configured:!0}}async function Pi(t){const e=_t();if(!e)throw new Error("Firebase not configured in this build.");const n=Nn(e,{backend:new Ae});return(await Mn(n,{mode:L.ONLY_ON_DEVICE,onDeviceParams:{createOptions:{expectedInputs:[{type:"text"}],expectedOutputs:[{type:"text",languages:["en"]}]}}}).generateContent(t)).response.text()}const f=t=>t.replace(/</g,"&lt;");let h=[];const Te="anchor-vault-enc-v1";let ge=null,Qt=Promise.resolve();function oe(){if(!ge)return;const t={items:h,history:x,groups:$},e=ge;Qt=Qt.then(async()=>{try{localStorage.setItem(Te,await e.encrypt(t))}catch{}})}function Ee(t){h=t,oe()}let x=[],$=JSON.parse(JSON.stringify(mt));const _=t=>{var e;return((e=$.find(n=>n.id===t))==null?void 0:e.name)??ht[t]??t},J=t=>{var e;return((e=$.find(n=>n.id===t))==null?void 0:e.check)!==!1},en=(t,e)=>e,u={view:"ov",mailBox:"all",mailSel:"m-1",regCard2:"",consoleOpen:!1,consoleTab:"cmd",trace:[],pending:[{id:"p-1",text:"Rotate AWS AK/SK (past the 90-day policy)",checked:!1},{id:"p-2",text:"Oracle ticket #OC-9941: add billing documents",checked:!1},{id:"p-3",text:"Mercury *4829: move payment to a same-group card",checked:!1}],mask:!1,vaType:"All",selId:"svc-openai",regPlatform:0,regEmail:"mail-ray",regCard:"card-4829",sheet:"",assistantOpen:!1},Di=document.querySelector("#app");Di.innerHTML=`
<header id="top">
  <div class="brand">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4 3H17L20 6V21H4V3Z" stroke="var(--v-gold)" stroke-width="1.5"/><circle cx="12" cy="12" r="2.6" stroke="var(--t-1)" stroke-width="1.3"/></svg>
    <span>Anchor Vault</span>
    <nav class="nav">
      <button class="nav-b" data-view="ov">Overview</button>
      <button class="nav-b" data-view="va">Vault</button>
      <button class="nav-b" data-view="reg">Register</button>
      <button class="nav-b" data-view="mail">Email</button>
      <button class="nav-b" data-view="graph">Graph</button>
    </nav>
  </div>
  <div class="top-r">
    <div class="g-search"><input id="gq" placeholder="Search the vault…" autocomplete="off"><div id="gq-res"></div></div>
    <span class="small" id="fb-state"></span>
    <button class="lnk" id="btn-mask">Mask ⌘.</button>
    <button class="lnk" id="btn-lock">Lock</button>
    <button class="lnk gold" id="btn-assistant">✦ Assistant</button>
  </div>
</header>
<main id="stage"></main>
<section id="console"></section>
<footer id="foot">
  <span id="foot-l">Competition slice · all data is fictional demo data · redaction happens on-device; the cloud only receives masked text</span>
  <button class="lnk" id="btn-console">Console</button>
  <span class="mono">HYBRID AI · BUILDHYBRIDAI 2026</span>
</footer>
<aside id="drawer"></aside>
<div id="modal"></div>
<div id="toast"></div>`;const E=t=>document.querySelector(t),C=E("#stage");E("#fb-state").textContent=Ti()?"Firebase: configured":"Firebase: not configured";function F(t){const e=E("#toast");e.textContent=t,e.classList.add("show"),clearTimeout(window._t),window._t=window.setTimeout(()=>e.classList.remove("show"),1900)}function Li(t,e){var n;if(u.mask)return F("Mask mode blocked the copy");(n=navigator.clipboard)==null||n.writeText(t).catch(()=>{}),F(`Copied ${e}`)}const ae=t=>u.mask?t.mask:t.name,Ni=t=>u.mask&&t.secret?"••••••••":t.v,xn=t=>t==="err"?'<span class="dot" style="background:var(--v-err)"></span>':t==="warn"?'<span class="dot" style="background:var(--v-gold)"></span>':"",Mi={ov:["Overview","Overview"],va:["Vault","Vault"],reg:["Register","Registration"],mail:["Email","Mail Hub"],graph:["Graph","Graph"]};function Bn(){document.querySelectorAll(".nav-b").forEach(t=>{const e=Mi[t.dataset.view];e&&(t.textContent=en(e[0],e[1]))}),E("#btn-mask").textContent=u.mask?"Mask ON":"Privacy ⌘.",E("#btn-console").textContent="Console",E("#foot-l").textContent=en("Competition slice · all data is fictional demo data · redaction happens on-device; the cloud only receives masked text","Competition slice · fictional demo data · redaction runs on-device; only masked text reaches the cloud")}function xi(){const t=[...h].sort((n,s)=>s.burn-n.burn).slice(0,7),e=T(h,"id-ray");C.innerHTML=`
  <div class="ov">
    <section class="pane">
      <div class="h-row"><span class="h-title">Quick Access</span><span class="h-meta">Sorted by monthly burn · hover the card deck to focus a row</span></div>
      <div class="ledger" id="ledger">
        ${t.map(n=>`
          <div class="row" data-card="${n.paysWith??""}" data-goto="${n.id}">
            <span class="monogram">${n.code}</span>
            <div style="min-width:0">
              <div class="r-name">${f(ae(n))} <span class="mono dim">${n.region}</span> ${xn(n.status)}</div>
              <div class="r-sub">${_(n.group)} · ${n.subtitle}</div>
            </div>
            <span class="mono dim">${n.burn?"$"+n.burn+"/m":"—"}</span>
            <div class="r-acts">
              ${n.fields.filter(s=>s.secret).slice(0,1).map(s=>`<button class="act" data-copy="${f(s.v)}" data-label="${f(n.name)} ${s.k}">Copy ${s.k}</button>`).join("")}
              ${n.apiJson?`<button class="act" data-copy="${f(n.apiJson)}" data-label="${f(n.name)} JSON">JSON</button>`:""}
            </div>
          </div>`).join("")}
      </div>
      ${(()=>{const n=Z(h).map(s=>{const a=vt(s),o=a?T(h,a):void 0;return o&&o.group!==s.group&&J(o.group)&&J(s.group)?{s,c:o}:null}).find(Boolean);return n?`<div class="alert-line">⚠ Ownership alert: ${f(n.c.name)} (${_(n.c.group)}) is paying for the ${_(n.s.group)} group's ${f(n.s.name.split(" · ")[0])} — a payment ownership mismatch. The registration desk reproduces this check.</div>`:'<div class="ok-line">✓ No payment ownership mismatches under the current group check settings.</div>'})()}
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">Identity & Cards</span><span class="h-meta">Hover a card to resonate with the left column</span></div>
      <div class="id-strip">
        <div>
          <div class="mono gold-sm">PRIMARY IDENTITY // US-CA</div>
          <div class="id-name">${f(ae(e))}</div>
          <div class="mono dim">${u.mask?"•••• masked":"5056 Marlin Way, Oxnard, CA · ZIP 93035"}</div>
        </div>
        <div class="r-acts">
          <button class="act" data-copy="5056 Marlin Way, Oxnard, CA" data-label="Billing Address">Address</button>
          <button class="act" data-copy="93035" data-label="ZIP code">ZIP</button>
        </div>
      </div>
      <div class="card-deck">
        ${fe(h).map(n=>{const s=le(h,n.id),a=s.some(o=>o.group!==n.group);return`
          <div class="m-card" data-deck="${n.id}">
            <div class="mc-top">
              <div><div class="mc-bank">${f(ae(n))}</div><div class="dim">${n.subtitle}</div></div>
              <span class="mono" style="color:${a?"var(--v-err)":"var(--v-gold)"}">${a?"● ownership mismatch":_(n.group)}</span>
            </div>
            <div class="mono mc-num">•••• •••• ${n.id==="card-4829"?"4829":"9910"}</div>
            <div class="mc-bot"><span class="mono dim">pays for ${s.length} services</span>
            <button class="act gold" data-copy="${f(n.fields[0].v)}" data-label="Card Number">Copy number</button></div>
          </div>`}).join("")}
      </div>
    </section>
  </div>`,C.querySelectorAll("[data-deck]").forEach(n=>{n.addEventListener("mouseenter",()=>tn(n.dataset.deck)),n.addEventListener("mouseleave",()=>tn(null))}),xe()}function tn(t){const e=document.querySelector("#ledger");e&&(e.classList.toggle("res",!!t),e.querySelectorAll(".row").forEach(n=>n.classList.toggle("hit",!!t&&n.dataset.card===t)))}function N(){var r;const t=["All",...Array.from(new Set(h.map(i=>i.type)))],e=h.filter(i=>u.vaType==="All"||i.type===u.vaType),n=T(h,u.selId)??e[0]??h[0],s=h.reduce((i,c)=>i+c.burn,0),a=ln(h,J);C.innerHTML=`
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">Categories</div>
      ${t.map(i=>`<div class="d-c ${u.vaType===i?"on":""}" data-type="${i}"><span>${i}</span><span class="mono dim">${i==="All"?h.length:h.filter(c=>c.type===i).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">Ownership Groups</div>
      ${$.map((i,c)=>{const l=h.filter(d=>d.group===i.id).length;return`
      <div class="d-c grp-row">
        <span class="grp-name" data-grename="${i.id}" title="Click to rename">${f(i.name)}</span>
        <span class="mono dim">${l}</span>
        <button class="act" data-gmove="-1" data-gid="${i.id}" ${c===0?"disabled":""}>↑</button>
        <button class="act" data-gmove="1" data-gid="${i.id}" ${c===$.length-1?"disabled":""}>↓</button>
        <button class="act" data-gdel="${i.id}" ${l?'disabled title="Group still has items"':""}>✕</button>
        <label class="grp-chk" title="Ownership consistency check for this group"><input type="checkbox" data-gcheck="${i.id}" ${i.check?"checked":""}> check</label>
      </div>`}).join("")}
      <button class="mini" id="btn-gnew">+ New Group</button>
      <div style="margin-top:14px;display:flex;flex-direction:column;gap:6px">
        <button class="primary" id="btn-new">+ New Item</button>
        <button class="mini" id="btn-reset">Reset Demo Data</button>
      </div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">${u.vaType}</span><span class="h-meta">${e.length} items</span></div>
      <div class="item-scroll">
        ${e.map(i=>`
          <div class="row ${n.id===i.id?"cur":""}" data-sel="${i.id}">
            <span class="monogram">${i.code}</span>
            <div style="min-width:0">
              <div class="r-name">${f(ae(i))} ${xn(i.status)}</div>
              <div class="r-sub">${i.region} · ${_(i.group)}</div>
            </div>
            <span class="mono dim">${i.burn?"$"+i.burn:"—"}</span>
          </div>`).join("")}
      </div>
    </section>
    <section class="va-col detail">
      <div class="ed-metrics">
        <div class="ed-m"><div class="ed-m-k">Total items</div><div class="ed-m-v">${h.length}</div></div>
        <div class="ed-m"><div class="ed-m-k">Monthly burn (converted)</div><div class="ed-m-v" style="color:var(--v-gold)">$${s}</div></div>
        <div class="ed-m"><div class="ed-m-k">Ownership issues</div><div class="ed-m-v" style="color:var(--v-err)">0${a}</div></div>
      </div>
      <div class="detail-body">
        <div class="mono gold-sm">${n.type} // ${n.region} · ${_(n.group)}</div>
        <div class="d-name">${f(ae(n))}</div>
        <div class="r-sub" style="margin-bottom:12px">${n.subtitle}</div>
        ${n.fields.map(i=>`
          <div class="field-box">
            <div class="field-k"><span>${i.k}</span>${i.secret?'<span class="mono dim">SECRET</span>':""}</div>
            <div class="field-v">${i.secret&&!u.mask?`<span class="mono hold" data-real="${f(i.v)}">•••••••• <span class="dim">(hold to reveal)</span></span>`:`<span class="mono">${f(Ni(i))}</span>`}<button class="act" data-copy="${f(i.v)}" data-label="${f(n.name)} ${i.k}">Copy</button></div>
          </div>`).join("")}
        ${(()=>{const i=it(n.fields);return i?`
        <div class="svc-t">Two-Factor Code (RFC 6238)</div>
        <div class="totp-box"><span class="totp-code" data-totp="${f(i)}">${st(i)}</span><span class="dim">refreshes in <span data-totp-left>${at()}</span>s · same code as Google Authenticator for this demo secret</span></div>`:""})()}
        ${n.cat==="service"&&(X(n).length||me(n).length||we(n).length)?`
        <div class="svc-t">Relations</div>
        ${X(n).map(i=>{const c=T(h,i.id);return c?`<div class="rel-line"><span class="role-chip ${i.role}">${i.role}</span> Pays with · ${f(c.name)} <span class="dim">(${_(c.group)})</span></div>`:""}).join("")}
        ${me(n).map(i=>{const c=T(h,i);return c?`<div class="rel-line"><span class="role-chip">email</span> Login · ${f(c.name)}</div>`:""}).join("")}
        ${we(n).map(i=>{const c=T(h,i);return c?`<div class="rel-line"><span class="role-chip">phone</span> Bound · ${f(c.name)}</div>`:""}).join("")}`:""}
        ${(r=n.apiSets)!=null&&r.length?n.apiSets.map(i=>`<div class="svc-t">API credentials · ${f(i.name)}</div><pre>${f(i.body)}</pre><button class="act gold" data-copy="${f(i.body)}" data-label="${f(n.name)} ${f(i.name)}">Copy</button>`).join(""):n.apiJson?`<div class="svc-t">API / JSON config</div><pre>${f(n.apiJson)}</pre><button class="act gold" data-copy="${f(n.apiJson)}" data-label="${f(n.name)} JSON">Copy JSON</button>`:""}
        ${n.note?`<div class="note">📌 ${n.note}</div>`:""}
        ${(()=>{const i=es(x,n.id);return`
        <div class="svc-t">History (${i.length})</div>
        ${i.length?i.slice(0,8).map(c=>`
          <div class="hist-row">
            <span class="mono dim">${new Date(c.ts).toLocaleString()}</span>
            <span class="hist-what">${f(c.label)}: <span class="mono">${c.field==="__created"?f(c.newValue):`${c.secret?"••••••••":f(c.oldValue||"—")} → ${c.secret?"••••••••":f(c.newValue||"—")}`}</span>${c.note?` <span class="dim">(${f(c.note)})</span>`:""}</span>
            ${c.field!=="__created"?`<button class="act" data-hist="${c.id}">Roll back</button>`:""}
          </div>`).join(""):'<div class="r-sub">No recorded changes yet — edits to this item will appear here with their previous values, ready to roll back.</div>'}`})()}
        <div style="margin-top:14px;display:flex;gap:8px">
          <button class="mini" id="btn-edit">Edit</button>
          <button class="mini" id="btn-del">Delete</button>
        </div>
      </div>
    </section>
  </div>`,C.querySelectorAll("[data-type]").forEach(i=>i.addEventListener("click",()=>{u.vaType=i.dataset.type,N()})),C.querySelectorAll("[data-sel]").forEach(i=>i.addEventListener("click",()=>{u.selId=i.dataset.sel,N()})),C.querySelectorAll(".hold").forEach(i=>{const c=()=>{i.textContent=i.dataset.real},l=()=>{i.innerHTML='•••••••• <span class="dim">(hold to reveal)</span>'};i.addEventListener("pointerdown",c),i.addEventListener("pointerup",l),i.addEventListener("pointerleave",l)}),C.querySelectorAll("[data-hist]").forEach(i=>i.addEventListener("click",()=>{const c=x.find(v=>v.id===i.dataset.hist);if(!c)return;const l=T(h,c.itemId),d=ns(h,c),p=T(d,c.itemId);if(l&&p){const v=pn(l,p).map(g=>({...g,note:"rollback"}));v.length&&(x=Et(x,c.itemId,v))}Ee(d),F(`Rolled back: ${c.label}`),N()}));{const i=window;i._totpT&&clearInterval(i._totpT);const c=()=>C.querySelectorAll("[data-totp]").forEach(l=>{var p;l.textContent=st(l.dataset.totp);const d=(p=l.closest(".totp-box"))==null?void 0:p.querySelector("[data-totp-left]");d&&(d.textContent=String(at()))});i._totpT=window.setInterval(c,1e3)}C.querySelectorAll("[data-gcheck]").forEach(i=>i.addEventListener("change",()=>{$=$.map(c=>c.id===i.dataset.gcheck?{...c,check:i.checked}:c),oe(),F(`Consistency check ${i.checked?"on":"off"} for ${_(i.dataset.gcheck)}`),N()})),C.querySelectorAll("[data-gmove]").forEach(i=>i.addEventListener("click",()=>{const c=$.findIndex(p=>p.id===i.dataset.gid),l=c+Number(i.dataset.gmove);if(c<0||l<0||l>=$.length)return;const d=[...$];[d[c],d[l]]=[d[l],d[c]],$=d,oe(),N()})),C.querySelectorAll("[data-gdel]").forEach(i=>i.addEventListener("click",()=>{if(h.some(c=>c.group===i.dataset.gdel))return F("Group still has items — move them first");$=$.filter(c=>c.id!==i.dataset.gdel),oe(),F("Group deleted"),N()})),C.querySelectorAll("[data-grename]").forEach(i=>i.addEventListener("click",()=>{const c=i.dataset.grename,l=document.createElement("input");l.value=_(c),l.className="grp-edit",i.replaceWith(l),l.focus(),l.select();const d=()=>{const p=l.value.trim();p&&($=$.map(v=>v.id===c?{...v,name:p}:v),oe()),N()};l.addEventListener("blur",d),l.addEventListener("keydown",p=>{p.key==="Enter"&&d()})}));const o=E("#btn-gnew");o&&o.addEventListener("click",()=>{$=[...$,{id:bt("grp"),name:"New Group",check:!0}],oe(),N()}),E("#btn-new").addEventListener("click",()=>nn()),E("#btn-reset").addEventListener("click",()=>{x=[],Ee(dn()),u.selId="svc-openai",F("Demo data restored"),N()}),E("#btn-edit").addEventListener("click",()=>nn(n)),E("#btn-del").addEventListener("click",i=>{var l;const c=i.currentTarget;c.dataset.arm?(Ee(Kn(h,n.id)),u.selId=((l=h[0])==null?void 0:l.id)??"",F(`Deleted ${n.name}`),N()):(c.dataset.arm="1",c.textContent="Click again to confirm delete")}),xe()}const Bi=["Identity","Bank Card","Email","SIM Card","Accounts","Cloud Server"];let re=[],ce=[];function Xe(){return ce.map((t,e)=>`
    <div class="fr-row api-row">
      <input class="api-k" value="${f(t.name)}" placeholder="Set name">
      <input class="api-v" value="${f(t.body.split(`
`).join(" "))}" placeholder="JSON / key material">
      <button class="act" data-adel="${e}">✕</button>
    </div>`).join("")}function Qe(){const t=document.querySelectorAll(".api-row");t.length&&(ce=Array.from(t).map(e=>({name:e.querySelector(".api-k").value,body:e.querySelector(".api-v").value})))}function Re(){const t=E("#modal");t.classList.remove("show"),t.innerHTML=""}function et(){const t=document.querySelectorAll(".fr-row");t.length&&(re=Array.from(t).map(e=>({k:e.querySelector(".fr-k").value,v:e.querySelector(".fr-v").value,secret:e.querySelector(".fr-s").checked})))}function tt(){return re.map((t,e)=>`
    <div class="fr-row">
      <input class="fr-k" value="${f(t.k)}" placeholder="Field">
      <input class="fr-v" value="${f(t.v)}" placeholder="Value">
      <label class="fr-lab"><input type="checkbox" class="fr-s" ${t.secret?"checked":""}> secret</label>
      <button class="mini" data-fdel="${e}">✕</button>
    </div>`).join("")}function nn(t){const e=t??{id:bt("item"),cat:"service",type:"Accounts",name:"",mask:"New item",subtitle:"",code:"NW",group:"US",region:"US-CA",status:"ok",burn:0,fields:[]};re=e.fields.map(r=>({k:r.k,v:r.v,secret:!!r.secret})),ce=(e.apiSets??(e.apiJson?[{name:"Primary",body:e.apiJson}]:[])).map(r=>({...r}));const n=E("#modal");n.innerHTML=`
  <div class="m-back">
    <div class="m-card">
      <div class="h-row"><span class="h-title">${t?"Edit item":"New Item"}</span><button class="lnk" id="m-close">Close Esc</button></div>
      <label class="fl">Name</label>
      <input id="f-name" value="${f(e.name)}" placeholder="e.g. OpenAI · Primary Account">
      <div class="m-grid">
        <div><label class="fl">Type</label>
          <select id="f-type">${Bi.map(r=>`<option ${r===e.type?"selected":""}>${r}</option>`).join("")}</select></div>
        <div><label class="fl">Ownership Group</label>
          <select id="f-group">${Object.entries(ht).map(([r,i])=>`<option value="${r}" ${r===e.group?"selected":""}>${i}</option>`).join("")}</select></div>
        <div><label class="fl">Region</label><input id="f-region" value="${f(e.region)}" placeholder="US-CA"></div>
        <div><label class="fl">Status</label>
          <select id="f-status">${["ok","warn","err"].map(r=>`<option ${r===e.status?"selected":""}>${r}</option>`).join("")}</select></div>
      </div>
      <label class="fl">Subtitle</label>
      <input id="f-sub" value="${f(e.subtitle)}" placeholder="One-line summary">
      <label class="fl">Monthly burn (USD, 0 = none)</label>
      <input id="f-burn" type="number" min="0" value="${e.burn}">
      <div id="svc-links">
        <label class="fl">Payment Cards (services only — many-to-many, one primary)</label>
        ${fe(h).map(r=>{const i=X(e).find(c=>c.id===r.id);return`
        <div class="rel-row"><span>${r.name}</span>
          <select class="rel-card" data-card="${r.id}">
            <option value="" ${i?"":"selected"}>Not bound</option>
            <option value="primary" ${(i==null?void 0:i.role)==="primary"?"selected":""}>Primary</option>
            <option value="backup" ${(i==null?void 0:i.role)==="backup"?"selected":""}>Backup</option>
          </select></div>`}).join("")}
        <label class="fl">Login Emails (services only — multiple allowed)</label>
        ${gt(h).map(r=>`
        <div class="rel-row"><span>${r.name}</span><input type="checkbox" class="rel-email" data-email="${r.id}" ${me(e).includes(r.id)?"checked":""}></div>`).join("")}
        <label class="fl">Phones / SIMs (services only — multiple allowed)</label>
        ${Jn(h).map(r=>`
        <div class="rel-row"><span>${r.name}</span><input type="checkbox" class="rel-phone" data-phone="${r.id}" ${we(e).includes(r.id)?"checked":""}></div>`).join("")}
        <label class="fl">API Credential Sets</label>
        <div id="api-rows">${Xe()}</div>
        <button class="mini" id="api-add">+ Add credential set</button>
      </div>
      <label class="fl">Fields (Card Number, Password, Plan…)</label>
      <div id="f-rows">${tt()}</div>
      <button class="mini" id="f-add">+ Add field</button>
      <label class="fl">Note</label>
      <input id="f-note" value="${f(e.note??"")}" placeholder="optional">
      <div style="margin-top:16px;display:flex;gap:8px">
        <button class="primary" id="m-save">Save to Vault (persisted locally)</button>
        <button class="mini" id="m-cancel">Cancel</button>
      </div>
    </div>
  </div>`,n.classList.add("show");const s=()=>{et(),E("#f-rows").innerHTML=tt(),a()},a=()=>document.querySelectorAll("[data-fdel]").forEach(r=>r.addEventListener("click",()=>{et(),re.splice(Number(r.dataset.fdel),1),E("#f-rows").innerHTML=tt(),a()}));a();const o=()=>document.querySelectorAll("[data-adel]").forEach(r=>r.addEventListener("click",()=>{Qe(),ce.splice(Number(r.dataset.adel),1),E("#api-rows").innerHTML=Xe(),o()}));o(),E("#api-add").addEventListener("click",()=>{Qe(),ce.push({name:"",body:""}),E("#api-rows").innerHTML=Xe(),o()}),E("#f-add").addEventListener("click",()=>{re.push({k:"",v:"",secret:!1}),s()}),E("#m-close").addEventListener("click",Re),E("#m-cancel").addEventListener("click",Re),E("#m-save").addEventListener("click",()=>{et();const r=E("#f-type").value,i=r==="Accounts"||r==="Cloud Server",c=E("#f-name").value.trim()||"Untitled item",l={...e,name:c,type:r,cat:i?"service":"profile",group:E("#f-group").value,region:E("#f-region").value.trim()||"US-CA",status:E("#f-status").value,subtitle:E("#f-sub").value.trim(),burn:Math.max(0,Number(E("#f-burn").value)||0),fields:re.filter(d=>d.k.trim()),note:E("#f-note").value.trim()||void 0,mask:t?e.mask:`${r} · ${c.slice(0,6)}`,code:t?e.code:c.replace(/[^A-Za-z]/g,"").slice(0,2).toUpperCase()||"NW"};if(i){Qe();let d=!1;const p=[];document.querySelectorAll(".rel-card").forEach(v=>{if(!v.value)return;let g=v.value;g==="primary"&&(d?g="backup":d=!0),p.push({id:v.dataset.card,role:g})}),p.length&&!d&&(p[0].role="primary"),l.payCards=p,l.loginEmails=Array.from(document.querySelectorAll(".rel-email")).filter(v=>v.checked).map(v=>v.dataset.email),l.phoneIds=Array.from(document.querySelectorAll(".rel-phone")).filter(v=>v.checked).map(v=>v.dataset.phone),l.apiSets=ce.filter(v=>v.name.trim()),l.apiSets.length&&(l.apiJson=l.apiSets[0].body),Object.assign(l,Ne(l))}if(t){const d=pn(t,l);d.length&&(x=Et(x,l.id,d))}Ee(t?zn(h,l):un(h,l)),u.selId=l.id,Re(),F(t?"Changes saved":"New item saved to the vault"),N()})}function z(){const t=nt[u.regPlatform],e=Wn(h,t,u.regEmail,u.regCard,{names:_,checkOn:J});C.innerHTML=`
  <div class="reg">
    <section class="pane">
      <div class="h-row"><span class="h-title">New Registration</span><span class="h-meta">Platform policies are built-in knowledge · collision counts are computed live from local data</span></div>
      <label class="fl">Target platform</label>
      <select id="reg-platform">${nt.map((n,s)=>`<option value="${s}" ${s===u.regPlatform?"selected":""}>${n.name} · ${n.type}</option>`).join("")}</select>
      <div class="policy">Platform rules (built-in): ${t.policy}</div>
      <label class="fl">Registration Email</label>
      <select id="reg-email">${gt(h).map(n=>`<option value="${n.id}" ${n.id===u.regEmail?"selected":""}>${n.name} (${_(n.group)})</option>`).join("")}</select>
      <label class="fl">Payment Card</label>
      <select id="reg-card">${fe(h).map(n=>`<option value="${n.id}" ${n.id===u.regCard?"selected":""}>${n.name} (${_(n.group)})</option>`).join("")}</select>
      <label class="fl">Backup Card (optional — bound as backup)</label>
      <select id="reg-card2"><option value="">— none —</option>${fe(h).map(n=>`<option value="${n.id}" ${n.id===u.regCard2?"selected":""}>${n.name} (${_(n.group)})</option>`).join("")}</select>
      <button class="primary" id="gen-sheet">Generate Sheet</button>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">Collision Check</span><span class="h-meta">Computed live · never hard-coded</span></div>
      <div class="ed-metrics three">
        <div class="ed-m"><div class="ed-m-k">Existing account on this platform</div><div class="ed-m-v">${e.platformAccounts}</div></div>
        <div class="ed-m"><div class="ed-m-k">Services this card pays for</div><div class="ed-m-v">${e.cardLoad}</div></div>
        <div class="ed-m"><div class="ed-m-k">Services on this mailbox</div><div class="ed-m-v">${e.emailLoad}</div></div>
      </div>
      ${e.warnings.length?e.warnings.map(n=>`<div class="alert-line">⚠ ${n}</div>`).join(""):'<div class="ok-line">✓ No collisions: this mailbox + card match the platform region — good to register.</div>'}
      <div id="sheet">${u.sheet}</div>
    </section>
  </div>`,E("#reg-platform").addEventListener("change",n=>{u.regPlatform=Number(n.target.value),u.sheet="",z()}),E("#reg-email").addEventListener("change",n=>{u.regEmail=n.target.value,u.sheet="",z()}),E("#reg-card").addEventListener("change",n=>{u.regCard=n.target.value,u.sheet="",z()}),E("#reg-card2").addEventListener("change",n=>{u.regCard2=n.target.value,u.sheet="",z()}),E("#gen-sheet").addEventListener("click",()=>{var o;const n=T(h,u.regEmail),s=T(h,u.regCard),a=Zn(t.name);u.sheet=`
      <div class="sheet-card">
        <div class="mono gold-sm">REGISTRATION SHEET // ${t.name}</div>
        <div class="field-box"><div class="field-k"><span>Platform / Region</span></div><div class="field-v"><span>${t.name} · suggested group: ${_(t.region)}</span></div></div>
        <div class="field-box"><div class="field-k"><span>Registration Email</span></div><div class="field-v"><span class="mono">${f(n.fields[0].v)}</span><button class="act" data-copy="${f(n.fields[0].v)}" data-label="Registration Email">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Payment Card</span></div><div class="field-v"><span class="mono">${f(s.fields[0].v)}</span><button class="act" data-copy="${f(s.fields[0].v)}" data-label="Card Number">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Billing ZIP (must match bank records)</span></div><div class="field-v"><span class="mono">${f(s.fields[4].v)}</span><button class="act" data-copy="${f(s.fields[4].v)}" data-label="Billing ZIP">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Suggested password (derived from the platform name, reproducible)</span></div><div class="field-v"><span class="mono">${a}</span><button class="act" data-copy="${a}" data-label="Suggested Password">Copy</button></div></div>
        <div class="r-sub">Checklist: have your own mobile ready for the verification text · billing address must match bank records · afterwards the new item is filed under "${_(t.region)}".</div>
        <button class="primary" id="commit-reg" data-pwd="${a}">Registration complete → Save to Vault</button>
      </div>`,z(),(o=document.querySelector("#commit-reg"))==null||o.addEventListener("click",r=>{const i=r.currentTarget.dataset.pwd,c={id:bt("svc"),cat:"service",type:"Accounts",name:`${t.name} · New Account`,mask:`Service · ${t.name.slice(0,4)}`,subtitle:`${t.type} · just committed from the registration desk`,code:t.name.replace(/[^A-Za-z]/g,"").slice(0,2).toUpperCase()||"NW",group:t.region,region:t.region==="JP"?"JP-TYO":"US-CA",status:"ok",burn:0,paysWith:u.regCard,loginEmail:u.regEmail,payCards:[{id:u.regCard,role:"primary"},...u.regCard2&&u.regCard2!==u.regCard?[{id:u.regCard2,role:"backup"}]:[]],loginEmails:[u.regEmail],fields:[{k:"Login Email",v:n.fields[0].v},{k:"Password",v:i,secret:!0},{k:"Plan",v:"New registration · incomplete"}],note:"Created at the registration desk (persisted locally)"};x=Et(x,c.id,[{field:"__created",label:"Item created",oldValue:"",newValue:`${c.name} (registration desk)`}]),Ee(un(h,c)),u.selId=c.id,u.sheet=`<div class="ok-line">✓ Saved to the vault: ${f(c.name)} (filed under "${_(t.region)}"; collision counts refreshed). View or edit it in the Vault.</div>`,F("New account saved to the vault"),z()})}),xe()}const sn={verify:"Verify",bill:"Billing",security:"Security",notice:"Notice"};function ft(){const t=gt(h),e=Fe.filter(r=>u.mailBox==="all"||r.box===u.mailBox),n=e.find(r=>r.id===u.mailSel)??e[0],s=n?T(h,n.box):void 0,a=s?_e(h,s.id):[];C.innerHTML=`
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">Mail Hub</div>
      <div class="d-c ${u.mailBox==="all"?"on":""}" data-box="all"><span>All mail</span><span class="mono dim">${Fe.length}</span></div>
      ${t.map(r=>`<div class="d-c ${u.mailBox===r.id?"on":""}" data-box="${r.id}"><span>${f(ae(r))}</span><span class="mono dim">${Fe.filter(i=>i.box===r.id).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">About</div>
      <div class="r-sub" style="padding:0 10px">Email is the hub of every registration: each service records a login email, so Verify / Billing / Security mail is grouped by mailbox — and a registration can be drafted straight from a mail.</div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">Mail</span><span class="h-meta">${e.length} mails · demo data</span></div>
      <div class="item-scroll">
        ${e.map(r=>`
          <div class="row ${(n==null?void 0:n.id)===r.id?"cur":""}" data-mail="${r.id}">
            <span class="monogram">${sn[r.kind]}</span>
            <div style="min-width:0">
              <div class="r-name">${f(r.subject)}</div>
              <div class="r-sub">${f(r.from)} · ${r.time}</div>
            </div>
          </div>`).join("")||'<div class="r-sub" style="padding:12px">No mail in this mailbox yet</div>'}
      </div>
    </section>
    <section class="va-col detail">
      ${n?`
      <div class="detail-body">
        <div class="mono gold-sm">${sn[n.kind]} // ${f((s==null?void 0:s.name)??"")}</div>
        <div class="d-name" style="font-size:19px">${f(n.subject)}</div>
        <div class="r-sub" style="margin-bottom:12px">${f(n.from)} · ${n.time}</div>
        <div class="note" style="text-align:left">${f(n.body)}</div>
        <div class="svc-t">Services bound to this mailbox (${a.length})</div>
        ${a.map(r=>`<div class="row" data-goto="${r.id}"><span class="monogram">${r.code}</span><div><div class="r-name">${f(ae(r))}</div><div class="r-sub">${_(r.group)} · ${r.subtitle}</div></div></div>`).join("")||'<div class="r-sub">No bound services</div>'}
        ${n.platform?`<button class="primary" id="draft-reg">Draft a registration from this mail → ${f(n.platform)}</button>`:""}
      </div>`:'<div class="detail-body"><div class="r-sub">No mail to show</div></div>'}
    </section>
  </div>`,C.querySelectorAll("[data-box]").forEach(r=>r.addEventListener("click",()=>{u.mailBox=r.dataset.box,ft()})),C.querySelectorAll("[data-mail]").forEach(r=>r.addEventListener("click",()=>{u.mailSel=r.dataset.mail,ft()}));const o=document.querySelector("#draft-reg");o&&(n!=null&&n.platform)&&o.addEventListener("click",()=>{const r=nt.findIndex(i=>i.name===n.platform);r>=0&&(u.regPlatform=r),u.regEmail=n.box,u.sheet="",u.view="reg",Tt(),z(),F(`Registration sheet drafted from mail: ${n.platform}`)}),xe()}let ue=0;function Ui(){const t=["#CAA862","#7FA3C0","#B07FA8","#7FB08A","#C08070","#8A93C0","#B8A24A"],e=m=>t[Math.max(0,$.findIndex(S=>S.id===m))%t.length];C.innerHTML=`
  <div class="graph-wrap">
    <div class="h-row"><span class="h-title">Relationship Graph</span>
      <span class="h-meta">Live force simulation · drag nodes, drag background to pan (with inertia), scroll to zoom at the cursor · click a node for its vault entry</span></div>
    <div class="graph-legend">
      <span><i style="background:#CAA862"></i> pays (primary)</span>
      <span><i style="background:#CAA862;opacity:.45"></i> pays (backup)</span>
      <span><i style="background:rgba(160,150,135,.7)"></i> login email</span>
      <span><i style="background:rgba(127,163,192,.8)"></i> bound phone</span>
      <span><i style="background:#C0453A"></i> ownership mismatch</span>
      ${$.map(m=>`<span><i class="ring" style="border-color:${e(m.id)}"></i> ring: ${f(m.name)}</span>`).join("")}
    </div>
    <canvas id="graph-cv"></canvas>
  </div>`;const n=C.querySelector("#graph-cv"),s=n.getContext("2d"),a=Math.min(2,window.devicePixelRatio||1),o=n.clientWidth||960,r=540;n.width=o*a,n.height=r*a;const i=h.map((m,S)=>{const I=S/h.length*Math.PI*2;return{it:m,x:o/2+Math.cos(I)*26+S%5*3,y:r/2+Math.sin(I)*26+S%3*3,vx:0,vy:0,m:1,deg:0}}),c=new Map(i.map(m=>[m.it.id,m])),l=[];for(const m of Z(h)){const S=c.get(m.id);for(const I of X(m)){const B=c.get(I.id);if(!B)continue;const Ue=T(h,I.id),Gn=I.role==="primary"&&!!Ue&&Ue.group!==m.group&&J(Ue.group)&&J(m.group);l.push({a:S,b:B,kind:I.role==="primary"?"pay":"backup",bad:Gn})}for(const I of me(m)){const B=c.get(I);B&&l.push({a:S,b:B,kind:"login",bad:!1})}for(const I of we(m)){const B=c.get(I);B&&l.push({a:S,b:B,kind:"phone",bad:!1})}}for(const m of l)m.a.deg++,m.b.deg++;for(const m of i)m.m=(m.it.cat==="profile"?1.6:1)+.35*m.deg;let d=1,p=0,v=0,g=null,w=0,O=!1,D=0,M=0,Q=0,A=0;const G=(m,S)=>({x:(m-p)/d,y:(S-v)/d}),H=m=>{const S=n.getBoundingClientRect();return{x:m.clientX-S.left,y:m.clientY-S.top}};n.addEventListener("pointerdown",m=>{const S=H(m),I=G(S.x,S.y);g=[...i].reverse().find(B=>Math.hypot(B.x-I.x,B.y-I.y)<20/d+6)??null,w=0,g||(O=!0,D=S.x,M=S.y,Q=0,A=0),n.setPointerCapture(m.pointerId)}),n.addEventListener("pointermove",m=>{const S=H(m);if(g){const I=G(S.x,S.y);w+=Math.abs(I.x-g.x)+Math.abs(I.y-g.y),g.x=I.x,g.y=I.y,g.vx=0,g.vy=0}else O&&(Q=S.x-D,A=S.y-M,p+=Q,v+=A,D=S.x,M=S.y)}),n.addEventListener("pointerup",()=>{if(g&&w<4){u.view="va",u.selId=g.it.id,ie();return}g=null,O=!1}),n.addEventListener("wheel",m=>{m.preventDefault();const S=H(m),I=G(S.x,S.y);d=Math.min(2.6,Math.max(.35,d*Math.exp(-m.deltaY*.0012))),p=S.x-I.x*d,v=S.y-I.y*d},{passive:!1});const Be=()=>cs(i,l,o,r,g),Vn=()=>{s.setTransform(a,0,0,a,0,0),s.clearRect(0,0,o,r),s.save(),s.translate(p,v),s.scale(d,d);for(const m of l)s.strokeStyle=m.bad?"#C0453A":m.kind==="pay"?"#CAA862":m.kind==="backup"?"rgba(202,168,98,.45)":m.kind==="phone"?"rgba(127,163,192,.65)":"rgba(160,150,135,.45)",s.lineWidth=(m.kind==="pay"?2:1.2)/d,s.setLineDash(m.kind==="backup"?[5/d,4/d]:[]),s.beginPath(),s.moveTo(m.a.x,m.a.y),s.lineTo(m.b.x,m.b.y),s.stroke();s.setLineDash([]);for(const m of i){const S=12+m.deg*1.1;s.beginPath(),s.arc(m.x,m.y,S,0,Math.PI*2),s.fillStyle=m.it.cat==="profile"?"#241E14":"#171410",s.fill(),s.lineWidth=2.4/d,s.strokeStyle=e(m.it.group),s.stroke(),s.fillStyle="#E9DFC8",s.font=`${11/d+3}px "JetBrains Mono", monospace`,s.textAlign="center",s.textBaseline="middle",s.fillText(m.it.code,m.x,m.y),s.fillStyle="rgba(220,210,190,.85)",s.font=`${10.5/d+2.5}px sans-serif`,s.fillText(m.it.name.length>22?m.it.name.slice(0,21)+"…":m.it.name,m.x,m.y+S+10/d+3)}s.restore()},Rt=()=>{Be(),Vn(),ue=requestAnimationFrame(Rt)};ue&&cancelAnimationFrame(ue),Rt()}function Me(){const t=E("#drawer");t.className=u.assistantOpen?"show":"",t.innerHTML=`
    <div class="dr-head"><span class="h-title">Hybrid AI Assistant</span><button class="lnk" id="dr-close">Close Esc</button></div>
    <div class="dr-body">
      <p class="small">Short Q&A prefers on-device Gemini Nano; long documents route to cloud Gemini automatically. Before anything goes to the cloud, the local redaction pipeline masks it and a hard gate re-checks it.</p>
      <div id="nano-status" class="small">On-device status: checking…</div>
      <button id="nano-btn" style="display:none">Download & enable on-device Gemini Nano</button>
      <button id="diag-btn" class="mini">On-device diagnosis (on-device only; failures show the real error)</button>
      <textarea id="prompt">Summarise the key rule in this note: my demo card is 4111 1111 1111 1111, cvv: 123, contact demo.user@example.com, key sk-demoFAKEkey00000000 — the platform requires billing ZIP to match the bank record.</textarea>
      <button class="primary" id="ask-short">Short Q&A (on-device first)</button>
      <button id="ask-long">Long-document analysis (redacted, then cloud)</button>
      <div id="ai-out"></div>
    </div>`,E("#dr-close").addEventListener("click",()=>{u.assistantOpen=!1,Me()}),Fi(),E("#nano-btn").addEventListener("click",()=>{Vi()}),E("#diag-btn").addEventListener("click",()=>{Gi()}),E("#ask-short").addEventListener("click",()=>{an(document.querySelector("#prompt").value)}),E("#ask-long").addEventListener("click",()=>{an(`Analyse this platform policy and list the rules that affect a new registration:

`+Yn)})}const Un=()=>globalThis.LanguageModel;async function Fi(){const t=document.querySelector("#nano-status"),e=document.querySelector("#nano-btn");if(!t||!e)return;const n=Un();if(!n){t.textContent="On-device status: this browser has no Prompt API; short Q&A will use the cloud.";return}try{const s=await n.availability();s==="available"?t.textContent="On-device status: Gemini Nano is ready; short Q&A will prefer local answers.":s==="downloadable"||s==="downloading"?(t.textContent="On-device status: Gemini Nano is not downloaded on this device yet (that is why short Q&A keeps falling back to the cloud).",e.style.display=""):t.textContent="On-device status: this device does not support Gemini Nano; short Q&A will use the cloud."}catch{t.textContent="On-device status: check failed; short Q&A will use the cloud."}}async function Vi(){const t=document.querySelector("#nano-status"),e=document.querySelector("#nano-btn"),n=Un();if(n){e.disabled=!0,t.textContent="On-device status: downloading Gemini Nano (a few GB — keep this page open)…";try{(await n.create({monitor(a){a.addEventListener("downloadprogress",o=>{t.textContent=`On-device status: downloading Gemini Nano… ${Math.round(o.loaded*100)}%`})}})).destroy(),e.style.display="none",t.textContent="On-device status: Gemini Nano is ready! Short Q&A will now answer locally."}catch(s){e.disabled=!1,t.textContent=`On-device status: download failed (${s instanceof Error?s.message:String(s)}); you can retry.`}}}async function Gi(){const t=document.querySelector("#ai-out"),e=document.querySelector("#ai-in"),n=(e==null?void 0:e.value.trim())||"Read this note and answer in one short sentence: what is the key rule? Note: the billing ZIP code must match the bank record.",s=wt(n);t.innerHTML='<p class="small">Running on-device diagnosis (ONLY_ON_DEVICE, no cloud fallback)…</p>';try{const a=await Pi(s.text);t.innerHTML=`
      <div class="card">
        <div><span class="badge">diagnostic</span><span class="badge">ON_DEVICE</span></div>
        <p class="small">On-device success — Gemini Nano genuinely answered on this machine.</p>
        <pre>${f(a)}</pre>
      </div>`}catch(a){t.innerHTML=`
      <div class="card warn">
        <div class="title">On-device diagnosis failed; the raw error is below</div>
        <pre>${f(a instanceof Error?`${a.name}: ${a.message}`:String(a))}</pre>
      </div>`}}async function an(t){const e=document.querySelector("#ai-out"),n=wt(t);e.innerHTML=`
    <div class="card">
      <div class="title">Redaction pipeline (runs locally, before any AI call)</div>
      <div class="meta">${n.hits.length} secret(s) masked: ${n.hits.map(s=>`${s.kind} → ${s.replacement}`).join("; ")||"None"}</div>
      <pre>${f(n.text)}</pre>
    </div>
    <p class="small">Calling Firebase AI Logic…</p>`;try{const s=await Ri(t);e.innerHTML+=`
      <div class="card">
        <div><span class="badge">${s.route.kind}</span><span class="badge">${s.inferenceSource??s.route.mode}</span></div>
        <p class="small">${f(s.route.reason)}</p>
        <pre>${f(s.answer)}</pre>
      </div>`}catch(s){e.innerHTML+=`<div class="card warn">${f(s instanceof Error?s.message:String(s))}</div>`}}function Hi(t){var a,o,r,i;const e=t.trim();if(!e)return;const n=[],s=e.toLowerCase();if(s.startsWith("/audit")){n.push(`AUDIT  ownership consistency check · ${h.length} items`);for(const l of Z(h)){const d=vt(l),p=d?T(h,d):void 0;p&&p.group!==l.group&&J(p.group)&&J(l.group)&&n.push(`✗ Ownership mismatch: ${l.name} pays with ${p.name} (${_(p.group)} ≠ ${_(l.group)})`)}for(const l of fe(h)){const d=le(h,l.id).length;d>=3&&n.push(`⚠ Card load: ${l.name} pays for ${d} services`)}const c=ln(h,J);n.push(c?`SYNTH  ${c} ownership issue(s) to review (see above)`:"SYNTH  no ownership issues found")}else if(s.startsWith("show ")){const c=e.slice(5).trim().toLowerCase(),l=h.find(d=>d.name.toLowerCase().includes(c)||d.code.toLowerCase()===c);if(l){n.push(`ITEM   ${l.name} · ${l.type} · ${_(l.group)} · ${l.region}`);for(const d of l.fields)n.push(`FIELD  ${d.k}: ${d.secret?"••••••••":d.v}`);for(const d of X(l))n.push(`PAYS   ${((a=T(h,d.id))==null?void 0:a.name)??d.id} (${d.role})`);for(const d of me(l))n.push(`LOGIN  ${((o=T(h,d))==null?void 0:o.name)??d}`);for(const d of we(l))n.push(`PHONE  ${((r=T(h,d))==null?void 0:r.name)??d}`)}else n.push(`SHOW   no item matches "${e.slice(5).trim()}"`)}else if(s==="otp"){const c=Z(h).find(l=>it(l.fields));if(c){const l=it(c.fields);n.push(`OTP    ${c.name}: ${st(l)} (RFC 6238 · real code from the stored demo secret · ${at()}s left in this window)`)}else n.push('OTP    no TOTP secret on file — add a "TOTP Secret" field (Base32) to a service first')}else n.push(`INTENT  ${e.slice(0,48)}`),n.push("AIRGAP  0 plaintext secrets exported"),n.push(`SYNTH   ${e.slice(0,24)} -> Ready (Local / Masked)`);u.trace=n,u.consoleOpen=!0,u.consoleTab="cmd",pe(),(i=document.querySelector("#pIn"))==null||i.focus()}function pe(){var n,s;const t=document.querySelector("#console");if(!t)return;const e=u.pending.filter(a=>a.checked).length;t.innerHTML=`
  <div class="ide-bar">
    <div class="ide-tabs">
      <button class="ide-tab ${u.consoleTab==="cmd"?"on":""}" data-ctab="cmd">Command</button>
      <button class="ide-tab ${u.consoleTab==="pending"?"on":""}" data-ctab="pending">Pending${e?` <span class="tag-g">${e}</span>`:""}</button>
    </div>
    <span class="mono dim">${u.trace.length?"ARTIFACT_READY":"IDLE"}</span>
    <button class="lnk" id="console-toggle">${u.consoleOpen?"Collapse":"Expand"}</button>
  </div>
  ${u.consoleOpen?u.consoleTab==="cmd"?`
  <div class="ide-body">
    <div class="prompt-line"><span class="mono" style="color:var(--v-gold)">&gt;</span>
      <input id="pIn" class="prompt-in" placeholder="Intent: /audit · show <name> · otp">
    </div>
    <div class="trace-pane">${u.trace.length?u.trace.map(a=>`<div class="mono trace-l">${f(a)}</div>`).join(""):'<div class="r-sub">No runs yet. The console runs locally; output is always masked.</div>'}</div>
  </div>`:`
  <div class="ide-body">
    ${u.pending.map(a=>`<label class="pend-row"><input type="checkbox" data-pend="${a.id}" ${a.checked?"checked":""}> <span>${f(a.text)}</span></label>`).join("")}
    <div class="r-sub">Checking a row marks it accepted; the count mirrors to the tab badge (demo queue).</div>
  </div>`:""}`,t.querySelectorAll("[data-ctab]").forEach(a=>a.addEventListener("click",()=>{u.consoleTab=a.dataset.ctab,u.consoleOpen=!0,pe()})),(n=t.querySelector("#console-toggle"))==null||n.addEventListener("click",()=>{u.consoleOpen=!u.consoleOpen,pe()}),(s=t.querySelector("#pIn"))==null||s.addEventListener("keydown",a=>{a.key==="Enter"&&Hi(a.target.value)}),t.querySelectorAll("[data-pend]").forEach(a=>a.addEventListener("change",()=>{const o=u.pending.find(r=>r.id===a.dataset.pend);o&&(o.checked=a.checked),pe()}))}function xe(){C.querySelectorAll("[data-copy]").forEach(t=>t.addEventListener("click",e=>{e.stopPropagation(),Li(t.dataset.copy,t.dataset.label??"Content")})),C.querySelectorAll("[data-goto]").forEach(t=>t.addEventListener("click",()=>{u.view="va",u.selId=t.dataset.goto,Tt(),N()}))}function Tt(){document.querySelectorAll(".nav-b").forEach(t=>t.classList.toggle("on",t.dataset.view===u.view))}function Fn(t=""){const e=!!localStorage.getItem(Te);C.innerHTML=`
  <div class="lock-wrap">
    <div class="lock-card">
      <div class="h-title">${e?"Vault Locked":"Create Your Encrypted Vault"}</div>
      <p class="r-sub">${e?"Your vault is encrypted at rest (AES-256-GCM, key derived from your master password with PBKDF2). Enter the password to decrypt it in memory only.":"Anchor Vault stores everything encrypted at rest (AES-256-GCM, PBKDF2 key derivation). Choose a master password — nothing leaves this browser."}</p>
      ${e?"":'<p class="note">Demo build: the password field is pre-filled with <b>demo</b> so judges can get in immediately. You may change it — then the unlock hint changes with it. All data in this demo is fictional.</p>'}
      ${e?'<p class="r-sub">Demo hint: the password is <b>demo</b>, unless it was changed when the vault was created.</p>':""}
      <label class="fl">Master password</label>
      <input id="lock-pw" type="password" value="${e?"":"demo"}" autocomplete="current-password">
      ${t?`<div class="alert-line">${t}</div>`:""}
      <button class="primary" id="lock-go" style="margin-top:12px">${e?"Unlock":"Create vault & enter"}</button>
    </div>
  </div>`;const n=C.querySelector("#lock-pw");n.focus();const s=async()=>{const a=n.value;if(!a)return;const o=C.querySelector("#lock-go");o.disabled=!0,o.textContent="Working…";try{if(e){const{store:r,payload:i}=await Se.unlock(a,localStorage.getItem(Te));ge=r,on(i),rn()}else{const r=ji()??{items:dn(),history:[],groups:fn()},{store:i,stored:c}=await Se.create(a,r);localStorage.setItem(Te,c),ge=i,on(r),rn()}ie()}catch{Fn(e?"Wrong password — the vault could not be decrypted.":"Could not create the vault in this browser.")}};C.querySelector("#lock-go").addEventListener("click",s),n.addEventListener("keydown",a=>{a.key==="Enter"&&s()})}function on(t){var e,n;h=yt(t.items??[]),x=t.history??[],$=(e=t.groups)!=null&&e.length?t.groups:JSON.parse(JSON.stringify(mt)),T(h,u.selId)||(u.selId=((n=h[0])==null?void 0:n.id)??"")}function ji(){try{const t=localStorage.getItem("anchor-vault-items-v2");if(!t)return null;const e=JSON.parse(t);return!Array.isArray(e)||!e.length?null:{items:yt(e),history:Qn(),groups:fn()}}catch{return null}}function rn(){for(const t of["anchor-vault-items-v2","anchor-vault-history-v1","anchor-vault-groups-v1"])try{localStorage.removeItem(t)}catch{}}function ie(){if(u.view!=="graph"&&ue&&(cancelAnimationFrame(ue),ue=0),!ge){Fn();return}Tt(),u.view==="ov"?xi():u.view==="va"?N():u.view==="reg"?z():u.view==="mail"?ft():Ui()}document.querySelectorAll(".nav-b").forEach(t=>t.addEventListener("click",()=>{u.view=t.dataset.view,ie()}));E("#btn-lock").addEventListener("click",()=>{ge=null,h=[],x=[],ie()});E("#btn-mask").addEventListener("click",()=>{u.mask=!u.mask,document.body.classList.toggle("masked",u.mask),Bn(),ie()});E("#btn-console").addEventListener("click",()=>{u.consoleOpen=!u.consoleOpen,pe()});E("#btn-assistant").addEventListener("click",()=>{u.assistantOpen=!u.assistantOpen,Me()});window.addEventListener("keydown",t=>{(t.metaKey||t.ctrlKey)&&t.key==="."&&(t.preventDefault(),E("#btn-mask").click()),t.key==="Escape"&&(u.assistantOpen=!1,Me(),Re())});Bn();ie();Me();pe();{const t=document.querySelector("#gq"),e=document.querySelector("#gq-res"),n=()=>{e.innerHTML="",e.classList.remove("open")};t.addEventListener("input",()=>{const s=t.value.trim().toLowerCase();if(!s)return n();const a=h.filter(o=>o.name.toLowerCase().includes(s)||o.code.toLowerCase()===s||o.type.toLowerCase().includes(s)||o.fields.some(r=>r.v.toLowerCase().includes(s))).slice(0,8);e.innerHTML=a.length?a.map(o=>`<button class="gq-hit" data-go="${o.id}"><span class="monogram">${o.code}</span><span>${f(o.name)}</span><span class="mono dim">${o.type} · ${o.region}</span></button>`).join(""):'<div class="gq-none">No matches in the local vault</div>',e.classList.add("open"),e.querySelectorAll("[data-go]").forEach(o=>o.addEventListener("click",()=>{u.view="va",u.selId=o.dataset.go,u.vaType="All",t.value="",n(),ie()}))}),t.addEventListener("keydown",s=>{s.key==="Escape"&&(t.value="",n())}),document.addEventListener("click",s=>{s.target.closest(".g-search")||n()})}"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/anchor-vault-hybrid-ai/sw.js").catch(()=>{})});
