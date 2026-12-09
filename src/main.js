import JSZip from 'jszip';
import { V } from './views.js';
import './style.css';

(function(){
var L={en:{tag:'Your Images. Any Format. Free.',priv:'Processed on your device – never uploaded',drop:'Drag & drop images here',limit:'HEIC, WebP, AVIF, PNG, JPG · up to 25 MB each',sel:'Select images',to:'Convert to',lvl:'Compression',low:'Low',med:'Medium',high:'High',tgt:'Target size',fmt:'Output',pre:'Preset',w:'Width',h:'Height',lock:'Keep proportions',again:'Start over',dl:'Download',zip:'Download all as ZIP',go:'Convert Images',gc:'Compress Images',gr:'Resize Images',how:'How it works',s1:'Add your images',s2:'Choose your options',s3:'Process and download',more:'More tools',faq:'FAQ',q1:'Are my images uploaded?',a1:'No. Everything runs in your browser and files never leave your device.',q2:'Is it free?',a2:'Yes, with no sign-up and no watermark.',q3:'Why did a file fail?',a3:'WebP and AVIF are decoded by your browser. Update to a recent Chrome, Edge, Firefox or Safari.',wait:'Waiting',work:'Working…',done:'Done',big:'larger than 25 MB',bad:'not a supported image',skip:'already in the target format, skipped',conv:'Convert',comp:'Compress',res:'Resize',size:'Enter a width or height.',miss:'Target not reached; smallest version kept.'},
es:{tag:'Tus imágenes. Cualquier formato. Gratis.',priv:'Se procesa en tu dispositivo – nunca se sube',drop:'Arrastra y suelta imágenes aquí',limit:'HEIC, WebP, AVIF, PNG, JPG · hasta 25 MB cada una',sel:'Seleccionar imágenes',to:'Convertir a',lvl:'Compresión',low:'Baja',med:'Media',high:'Alta',tgt:'Tamaño objetivo',fmt:'Salida',pre:'Predefinido',w:'Ancho',h:'Alto',lock:'Mantener proporción',again:'Empezar de nuevo',dl:'Descargar',zip:'Descargar todo en ZIP',go:'Convertir imágenes',gc:'Comprimir imágenes',gr:'Redimensionar imágenes',how:'Cómo funciona',s1:'Añade tus imágenes',s2:'Elige las opciones',s3:'Procesa y descarga',more:'Más herramientas',faq:'Preguntas frecuentes',q1:'¿Se suben mis imágenes?',a1:'No. Todo se hace en tu navegador y los archivos no salen de tu dispositivo.',q2:'¿Es gratis?',a2:'Sí, sin registro y sin marca de agua.',q3:'¿Por qué falló un archivo?',a3:'WebP y AVIF los decodifica tu navegador. Actualiza Chrome, Edge, Firefox o Safari.',wait:'En espera',work:'Procesando…',done:'Listo',big:'supera 25 MB',bad:'no es una imagen compatible',skip:'ya está en el formato de destino, omitida',conv:'Convertir',comp:'Comprimir',res:'Redimensionar',size:'Introduce ancho o alto.',miss:'No se alcanzó el objetivo; se conserva la versión más pequeña.'},
pt:{tag:'Suas imagens. Qualquer formato. Grátis.',priv:'Processado no seu dispositivo – nunca enviado',drop:'Arraste e solte imagens aqui',limit:'HEIC, WebP, AVIF, PNG, JPG · até 25 MB cada',sel:'Selecionar imagens',to:'Converter para',lvl:'Compressão',low:'Baixa',med:'Média',high:'Alta',tgt:'Tamanho alvo',fmt:'Saída',pre:'Predefinição',w:'Largura',h:'Altura',lock:'Manter proporção',again:'Recomeçar',dl:'Baixar',zip:'Baixar tudo em ZIP',go:'Converter imagens',gc:'Comprimir imagens',gr:'Redimensionar imagens',how:'Como funciona',s1:'Adicione suas imagens',s2:'Escolha as opções',s3:'Processe e baixe',more:'Mais ferramentas',faq:'Perguntas frequentes',q1:'Minhas imagens são enviadas?',a1:'Não. Tudo roda no seu navegador e os arquivos não saem do dispositivo.',q2:'É grátis?',a2:'Sim, sem cadastro e sem marca d’água.',q3:'Por que um arquivo falhou?',a3:'WebP e AVIF são decodificados pelo navegador. Atualize Chrome, Edge, Firefox ou Safari.',wait:'Aguardando',work:'Processando…',done:'Pronto',big:'maior que 25 MB',bad:'não é uma imagem compatível',skip:'já está no formato de destino, ignorada',conv:'Converter',comp:'Comprimir',res:'Redimensionar',size:'Informe largura ou altura.',miss:'Alvo não atingido; versão menor mantida.'}};
var MIME={jpg:'image/jpeg',png:'image/png',webp:'image/webp'},MAX=25*1048576,lang='en',items=[],n=0,busy=false,view='';
var $=function(i){return document.getElementById(i)},t=function(k){return L[lang][k]||L.en[k]};
function say(s){$('msg').textContent=s||''}
function mode(){return V[view][0]}
function text(){document.querySelectorAll('[data-i]').forEach(function(e){e.textContent=t(e.dataset.i)});render()}
function render(){var v=V[view],m=v[0];document.title=!view?'PIXORA – Free Image Converter, Compressor & Resizer':v[1]+' – PIXORA';$('h1').textContent=m==='convert'&&!view?'Free Online Image Converter':v[1];
$('ph').textContent=v[1];$('pt').innerHTML='';var p=document.createElement('p');p.textContent=v[2];$('pt').appendChild(p);
['convert','compress','resize'].forEach(function(k){$('o-'+k).hidden=k!==m});
$('go').textContent=t(m==='convert'?'go':m==='compress'?'gc':'gr');
$('tabs').innerHTML='';[['','conv'],['image-compressor','comp'],['resize-image','res']].forEach(function(x){var a=document.createElement('a');a.href='/'+x[0];a.textContent=t(x[1]);if(V[x[0]][0]===m)a.className='on';$('tabs').appendChild(a)});
$('links').innerHTML='';Object.keys(V).forEach(function(k){if(k===view)return;var a=document.createElement('a');a.href='/'+k;a.textContent=V[k][1];$('links').appendChild(a)});
$('zip').textContent=t('zip');draw()}
function route(){var h=location.pathname.replace(/^\/|\/$/g,'');view=V[h]?h:'';var v=V[view];if(v[3])$('to').value=v[3];if(v[4]){$('tgt').value=v[4];$('tu').value=1024}
items.forEach(reset1);say('');render()}
function reset1(i){if(i.ourl)URL.revokeObjectURL(i.ourl);i.out=i.ourl=i.err=i.note=null;i.st=0}
async function sniff(f){var b=new Uint8Array(await f.slice(0,40).arrayBuffer()),s=function(i,l){return String.fromCharCode.apply(null,b.slice(i,i+l))};
if(b[0]==255&&b[1]==216)return'JPG';if(s(1,3)==='PNG')return'PNG';if(s(0,4)==='RIFF'&&s(8,4)==='WEBP')return'WEBP';
if(s(4,4)==='ftyp'){var h=s(8,28);if(/avif|avis/.test(h))return'AVIF';if(/hei|hev|mif1|msf1/.test(h))return'HEIC'}return null}
async function add(files){var e=[];for(var f of files){if(f.size>MAX){e.push(f.name+': '+t('big'));continue}var k=await sniff(f);if(!k){e.push(f.name+': '+t('bad'));continue}
items.push({id:++n,f:f,k:k,url:k==='HEIC'?null:URL.createObjectURL(f),st:0})}say(e.join(' · '));draw()}
function kb(b){return b>=1048576?(b/1048576).toFixed(2)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
function outFmt(){var m=mode();return m==='convert'?$('to').value:m==='compress'?$('cf').value:$('rf').value}
function nm(i){return i.f.name.replace(/\.[^.]+$/,'')+({convert:'',compress:'-compressed',resize:'-resized'})[mode()]+'.'+outFmt()}
function draw(){var ul=$('list');ul.innerHTML='';items.forEach(function(i){var li=document.createElement('li');li.className='it';
var th=document.createElement('div');th.className='th';var u=i.ourl||i.url;if(u){var im=new Image();im.alt='';im.src=u;th.appendChild(im)}else th.textContent=i.k;
var d=document.createElement('div');d.className='in';var b=document.createElement('b');b.textContent=i.f.name;var s=document.createElement('small');
var o=i.k+' → '+outFmt().toUpperCase()+' · '+kb(i.f.size);if(i.out)o+=' → '+kb(i.out.size)+' ('+(i.out.size<=i.f.size?'−':'+')+Math.abs(Math.round((1-i.out.size/i.f.size)*100))+'%)';
s.textContent=o+' · '+(i.err?'':i.st===1?t('work'):i.st===2?t('done'):t('wait'));if(i.st===2)s.className='ok';d.append(b,s);
if(i.err){var e=document.createElement('small');e.className='er';e.textContent=i.err;d.appendChild(e)}
if(i.note){var q=document.createElement('small');q.textContent=i.note;d.appendChild(q)}li.append(th,d);
if(i.out){var a=document.createElement('a');a.className='btn';a.textContent=t('dl');a.href=i.ourl;a.download=nm(i);li.appendChild(a)}
var x=document.createElement('button');x.className='x';x.textContent='✕';x.disabled=busy;x.setAttribute('aria-label','Remove');
x.onclick=function(){if(i.url)URL.revokeObjectURL(i.url);reset1(i);items=items.filter(function(y){return y!==i});draw()};li.appendChild(x);ul.appendChild(li)});
$('go').disabled=busy||!items.length;$('reset').disabled=busy||!items.length;$('zip').hidden=items.filter(function(i){return i.out}).length<2}
function enc(bmp,w,h,fmt,q){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');if(fmt==='jpg'){x.fillStyle='#fff';x.fillRect(0,0,w,h)}
x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,w,h);return new Promise(function(r){c.toBlob(function(b){c.width=c.height=0;r(b)},MIME[fmt],q)})}
async function proc(i){var m=mode(),fmt=outFmt(),src=i.f,bmp;
try{if(i.k==='HEIC'){var heic2any=(await import('heic2any')).default;var r=await heic2any({blob:src,toType:'image/png'});src=Array.isArray(r)?r[0]:r}bmp=await createImageBitmap(src)}
catch(e){throw Error(i.k==='HEIC'?'HEIC could not be decoded (corrupted or unsupported variant).':'Your browser cannot decode '+i.k+'. Try a recent Chrome, Edge, Firefox or Safari.')}
try{var w=bmp.width,h=bmp.height,q=.92;if(w*h>64e6)throw Error('Image too large (over 64 megapixels).');
if(m==='compress')q={low:.85,med:.65,high:.4}[$('lvl').value];
if(m==='resize'){var W=+$('rw').value,H=+$('rh').value;if(!W&&!H)throw Error(t('size'));
if($('lock').checked){var s=Math.min(W?W/w:1e9,H?H/h:1e9);w=Math.max(1,Math.round(w*s));h=Math.max(1,Math.round(h*s))}else{w=W||w;h=H||h}}
var out=await enc(bmp,w,h,fmt,q);
var T=+$('tgt').value*+$('tu').value;if(m==='compress'&&T&&out.size>T){var sc=1,best=null;
for(var a=0;a<8&&!best;a++){var lo=.05,hi=.9;for(var j=0;j<6;j++){var mid=(lo+hi)/2,b=await enc(bmp,Math.round(w*sc),Math.round(h*sc),fmt,mid);if(b.size<=T){best=b;lo=mid}else hi=mid}
if(!best){sc*=.8;out=await enc(bmp,Math.round(w*sc),Math.round(h*sc),fmt,.5)}}
if(best)out=best;else i.note=t('miss')}
if(!out||out.type!==MIME[fmt]||!out.size)throw Error('Your browser could not produce a valid '+fmt.toUpperCase()+' file.');return out}finally{bmp.close()}}
$('go').onclick=async function(){busy=true;say('');var bar=$('bar');bar.hidden=false;bar.firstChild.style.width='0';items.forEach(reset1);var m=mode(),to=outFmt(),todo=items.filter(function(i){return m!=='convert'||i.k.toLowerCase()!==to}),sk=items.length-todo.length;draw();
for(var j=0;j<todo.length;j++){var i=todo[j];i.st=1;draw();await new Promise(function(r){setTimeout(r,20)});
try{i.out=await proc(i);i.ourl=URL.createObjectURL(i.out);i.st=2}catch(e){i.err=e.message;i.st=0}bar.firstChild.style.width=Math.round((j+1)/todo.length*100)+'%'}
if(sk)say(sk+' × '+t('skip'));busy=false;draw();setTimeout(function(){bar.hidden=true},700)};
$('zip').onclick=async function(){try{var z=new JSZip(),used=Object.create(null);items.forEach(function(i){if(!i.out)return;var name=nm(i),dot=name.lastIndexOf('.'),stem=dot>0?name.slice(0,dot):name,ext=dot>0?name.slice(dot):'',candidate=name,suffix=2;while(used[candidate.toLowerCase()])candidate=stem+' ('+(suffix++)+')'+ext;used[candidate.toLowerCase()]=true;z.file(candidate,i.out)});var blob=await z.generateAsync({type:'blob'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='pixora.zip';a.click();setTimeout(function(){URL.revokeObjectURL(u)},1500)}catch(e){say('Could not create ZIP: '+(e&&e.message?e.message:'unknown error'))}};
$('reset').onclick=function(){items.forEach(function(i){if(i.url)URL.revokeObjectURL(i.url);reset1(i)});items=[];say('');draw()};
['to','lvl','tgt','tu','cf','rw','rh','lock','rf'].forEach(function(k){$(k).onchange=function(){items.forEach(reset1);draw()}});
$('pre').onchange=function(){var p=this.value.split('x');if(p[1]){$('rw').value=p[0];$('rh').value=p[1];$('lock').checked=false}items.forEach(reset1);draw()};
$('lang').onchange=function(){lang=this.value;try{localStorage.setItem('l',lang)}catch(e){}document.documentElement.lang=lang;text()};
var dz=$('drop'),fi=$('file');dz.onclick=function(){fi.click()};fi.onclick=function(e){e.stopPropagation()};dz.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fi.click()}};
fi.onchange=function(){add(Array.from(fi.files));fi.value=''};dz.ondragover=function(e){e.preventDefault();dz.classList.add('on')};dz.ondragleave=function(){dz.classList.remove('on')};
dz.ondrop=function(e){e.preventDefault();dz.classList.remove('on');add(Array.from(e.dataTransfer.files))};
window.addEventListener('pagehide',function(){items.forEach(function(i){if(i.url)URL.revokeObjectURL(i.url);reset1(i)})});
try{var sl=localStorage.getItem('l');if(L[sl]){lang=sl;$('lang').value=sl;document.documentElement.lang=sl}}catch(e){}
window.addEventListener('popstate',route);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;var p=a.getAttribute('href').replace(/^\/|\/$/g,'');if(!V[p])return;e.preventDefault();history.pushState(null,'','/'+p);route();scrollTo(0,0)});text();route();
})();
