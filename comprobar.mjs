import fs from 'node:fs';
import {resolve,dirname,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import vm from 'node:vm';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const base=resolve('public'),files=fs.readdirSync(base,{recursive:true});
const load=p=>fs.readFileSync(resolve(base,p),'utf8');
const entries=JSON.parse(load('archivo.json'));
let links=0;
const pages=files.filter(f=>f.endsWith('.html'));
for(const f of pages){
 const body=load(f).trim();
 assert.ok(body.startsWith('<!doctype html>')&&body.endsWith('</html>'),f);
 assert.ok(!/(appgprj_|library-file:|chatgpt\.com|127\.0\.0\.1|localhost:|windows:|jjcgmed@|file:\/\/|\bundefined\b|\bNaN\b|\uFFFD|ROOT|TOKEN=|C:\\Users)/i.test(body.replaceAll(':root','').replaceAll('cursor:','').replaceAll('root','')),f+' contiene datos sin resolver');
 assert.equal(body.match(/<h1[> ]/g)?.length,1,f);
 for(const [,u] of body.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(u.startsWith('#')||u.startsWith('data:')||u.startsWith('https://'))continue;
  const path=u.split('#')[0],target=resolve(base,dirname(f),path,path.endsWith('/')?'index.html':'');
  assert.ok(target.startsWith(base+sep)&&fs.existsSync(target),f+' -> '+relative(base,target));links++;
 }
}
for(const [date,id,slug] of entries){
 const article=load('lecturas/'+slug+'/index.html');
 assert.ok(load('archivo/index.html').includes(slug));
 assert.ok(load('ediciones/'+date+'/index.html').includes(slug));
 assert.ok(article.includes('class="imp"')&&article.includes('class="refs"'));
 assert.ok(load('sitemap.xml').includes('/lecturas/'+slug+'/'));
}
assert.ok(load('feed.xml').includes('<item>'));
assert.equal(load('feed.xml').match(/<item>/g).length,Math.min(entries.length,40));
assert.ok(entries.length>=3);
new vm.Script(load('blog.js'));
console.log('Verificadas '+pages.length+' páginas HTML, '+links+' enlaces y recursos internos, el archivo, el RSS y el mapa web.');

