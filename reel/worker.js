/* House of Flames commercials: the films at /reel/, and the floating player added to the site, Flame City (PC browser, phone, headset), FLX Marketplace, Flingo, the app and the PC page.
   It only adds one line to scripts and pages that already exist. It has routes of its own and changes nobody else's. To take it out, delete its routes. */
const NEXT={'/partners/door.js':'PARTNERS','/air/air.js':'AIR','/air/fix.js':'AIR','/flingo/ride.js':'FLINGO','/vr/star.js':'VR','/flx/':'FLX','/flingo/':'FLINGO','/app/':'APP'};
const SRC='/reel/reel.js?v=2efaccd3',ADD=`\n;(()=>{if(self.HOFREEL||document.getElementById('hofrs'))return;const s=document.createElement('script');s.id='hofrs';s.async=true;s.src='${SRC}';document.head.append(s)})();`;
const strip=(h,x)=>{for(const k of x)h.delete(k);return h};
export default{async fetch(q,env,ctx){const u=new URL(q.url),p=u.pathname,n=NEXT[p];
 if(n){const h=strip(new Headers(q.headers),['if-none-match','if-modified-since','range']);const r=await env[n].fetch(new Request(q.url,{method:q.method,headers:h,body:/^(GET|HEAD)$/.test(q.method)?undefined:q.body,redirect:'manual'}));if(q.method!=='GET'||r.status!==200)return r;
  try{const ty=r.headers.get('content-type')||'';if(p.endsWith('.js')){if(!/javascript/.test(ty))return r;return new Response(await r.text()+ADD,{status:200,headers:strip(new Headers(r.headers),['etag','content-length','content-encoding'])})}
  if(!/text\/html/.test(ty))return r;const o=new Response(r.body,{status:200,headers:strip(new Headers(r.headers),['etag','content-length'])});return new HTMLRewriter().on('body',{element(e){e.append(`<script id="hofrs" src="${SRC}" async></script>`,{html:true})}}).transform(o)}catch(e){return r}}
 if(!/^(GET|HEAD)$/.test(q.method))return new Response('Not allowed',{status:405});
 if(p==='/reel')return Response.redirect(u.origin+'/reel/',301);
 const a=await env.ASSETS.fetch(new Request(u.origin+(p==='/reel/'?'/reel/index.html':p),{method:'GET'}));if(!a.ok)return new Response('Not found',{status:404});
 const h=strip(new Headers(a.headers),['etag','content-length']);h.set('x-content-type-options','nosniff');h.set('cache-control',/\.(mp4|jpg)$/.test(p)?'public, max-age=604800':p.endsWith('.js')&&u.searchParams.has('v')?'public, max-age=86400':'no-cache');
 if(!p.endsWith('.mp4'))return new Response(q.method==='HEAD'?null:a.body,{headers:h});
 h.set('content-type','video/mp4');h.set('accept-ranges','bytes');const b=await a.arrayBuffer(),N=b.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range')||'');
 if(!m||(!m[1]&&!m[2])){h.set('content-length',String(N));return new Response(q.method==='HEAD'?null:b,{headers:h})}
 const s=m[1]?+m[1]:Math.max(0,N-+m[2]),e=m[1]&&m[2]?Math.min(+m[2],N-1):N-1;if(s>=N||e<s)return new Response(null,{status:416,headers:{'content-range':'bytes */'+N}});
 h.set('content-range',`bytes ${s}-${e}/${N}`);h.set('content-length',String(e-s+1));return new Response(b.slice(s,e+1),{status:206,headers:h})}};
