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



function previewUpload(event){
  const a=event.target.closest('a[href]');
  const pdf=a && a.origin===new URL(originSite).origin && /^\/archivo\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.pdf$/i.test(a.pathname);
  if(!pdf && (!a || a.origin!==new URL(originSite).origin || !/^\/archivo\/[^/]+\/[^/]+\.(img|png|jpe?g|webp|gif|avif)$/i.test(a.pathname)))return;
  event.preventDefault();
  const en=document.documentElement.lang==='en';
  const modal=document.createElement('dialog'), close=document.createElement('button');
  modal.style.cssText='position:fixed;inset:0;margin:auto;padding:0;border:0;border-radius:16px;background:#fff;width:fit-content;max-width:90vw;max-height:90dvh;overflow:auto';
  close.type='button';
  close.textContent=en?'Close ×':'Cerrar ×';
  close.style.cssText='display:block;margin:6px 10px 6px auto;padding:10px 16px;background:#006762;color:white;border:0;border-radius:24px;cursor:pointer';
  const label=a.querySelector('img')?.alt||a.textContent.trim()||(en?'Preview':'Vista previa');
  modal.setAttribute('aria-label',label);
  modal.append(close);
  const stop=new AbortController();
  close.onclick=()=>modal.close();
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  };
  modal.onclose=()=>{stop.abort();modal.remove()};
  document.body.append(modal);
  modal.showModal();
  const status=document.createElement('p');
  status.style.padding='1rem';
  status.setAttribute('role','status');
  status.textContent=en?'Loading…':'Cargando…';
  modal.append(status);
  const fail=()=>{status.textContent=en?'Unable to display the file.':'No se pudo mostrar el archivo.'};

  if(pdf){
    const path='documentos'+a.pathname;
    const pane=document.createElement('div');
    pane.style.cssText='width:min(90vw,960px);height:74dvh;overflow:auto;background:#eeeae2;overscroll-behavior:contain';
    pane.tabIndex=0;
    pane.append(status);
    modal.append(pane);
    let task,scale=1;
    const options={signal:stop.signal};
    stop.signal.addEventListener('abort',()=>task?.destroy());
    (async()=>{
      const lib=await import('/consulta/vendor/pdf.min.mjs');
      lib.GlobalWorkerOptions.workerSrc='/consulta/vendor/pdf.worker.min.mjs?v=41038';
      {
        const res=await fetch("/consulta/"+path,{...options,cache:"no-store"});
        if(res.status===404){
          status.textContent=en?'This PDF is being synced. Please try again later.':'El PDF está pendiente de sincronización. Vuelva a intentarlo más tarde.';
          return;
        }
        if(!res.ok)throw Error();
        const data=new Uint8Array(await res.arrayBuffer());
        if(String.fromCharCode(...data.slice(0,5))!=='%PDF-')throw Error();
        if(stop.signal.aborted)return;
        task=lib.getDocument({data,isEvalSupported:false});
        const doc=await task.promise;
        const zoom=document.createElement('button');
        zoom.type='button';
        zoom.style.cssText=close.style.cssText+';float:left;margin-left:10px';
        zoom.textContent=en?'Zoom in':'Ampliar';
        zoom.onclick=()=>{
          scale=scale===1?2:1;
          pane.querySelectorAll('canvas').forEach(c=>c.style.width=scale*100+'%');
          zoom.textContent=scale===1?(en?'Zoom in':'Ampliar'):(en?'Fit':'Ajustar');
        };
        close.before(zoom);
        for(let n=1;n<=doc.numPages;n++){
          const page=await doc.getPage(n);
          const viewport=page.getViewport({scale:Math.min(2000/page.getViewport({scale:1}).width,3000/page.getViewport({scale:1}).height)});
          const canvas=document.createElement('canvas');
          canvas.width=viewport.width;canvas.height=viewport.height;
          canvas.style.cssText='display:block;margin-bottom:8px;width:'+scale*100+'%';
          canvas.setAttribute('aria-label',label+' · '+n+'/'+doc.numPages);
          await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
          pane.insertBefore(canvas,status);
          page.cleanup();
        }
        status.remove();
        return;
      }
    })().catch(fail);
    return;
  }
  const image=new Image();
  image.alt=label;
  image.style.cssText='display:block;max-width:90vw;max-height:74dvh;object-fit:contain';
  image.onload=()=>status.replaceWith(image);
  image.onerror=fail;
  image.src=a.href;
}
document.addEventListener('click',previewUpload);
