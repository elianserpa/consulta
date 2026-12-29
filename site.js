const program = document.querySelector('#programa');
document.querySelector('[data-program]')?.addEventListener('click', () => program.showModal());

const checks = [...document.querySelectorAll('.checklist input')];
const count = document.querySelector('[data-count]');
for (const check of checks) {
  check.addEventListener('change', () => {
    count.textContent = `${checks.filter(item => item.checked).length} de ${checks.length} confirmados`;
  });
}

const scenes = [...document.querySelectorAll('.scene')];
const controlGroup = document.querySelector('.scene-controls');
if (controlGroup) {
  const controls = [...controlGroup.querySelectorAll('button')];
  controlGroup.hidden = false;
  for (const control of controls) {
    control.addEventListener('click', () => {
      const selected = Number(control.dataset.scene);
      scenes.forEach((scene, index) => scene.classList.toggle('active', index === selected));
      controls.forEach((item, index) => item.setAttribute('aria-pressed', String(index === selected)));
    });
  }
}

document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
});
document.addEventListener('siteReady',()=>{
  for(const item of document.querySelectorAll('[data-destination]')){
    const href=item.dataset.destination;
    if(item.classList.contains('photo')){
      const block=document.querySelector(item.dataset.image==='image-portada'?'.strip':'#servicios');
      if(block){
        const a=document.createElement('a');a.href=href;a.textContent='Ver enlace de la imagen';a.className='button outline';block.append(a);
        block.parentElement.addEventListener('click',e=>{if(e.target===block.parentElement)location.assign(href)});
      }
      continue;
    }
    if(item.matches('.social-links span')){item.closest('a').href=href;continue}
    if(item.matches('a')){item.href=href;item.removeAttribute('target');continue}
    if(item.matches('button')){
      const a=document.createElement('a');a.className=item.className;if(item.id)a.id=item.id;a.hidden=item.hidden;a.href=href;a.textContent=item.textContent;item.replaceWith(a);continue;
    }
    if(item.closest('a')){
      item.removeAttribute('aria-hidden');item.tabIndex=0;item.setAttribute('role','link');item.setAttribute('aria-label','Abrir enlace de la imagen');
      const go=e=>{e.preventDefault();e.stopPropagation();location.assign(href)};
      item.onclick=go;item.onkeydown=e=>{if(e.key==='Enter')go(e)};
    }else{
      const a=document.createElement('a');a.href=href;a.setAttribute('aria-label',item.alt||(document.documentElement.lang==='en'?'Open image link':'Abrir enlace de imagen'));item.before(a);a.append(item);
    }
  }
});

function arrangeContents(section,parent,originals,extras,anchor=null){
 if(!parent)return;
 const orders=JSON.parse(decodeURIComponent(document.body.dataset.layout||'%7B%7D'));
 const order=orders[section];
 if(!order?.length)return;
 const items=new Map(originals.map((node,i)=>['o'+i,node]));
 for(const node of extras)items.set(node.dataset.piece,node);
 const ranked=order.filter(key=>items.has(key));
 const more=[...items.keys()].filter(key=>!ranked.includes(key));
 const sequence=['Carrusel','Publicaciones'].includes(section)?more.concat(ranked):ranked.concat(more);
 const fragment=document.createDocumentFragment();
 for(const id of sequence){
  const node=items.get(id);
  if(Array.isArray(node))fragment.append(...node);else fragment.append(node);
 }
 parent.insertBefore(fragment,anchor);
}
function arrangeSection(section,parent,selector){
 if(parent)arrangeContents(section,parent,[...parent.querySelectorAll(selector)],parent.querySelectorAll(':scope > [data-piece]'));
}
if(document.body.dataset.layout){
 const article=document.querySelector('main .article article');
 if(article){
  const topic=[...article.querySelectorAll(':scope > .topic')];
  const section=Object.keys(JSON.parse(decodeURIComponent(document.body.dataset.layout)))[0];
  arrangeContents(section,article,topic,article.querySelectorAll(':scope > [data-piece]'),topic.at(-1)?.nextElementSibling?.hasAttribute('data-piece')?null:topic.at(-1)?.nextElementSibling||null);
 }
 arrangeSection('Carrusel',document.querySelector('.guide-grid'),':scope > a:not([data-piece])');
 arrangeSection('Publicaciones',document.querySelector('.publication-grid'),':scope > :not([data-piece])');
 arrangeSection('Perfil profesional',document.querySelector('.profile-grid > div'),':scope > p');
 arrangeSection('Datos de consulta',document.querySelector('.strip'),':scope > div:not([data-piece])');
 arrangeSection('Portada',document.querySelector('.intro'),':scope > p,:scope > .actions');
 arrangeSection('Pie de página',document.querySelector('.foot'),':scope > div:not([data-piece]),:scope > small');
 const contact=document.querySelector('#contacto dl');
 if(contact)arrangeContents('Contacto',contact,[...contact.querySelectorAll(':scope > dt')].map(dt=>[dt,dt.nextElementSibling]),contact.querySelectorAll(':scope > [data-piece]'));
 const dialog=document.querySelector('#programa');
 if(dialog){
  const groups=[];
  for(const el of dialog.querySelectorAll(':scope > :not(form,h2,[data-piece])')){
   if(el.matches('h3,h4,.program-price,.program-warning')||!groups.length)groups.push([]);
   groups.at(-1).push(el);
  }
  arrangeContents('Programa de peso',dialog,groups,dialog.querySelectorAll(':scope > [data-piece]'));
 }
}
