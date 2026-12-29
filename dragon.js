const SerpaDragon=(()=>{
 const marker='Asistente · Dragoncito',wa='https://wa.me/message/EIVC7MHKZDDBK1';
 const defaults=(en=false)=>({
   bodyColor:'#24b9ac',goldColor:'#edb849',name:'',seconds:7,timing:2,frequency:'always',flight:true,motion:true,greet:true,
   morning:en?'Good morning':'Buenos días',afternoon:en?'Good afternoon':'Buenas tardes',night:en?'Good evening':'Buenas noches',
   message:en?'Can I help you find something?':'¿Te ayudo a buscar algo?',
   buttons:[
     {label:en?'Book a visit':'Agendar cita',url:wa},
     {label:en?'Prices':'Consultar precios',url:'#telemedicina'},
     {label:en?'Health guides':'Buscar guías',url:'#guias'},
     {label:en?'Meet the doctor':'Conocer al médico',url:'#consulta'}
   ],
   rules:[{words:'contacto, contactar, contactarme, contactarlos, contactar al doctor, llamar, cita, citas, turnos, turno, agendar, agenda, agendamiento, agendarme, reservar, reserva, whatsapp, whats app, teléfono, escribir, teleconsulta, consultar, contact, booking, book, appointment, phone, schedule',
    reply:en?'You can arrange your appointment directly on WhatsApp.':'Puedes coordinar tu cita directamente por WhatsApp.',
    label:en?'Book on WhatsApp':'Agendar por WhatsApp',url:wa}]
 });
 const safe=u=>{if(typeof u!=='string'||/[\s\\]/.test(u))return false;if(/^#[a-zA-Z0-9_-]+$/.test(u))return true;try{const a=new URL(u);return a.protocol==='https:'&&!a.username&&!a.password}catch{return false}};
 function read(data,en=false){
   try{
     const c=JSON.parse(data);
     if(!Array.isArray(c.rules)||!Array.isArray(c.buttons)||!Number.isFinite(c.seconds))throw Error();
     return {...defaults(en),...c,seconds:!c.timing&&c.seconds===3?7:c.seconds,rules:c.rules.filter(r=>safe(r.url)),buttons:c.buttons.filter(b=>safe(b.url))};
   }catch{return defaults(en)}
 }
 const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function match(c,input){
   const q=' '+normalize(input)+' ';
   let result=null,size=0;
   for(const r of c.rules)for(const term of r.words.split(/[,;\n]+/)){
     const key=normalize(term);
     if(key.length>size&&q.includes(' '+key+' ')){result=r;size=key.length}
   }
   return result;
 }
 function greeting(c,hour=new Date().getHours()){
   const salutation=c.greet?(hour<6||hour>=19?c.night:hour<12?c.morning:c.afternoon):'';
   return [salutation,c.name].filter(Boolean).join(' · ');
 }
 function link(item,preview=false,en=false){
   const a=document.createElement('a');a.textContent=item.label;
   if(!safe(item.url))return a;
   if(item.url.startsWith('#')&&!preview){
     a.href=(document.body.classList.contains('clinic')?'':'/consulta/'+(document.documentElement.lang==='en'?'en/':''))+item.url;
     a.onclick=()=>{document.querySelector('.finder[open]')?.close();document.querySelector('.search-helper')?.setAttribute('hidden','');const target=document.getElementById(item.url.slice(1));if(target?.matches('details'))target.open=true};
   }else{
     a.href=item.url.startsWith('#')?'/consulta/'+(en?'en/':'')+item.url:item.url;
     a.target='_blank';a.rel='noopener noreferrer';
   }
   return a;
 }
 function response(parent,rule,preview=false,en=false){
   if(rule.reply){
     const p=document.createElement('p');p.className='dragon-reply';p.textContent=rule.reply;parent.append(p);
   }
   const a=link(rule,preview,en);a.className='find-book';parent.append(a);
 }
 function draw(parent,c,open,hide,preview=false,en=false,hour){
   parent.replaceChildren();
   parent.className='search-helper'+(preview?' sample':'')+(c.flight?' fly':'')+(c.motion?' wave':'');
   const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el};
   const mascot=make('button','little-dragon');mascot.type='button';mascot.innerHTML=paintArt(c);mascot.onclick=open;
   mascot.setAttribute('aria-label',en?'Search':'Buscar');
   const ask=make('button','ask-search');ask.type='button';ask.onclick=open;
   const greet=greeting(c,hour);if(greet)ask.append(make('small','',greet));
   ask.append(make('span','',c.message));
   const dismiss=make('button','dismiss-dragon','×');dismiss.type='button';dismiss.setAttribute('aria-label',en?'Close':'Cerrar');dismiss.onclick=hide;
   const links=make('div','dragon-links');
   for(const item of c.buttons)links.append(link(item,preview,en));
   parent.append(mascot,ask,dismiss);
   if(links.childElementCount)parent.append(links);
 }
 function allowed(c,date=new Date()){
   const day=[date.getFullYear(),date.getMonth(),date.getDate()].join('-');
   try{
     if(c.frequency==='session')return !sessionStorage.getItem('serpa-dragon-25');
     if(c.frequency==='daily')return localStorage.getItem('serpa-dragon-day')!==day;
   }catch{}
   return c.frequency!=='off';
 }
 function remember(c,date=new Date()){
   try{
     if(c.frequency==='session')sessionStorage.setItem('serpa-dragon-25','1');
     if(c.frequency==='daily')localStorage.setItem('serpa-dragon-day',[date.getFullYear(),date.getMonth(),date.getDate()].join('-'));
   }catch{}
 }
 const art=`<svg aria-hidden="true" viewBox="0 0 104 108" fill="none" stroke="#852539" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="50" cy="99" rx="40" ry="5" fill="#114a4522" stroke="none"/>
      <path d="M48 89C10 114 -10 85 12 71Q4 81 16 83L13 78Q22 89 35 74" fill="#df2840"/>
      <path class="dragon-wing" d="M36 73Q21 46 6 53L9 74Q18 66 31 85Z" fill="#ffa88d"/><path d="M13 58L26 73"/>
      <path d="M41 52Q22 75 31 92Q51 103 72 91Q81 73 65 54" fill="#eb3545"/>
      <ellipse cx="54" cy="79" rx="14" ry="16" fill="#fff2ce"/>
      <path d="M32 91q-8 9 3 9h10q6-6-6-10m24 2q-7 8 3 8h10q4-9-8-10" fill="#ff6061"/>
      <g class="dragon-head">
      <path d="M30 27Q16 8 24 5L43 21M63 20L80 5Q86 12 76 29" fill="#f0c16a"/>
      <path d="M31 26Q3 14 13 37L24 46M78 23Q103 15 91 37L80 44" fill="#ff8574"/>
      <path d="M24 47Q14 17 49 15Q87 9 85 45Q91 66 54 66Q25 65 24 47" fill="#fa4954"/>
      <path fill-opacity="1" d="M36 19Q45 15 38 5Q52 5 55 13L55 6Q65 10 65 18" fill="#ed2037"/>
      <ellipse cx="56" cy="53" rx="24" ry="12" fill="#fff0db" stroke="none"/>
      <g class="dragon-eyes" fill="#411e30" stroke="none"><ellipse cx="39" cy="37" rx="7.3" ry="8.6"/><ellipse cx="71" cy="36" rx="7.3" ry="8.6"/><circle cx="40" cy="34" r="2.9" fill="white"/><circle cx="72" cy="33" r="2.9" fill="white"/><circle cx="36" cy="40" r="1.3" fill="white"/><circle cx="68" cy="39" r="1.3" fill="white"/></g>
      <path d="M51 54Q57 60 64 53M50 48h1m12 0h1"/><path d="M29 46h5m43-1h4" stroke="#ff9892" stroke-width="4"/></g>
      <path d="M34 69q-5 17 9 12l5-5q-2-6-10-5" fill="#ff6862"/>
      <g class="dragon-wave"><path d="M68 75Q80 86 93 66Q98 56 89 60Q84 51 82 67L72 65" fill="#ff6862"/></g>
      <path d="M56 72v12m-6-6h12" stroke="#38978c" stroke-width="4"/></svg>`;
 function paintArt(c){
   const d=defaults(),color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f;
   const body=color(c.bodyColor,d.bodyColor),gold=color(c.goldColor,d.goldColor);
   return art.replace(/#(?:df2840|eb3545|fa4954|ff6061|ff6862|ff8574)/g,body)
     .replace(/#(?:ed2037|f0c16a|ffa88d)/g,gold).replaceAll('#852539','#135954').replaceAll('#411e30','#103c40');
 }
 return {art,paintArt,marker,defaults,read,safe,greeting,match,link,response,draw,allowed,remember};
})();
