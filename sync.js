const originSite="https://elian-serpa-salud.heroicgate32.chatgpt.site";
function mapUrl(raw,base,attr){
 if(!raw||raw.startsWith('#')||/^(mailto:|tel:|data:)/i.test(raw))return raw;
 const url=new URL(raw,base);
 if(url.origin!==new URL(base).origin)return raw;
 if(attr==='src'||/^\/(archivo|guia)\//.test(url.pathname)||/\.(jpg|png|pdf)$/.test(url.pathname))return url.href;
 return '/consulta'+url.pathname+url.search+url.hash;
}
const guideHome=document.querySelector('link[href*="guide-search.css"]')?(document.documentElement.lang==='en'?'/en/':'/'):null;
const guideSource=guideHome?fetch(originSite+guideHome,{credentials:'omit',signal:AbortSignal.timeout(3500)}).then(r=>{if(!r.ok)throw Error();return r.text()}).catch(()=>fetch('/consulta'+guideHome).then(r=>r.text())).catch(()=>''):null;
async function refresh(){
 const base=originSite+location.pathname.replace(/^\/consulta/,'').replace(/index\.html$/,'');
 try{
 const response=await fetch(base,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(4500)});
 if(!response.ok)throw Error();
 const doc=new DOMParser().parseFromString(await response.text(),'text/html');
 if(!doc.querySelector('main')||!doc.querySelector('.languages')||doc.documentElement.lang!==document.documentElement.lang)throw Error();
 doc.querySelectorAll('script,iframe,object,embed,base').forEach(x=>x.remove());
 for(const el of doc.body.querySelectorAll('[src],[href],[data-destination]')){
   for(const a of ['src','href','data-destination'])if(el.hasAttribute(a))el.setAttribute(a,mapUrl(el.getAttribute(a),base,a));
 }
 for(const style of doc.head.querySelectorAll('style'))if(style.textContent.startsWith(':root{'))document.head.append(style);
 for(const row of doc.querySelectorAll('.office-extras [data-piece]'))if(row.querySelector('summary,strong')?.textContent==='Asistente · Dragoncito')row.hidden=true;
 // Keep uploads inside the page while the viewer script initializes.
 document.addEventListener('click',function pendingUpload(e){
   if(typeof previewUpload==='function'){
     document.removeEventListener('click',pendingUpload,true);
     return;
   }
   const a=e.target.closest('a[href]');
   if(!a||a.origin!==originSite||!/^\/archivo\/[^/]+\/[^/]+\.(pdf|img|png|jpe?g|gif|webp|avif)$/i.test(a.pathname))return;
   e.preventDefault();
   document.addEventListener('siteReady',()=>{
     if(typeof previewUpload==='function')previewUpload({target:a,preventDefault(){}});
   },{once:true});
 },true);
 document.body.replaceWith(doc.body);
 }catch{console.info('Mostrando la versión de respaldo.')}
 if(guideHome){
   const doc=new DOMParser().parseFromString((await guideSource).replace(/<img\b[^>]*>/gi,''),'text/html');
   for(const a of doc.querySelectorAll('a.guide-card[href]')){
     if(!a.getAttribute('href').startsWith('/consulta/'))a.href=mapUrl(a.getAttribute('href'),originSite+guideHome,'href');
   }
   window.guideIndex=doc;
 }
 for(const file of ['site.js',...((document.body.classList.contains('clinic')||document.querySelector('link[href*="guide-search.css"]'))?[...(typeof SerpaDragon==='undefined'?['dragon.js']:[]),'clinic.js']:[])]){
 await new Promise(done=>{const script=document.createElement('script');script.src='/consulta/'+file+'?v=28';script.onload=script.onerror=done;document.head.append(script)});
 }
 document.dispatchEvent(new Event('siteReady'));
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
if(document.body.classList.contains('clinic')&&typeof SerpaDragon!=='undefined'){
 let c=SerpaDragon.defaults();
 try{Object.assign(c,JSON.parse(localStorage.getItem('dragon-flight26')))}catch{}
 if(c.flight&&SerpaDragon.allowed(c)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const bird=document.createElement('div');
   bird.className='arrival26'+(c.motion?' lively26':'');
   bird.innerHTML=SerpaDragon.paintArt(c);
   bird.setAttribute('aria-hidden','true');
   document.documentElement.append(bird);
 }
}
refresh();