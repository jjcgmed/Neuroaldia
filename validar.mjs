const day=x=>typeof x==='string' && /^20\d\d-\d\d-\d\d$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10)===x;
const txt=(x,a=1,b=1000)=>typeof x==='string' && x.trim().length>=a && x.length<=b && !/[\x00-\x08\x0b-\x1f]/.test(x);
function validURL(s){try{let u=new URL(s);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password}catch{return false}}
function matchesSource(key,href){
  try{
    const u=new URL(href),id=decodeURIComponent(u.pathname).slice(1).replace(/\/$/,'').toLowerCase();
    return key.startsWith('pmid-')?u.hostname==='pubmed.ncbi.nlm.nih.gov' && id===key.slice(5):u.hostname==='doi.org' && id===key;
  }catch{return false}
}
function validate(e){
  if(!day(e?.date)||!Array.isArray(e.posts)||e.posts.length<3||e.posts.length>12)return 'Se requieren de 3 a 12 entradas y fecha ISO.';
  const seen=new Set();
  for(let p of e.posts){
    if(!['novedad','clasico','formacion'].includes(p?.kind)||!txt(p.key,5,220)||p.key!==p.key.toLowerCase()||!/^([a-z0-9._():/-]+)$/.test(p.key)||seen.has(p.key))return 'Categoría o clave duplicada o no válida.';
    seen.add(p.key);
    if(!txt(p.title,12,175)||!txt(p.topic,2,70)||!txt(p.lead,38,580)||!txt(p.byline,3,155)||!txt(p.access,4,270)||!txt(p.take,55,1200))return 'Revisar título, área, entradilla, fuente, acceso o implicaciones.';
    if(!Array.isArray(p.sections)||p.sections.length<3||p.sections.length>10||!p.sections.every(s=>Array.isArray(s)&&s.length>=2&&txt(s[0],3,110)&&s.slice(1).every(t=>txt(t,10,1900))))return 'Faltan apartados de lectura.';
    if(!Array.isArray(p.refs)||p.refs.length<(p.kind==='formacion'?1:2)||!p.refs.every(r=>Array.isArray(r)&&r.length===2&&txt(r[0],4,300)&&validURL(r[1]))||new Set(p.refs.map(r=>r[1])).size!==p.refs.length)return 'Revisa las referencias.';
    if(p.kind==='formacion'){
      if(!p.key.startsWith('curso-')||!txt(p.status,5,130)||!txt(p.cost,1,100)||!txt(p.format,2,90)||!day(p.until)||p.until<e.date)return 'Revisar vigencia, estado, coste y modalidad de la formación.';
    }else if(!/^(10\.\d{4,9}\/\S+|pmid-\d+)$/.test(p.key)||!p.refs.some(r=>matchesSource(p.key,r[1])))return 'Se requiere un enlace exacto de doi.org o pubmed.ncbi.nlm.nih.gov para la clave principal.';
    if(p.chart && (!txt(p.chart.title,3,160)||!txt(p.chart.caption,3,430)||!Array.isArray(p.chart.rows)||p.chart.rows.length<2||p.chart.rows.length>6||!p.chart.rows.every(r=>Array.isArray(r)&&txt(r[0],1,95)&&Number.isFinite(r[1])&&r[1]>=0&&r[1]<=100)))return 'Gráfico porcentual no válido.';
  }
  if(e.posts[0].kind==='formacion'||e.posts.every(p=>p.kind==='formacion'))return 'La apertura debe ser un estudio.';
}
function summary(p,date){
  const {key,kind,topic,byline,title,lead,status,cost,format,until,access}=p;
  return {key,kind,topic,byline,title,lead,status,cost,format,until,access,date,
    minutes:Math.max(1,Math.ceil([lead,...p.sections.flat(),p.take].join(' ').split(/\s+/).length/175))};
}

export {validate,summary};
