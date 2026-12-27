import fs from 'node:fs';
import {validate,summary} from './validar.mjs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const page=(f,s)=>{let path=join('public',f);fs.mkdirSync(dirname(path),{recursive:true});fs.writeFileSync(path,s)};
const e=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=new URL(process.env.BLOG_URL||process.env.URL||'https://example.invalid/');
if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash)throw Error('Configura el origen HTTPS del blog.');
base.pathname=base.pathname.replace(/\/+$/,'')+'/';
const url=s=>new URL(s,base).href;
const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'Europe/Madrid'});
const ico=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>';
const cat={novedad:'Novedad',clasico:'Clásico',formacion:'Formación'};
const labels={novedad:'Novedades',clasico:'Clásicos',formacion:'Formación',archivo:'Archivo',guardados:'Guardados'};
const routes={portada:'',novedad:'novedades/',clasico:'clasicos/',formacion:'formacion/',archivo:'archivo/',guardados:'guardados/',buscar:'archivo/#buscar',metodo:'criterios/'};
let template=read('plantilla.html').replace('<style>/*STYLE*/</style>','<link rel="stylesheet" href="ROOTestilo.css"><link rel="alternate" type="application/rss+xml" title="Neuro al Día" href="ROOTfeed.xml">').replace(/<noscript>.*?<\/noscript><script>.*?<\/script>/,'<script defer src="ROOTblog.js"></script>').replace('<span>Síntesis elaboradas con IA</span>','<a href="ROOTfeed.xml">RSS</a><span>Síntesis elaboradas con IA</span>');
function render(path,title,desc,body,section,cover='cerebro.jpg'){
 const root='../'.repeat(path.split('/').filter(Boolean).length)||'./';
 const tags='<title>'+e(title)+(title==='Neuro al Día'?'':' | Neuro al Día')+'</title><meta name="description" content="'+e(desc)+'"><link rel="canonical" href="'+e(url(path))+'"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="Neuro al Día"><meta property="og:type" content="'+(path.startsWith('lecturas/')?'article':'website')+'"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(desc)+'"><meta property="og:url" content="'+e(url(path))+'"><meta property="og:image" content="'+e(url('imagenes/'+cover))+'">';
 let shell=template.replace(/href="#(portada|novedad|clasico|formacion|archivo|guardados|buscar|metodo)"/g,(_,s)=>'href="ROOT'+routes[s]+'"'+(s===section?' aria-current="page"':'')).replace(/<title>.*?<\/title>/,()=>tags).replace(/<p role="status">.*?<\/p>/,()=>body).replaceAll('ROOT',root);
 page(path+'index.html',shell);
}
const datasets=fs.readdirSync('ediciones').filter(f=>f.endsWith('.json')).sort().reverse();
if(!datasets.length)throw Error('Sin ediciones');
const keys=new Set(),slugs=new Set(),entries=[],history=new Map();
for(const f of datasets){
 let edition=JSON.parse(read('ediciones/'+f)),problem=validate(edition);
 if(problem||f!==edition.date+'.json')throw Error(f+' '+(problem||'Fecha incorrecta'));
 let group=[];
 for(const p of edition.posts){
  if(keys.has(p.key)||slugs.has(p.slug)||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug||''))throw Error('Clave o enlace duplicado o ausente en '+f);
  if(p.image&&(!/^[a-z0-9-]+\.(jpg|webp|png)$/.test(p.image)||!fs.existsSync('imagenes/'+p.image)))throw Error('Imagen no válida');
  keys.add(p.key);slugs.add(p.slug);
  let entry={...p,...summary(p,edition.date)};entries.push(entry);group.push(entry);
 }
 history.set(edition.date,group);
}
const post=p=>'lecturas/'+p.slug+'/';
const datePath=d=>'ediciones/'+d+'/';
const title=(p,tag='h2')=>'<'+tag+'><a class="open" href="ROOT'+post(p)+'">'+e(p.title)+'</a></'+tag+'>';
const mark='<button type="button" class="mark" aria-label="Guardar lectura" aria-pressed="false">'+ico('bookmark')+'</button>';
const meta=p=>'<div class="line"><div class="meta"><span class="tag '+p.kind+'">'+cat[p.kind]+'</span><span>'+e(p.topic)+'</span></div>'+mark+'</div>';
const info=p=>'<div class="info"><span>'+e(p.byline)+'</span><span>'+ico('clock')+p.minutes+' min</span></div>';
const status=p=>p.status?'<p class="status" data-limit="'+e(p.until)+'">'+e(p.status)+'</p>':'';
const row=p=>'<article class="row" data-key="'+e(p.key)+'">'+meta(p)+title(p)+'<p class="lead">'+e(p.lead)+'</p>'+status(p)+info(p)+'</article>';
const course=p=>'<article class="course" data-key="'+e(p.key)+'"><small>'+e(p.byline)+'</small>'+mark+title(p,'h3')+'<div class="detail">'+e(p.format)+' · '+e(p.cost)+'</div>'+status(p)+'</article>';
const chart=c=>'<figure><h3>'+e(c.title)+'</h3>'+c.rows.map(r=>'<div class="metric"><span>'+e(r[0])+'</span><b>'+r[1].toLocaleString('es-ES')+' %</b></div><div class="track"><div style="width:'+r[1]+'%"></div></div>').join('')+'<figcaption>'+e(c.caption)+'</figcaption></figure>';
const dates=Array.from(history.keys());
const sectionName={novedad:'Investigación reciente',clasico:'Ensayos que cambiaron la práctica',formacion:'Agenda formativa'};
const sectionDesc={novedad:'Estudios originales y lectura crítica de la evidencia.',clasico:'Trabajos esenciales, su contexto y lo que sabemos hoy.',formacion:'Cursos y convocatorias comprobados en sus fuentes oficiales.'};
const magazineCard=p=>'<article class="row mag-card '+p.kind+'" data-key="'+e(p.key)+'">'+meta(p)+title(p)+'<p class="lead">'+e(p.lead)+'</p>'+status(p)+(p.kind==='formacion'?'<p class="detail">'+e(p.format)+'</p>':'')+info(p)+'</article>';
const magazineSection=(kind,items)=>items.length?'<section class="mag-section" id="'+kind+'"><div class="section-head"><div><p class="section-kicker">'+cat[kind]+'</p><h2>'+sectionName[kind]+'</h2><p class="section-desc">'+sectionDesc[kind]+'</p></div><a href="ROOT'+routes[kind]+'">Ver todas <span aria-hidden="true">→</span></a></div><div class="mag-grid">'+items.map(magazineCard).join('')+'</div></section>':'';
for(const [d,group] of history){
 let p=group[0],i=dates.indexOf(d),editionNo=dates.length-i;
 let top='<div class="dateline"><div><span class="issue">EDICIÓN '+String(editionNo).padStart(2,'0')+'</span><time datetime="'+d+'">'+fmt(d)+'</time></div><div class="dates">'+(i+1<dates.length?'<a href="ROOT'+datePath(dates[i+1])+'">← Anterior</a>':'')+(i>0?'<a href="ROOT'+datePath(dates[i-1])+'">Siguiente →</a>':'')+'<span>'+group.length+' lecturas</span></div></div>';
 let hero='<article class="hero" data-key="'+e(p.key)+'"><div class="intro"><p class="cover-kicker">En portada</p>'+meta(p)+title(p,'h1')+'<p class="lead">'+e(p.lead)+'</p>'+info(p)+'<span class="read" aria-hidden="true">Leer análisis →</span></div><div class="hero-visual"><div class="art"><img src="ROOTimagenes/'+e(p.image||'cerebro.jpg')+'" width="1536" height="1024" alt="'+e(p.alt||'Ilustración conceptual de un cerebro')+'"></div><p class="hero-credit">'+e(p.credit||'Ilustración editorial conceptual generada con IA')+'</p></div></article>';
 let kinds=['novedad','clasico','formacion'];
 let contents='<nav class="issue-nav" aria-label="En esta edición"><span>En esta edición</span>'+kinds.filter(k=>group.some(t=>t.kind===k)).map(k=>'<a href="#'+k+'">'+labels[k]+' <b>'+group.filter(t=>t.kind===k).length+'</b></a>').join('')+'</nav>';
 let parts=kinds.map(k=>magazineSection(k,group.slice(1).filter(t=>t.kind===k))).join('');
 if(group.filter(t=>t.kind==='novedad').length===1 && p.kind==='novedad')contents=contents.replace('<a href="#novedad">','<a href="#main">');
 if(group.filter(t=>t.kind==='clasico').length===1 && p.kind==='clasico')contents=contents.replace('<a href="#clasico">','<a href="#main">');
 let earlier=i+1<dates.length?'<section class="previous-issue"><div class="section-head"><div><p class="section-kicker">Hemeroteca</p><h2>Edición anterior</h2><p class="section-desc">'+fmt(dates[i+1])+'</p></div><a href="ROOT'+datePath(dates[i+1])+'">Abrir edición →</a></div><div class="previous-grid">'+history.get(dates[i+1]).slice(0,3).map(t=>'<div><p class="mini-topic">'+e(t.topic)+'</p>'+title(t,'h3').replace('class="open" ','')+'</div>').join('')+'</div></section>':'';
 if(i===0)render('','Neuro al Día','Revista digital de neurología: lectura crítica de investigación original, clásicos y formación.',top+hero+contents+parts+earlier,'portada',p.image);
 render(datePath(d),'Edición del '+fmt(d),p.lead,top+hero+contents+parts,'archivo',p.image);
}
for (const p of entries){
 const article='<article class="reading" data-key="'+e(p.key)+'"><div class="return"><a href="ROOT">Portada</a><a href="ROOT'+datePath(p.date)+'">Edición del '+fmt(p.date)+'</a></div>'+meta(p)+'<h1>'+e(p.title)+'</h1><p class="dek">'+e(p.lead)+'</p>'+info(p)+'<p class="access"><b>Fuentes consultadas</b> · '+e(p.access)+'</p>'+
 (p.image?'<img class="article-cover" src="ROOTimagenes/'+p.image+'" alt="'+e(p.alt||'Ilustración editorial de Neuro al Día')+'"><p class="credit">'+e(p.credit||'Ilustración conceptual generada con IA')+'</p>':'')+
 (p.kind==='formacion'?'<div class="course-info">'+e(p.format)+' · '+e(p.cost)+status(p)+'</div>':'')+
 p.sections.map((s,i)=>'<h2>'+e(s[0])+'</h2>'+s.slice(1).map(t=>'<p>'+e(t)+'</p>').join('')+(i===1&&p.chart?chart(p.chart):'')).join('')+
 '<section class="imp"><h2>'+(p.kind==='formacion'?'Antes de inscribirte':'Implicaciones clínicas')+'</h2><p>'+e(p.take)+'</p></section>'+
 '<section class="refs"><h2>'+(p.kind==='formacion'?'Información oficial':'Referencias')+'</h2><ol>'+p.refs.map(r=>'<li><a href="'+e(r[1])+'" target="_blank" rel="noopener noreferrer">'+e(r[0])+'</a></li>').join('')+'</ol></section>'+
 '<p class="access">Publicado el '+fmt(p.date)+'. Síntesis elaborada con IA sin revisión humana previa. Comprueba los originales antes de tomar decisiones clínicas. <a href="ROOTcriterios/">Criterios editoriales</a></p>'+
 '<div class="return"><a href="ROOT'+datePath(p.date)+'">Otras lecturas de esta edición</a><button type="button" class="print">Imprimir</button></div></article>';
 render(post(p),p.title,p.lead,article,p.kind,p.image);
}
for(const [k,label] of Object.entries(labels)){
 const all=k==='archivo'||k==='guardados';
 const list=Array.from(history).map(([d,group])=>{
 let items=all?group:group.filter(p=>p.kind===k);
 return items.length?'<div class="daygroup"><a class="date-link" href="ROOT'+datePath(d)+'">'+fmt(d)+'</a>'+items.map(row).join('')+'</div>':'';
 }).join('');
 const body='<section class="listing"><h1>'+label+'</h1>'+(k==='guardados'?'<p id="favoritos">Tus lecturas se guardan en este navegador.</p>':'')+(k==='formacion'?'<p>Consulta la convocatoria oficial antes de inscribirte. Los plazos pueden cambiar.</p>':'')+'<label class="filter">'+ico('search')+'<input type="search" aria-label="Buscar por tema, título, revista o DOI" id="buscar" placeholder="Tema, título, revista o DOI…" autocomplete="off"></label><div id="catalogo">'+list+'</div><p id="sin-resultados" class="none" hidden>No hay lecturas que mostrar. <a href="ROOT">Ver portada</a></p></section>';
 render(routes[k],label,label+' de Neuro al Día',body,k);
}
render(routes.metodo,'Criterios editoriales','Fuentes, selección de contenidos y límites de la interpretación.','<article class="reading"><div class="return"><a href="ROOT">Portada</a></div><h1>Criterios editoriales</h1><p>Neuro al Día es una revista digital de formación continuada para profesionales de neurología. Las síntesis se elaboran con inteligencia artificial y se publican sin revisión humana previa. Pueden contener errores. Consulta los originales antes de aplicar un hallazgo a la práctica clínica.</p><h2>Cómo se seleccionan los trabajos</h2><p>La selección combina investigaciones originales recientes con ensayos y estudios clásicos de impacto clínico. Se consultan PubMed y las revistas de origen. Se trata de una selección editorial, sin pretensión de revisión sistemática.</p><h2>Lectura crítica</h2><p>Cada entrada señala los materiales consultados. Si solo se dispone del resumen, la interpretación se limita a ese contenido. Se distinguen los resultados de la interpretación y se contrastan con otros trabajos. Las ilustraciones son conceptuales. Los gráficos indican la procedencia de las cifras.</p><h2>Formación</h2><p>La información procede de convocatorias oficiales y se fecha al publicarla. Las fichas anteriores se conservan para consulta y pueden haber perdido vigencia. El blog no gestiona matrículas.</p><h2>Datos de lectura</h2><p>El buscador y los marcadores funcionan en tu navegador. No se requieren cuentas para leer la web.</p></article>','metodo');
page('feed.xml','<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Neuro al Día</title><link>'+e(base.href)+'</link><language>es-ES</language><description>Lecturas críticas y formación en neurología</description>'+entries.slice(0,40).map(p=>'<item><title>'+e(p.title)+'</title><link>'+e(url(post(p)))+'</link><guid>'+e(url(post(p)))+'</guid><pubDate>'+new Date(p.date+'T00:00:00Z').toUTCString()+'</pubDate><description>'+e(p.lead)+'</description><category>'+cat[p.kind]+'</category></item>').join('')+'</channel></rss>');
page('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','archivo/','novedades/','clasicos/','formacion/','criterios/',...dates.map(datePath),...entries.map(post)].map(s=>'<url><loc>'+e(url(s))+'</loc></url>').join('')+'</urlset>');
page('robots.txt','User-agent: *\nAllow: /\nSitemap: '+url('sitemap.xml')+'\n');
for(const f of ['estilo.css','blog.js'])page(f,read(f));
for(const f of new Set(['cerebro.jpg',...entries.map(v=>v.image).filter(Boolean)]))page('imagenes/'+f,fs.readFileSync('imagenes/'+f));
page('archivo.json',JSON.stringify(entries.map(p=>[p.date,p.key,p.slug,p.title])));
page('.nojekyll','');
console.log(entries.length+' entradas en '+dates.length+' ediciones.');
