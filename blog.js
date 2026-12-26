'use strict';
const q=(v,root=document)=>root.querySelector(v),qa=v=>Array.from(document.querySelectorAll(v));
let bookmarks = new Set();
function restore(){try{bookmarks=new Set(JSON.parse(localStorage.getItem('nad-v1')||'[]'))}catch{}update()}
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
qa('[data-limit]').forEach(n=>{if(n.dataset.limit<today)n.textContent='Convocatoria archivada · comprobar vigencia'});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function update(){
 const term=norm(q('#buscar')?.value?.trim()||'');
 let count=0;
 qa('[data-key]').forEach(ar=>{
   const active=bookmarks.has(ar.dataset.key),btn=q('button.mark',ar);
   if(btn){
    btn.setAttribute('aria-pressed',String(active));btn.title=active?'Quitar de guardados':'Guardar lectura';btn.setAttribute('aria-label',btn.title);
   }
   if(ar.closest('#catalogo')){
    ar.hidden=(!!q('#favoritos')&&!active)||!norm(ar.innerTextForSearch||(ar.innerTextForSearch=ar.textContent+' '+ar.dataset.key)).includes(term);
    if(!ar.hidden)count++;
   }
 });
 qa('.daygroup').forEach(day=>day.hidden=!q('[data-key]:not([hidden])',day));
 let nothing=q('#sin-resultados');if(nothing)nothing.hidden=count!==0;
}
document.addEventListener('click',e=>{
 const mark=e.target.closest('button.mark');
 if(mark){
   const key=mark.closest('[data-key]').dataset.key;
   bookmarks.has(key)?bookmarks.delete(key):bookmarks.add(key);
   try{localStorage.setItem('nad-v1',JSON.stringify([...bookmarks]))}catch{mark.title='Solo durante esta visita'}
   update();
 }
 if(e.target.closest('.print'))window.print();
});
q('#buscar')?.addEventListener('input',update);
window.addEventListener('pageshow',restore);
window.addEventListener('storage',e=>{if(!e.key||e.key==='nad-v1')restore()});
restore();
