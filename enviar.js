// Página do convidado: escolher, dar o nome, enviar.
'use strict';
const $=s=>document.querySelector(s),codigo=location.hash.slice(1),MAX=20;
let lista=[],mandando=false;
const pl=(n,a,b)=>`${n} ${n>1?b:a}`;
const MAIS='<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',CERTO='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>';
function parou(h,p){$('#g-form').hidden=$('#g-fim').hidden=true;$('#g-h').textContent=h;let q=$('#g-parou');if(!q){q=document.createElement('p');q.id='g-parou';$('main').append(q)}q.textContent=p}
async function abrir(){
  try{const a=codigo&&await nuvem.publico(codigo);if(!a)return parou('Este código não abre','Aponte a câmera para o QR code do evento outra vez.');$('#g-evento').textContent=a.nome;document.title='Mande suas fotos, '+a.nome;
    if(!a.aberto)return parou('O álbum já fechou','Obrigado por ter vindo. As fotos que chegaram estão com a equipe.');inicio()}
  catch(e){console.warn(e);parou('Sem conexão','Confira a internet e abra o QR code de novo.')}
}
function inicio(){lista=[];$('#g-fim').hidden=true;$('#g-form').hidden=false;$('#g-h').textContent='Suas melhores fotos de hoje';try{$('#g-nome').value=$('#g-nome').value||localStorage.getItem('create-things-nome')||''}catch(e){}pintar()}
function pintar(){
  const c=$('#g-fotos'),n=lista.filter(f=>f.on).length;c.textContent='';c.className=lista.length?'':'vazio';
  lista.forEach(f=>{const b=document.createElement('button');b.type='button';b.style.backgroundImage=`url(${f.url})`;b.setAttribute('aria-pressed',f.on);b.setAttribute('aria-label',f.on?'Tirar esta foto':'Mandar esta foto');b.innerHTML=`<i>${CERTO}</i>`;b.disabled=mandando;b.onclick=()=>{f.on=!f.on;pintar()};c.append(b)});
  if(lista.length<MAX){const b=document.createElement('button');b.type='button';b.className='g-add';b.innerHTML=MAIS+`<span>${lista.length?'Mais fotos':'Escolher fotos'}</span>`;b.disabled=mandando;b.onclick=()=>$('#g-arq').click();c.append(b)}
  const m=$('#g-manda');m.hidden=$('#g-quem').hidden=!lista.length;if(!mandando){m.disabled=!n;m.textContent=n?`Enviar ${pl(n,'foto','fotos')}`:'Escolha uma foto'}
}
$('#g-arq').onchange=e=>{const a=[...e.target.files].filter(f=>!f.type||f.type.startsWith('image/')),cabe=MAX-lista.length;e.target.value='';nota(a.length>cabe?`Dá para mandar ${MAX} de cada vez.`:'');lista.push(...a.slice(0,cabe).map(file=>({file,on:true,url:URL.createObjectURL(file)})));pintar()};
const nota=t=>{$('#g-nota').textContent=t||'A equipe escolhe quais entram no carrossel do Instagram.'};
$('#g-form').onsubmit=async ev=>{
  ev.preventDefault();const l=lista.filter(f=>f.on);if(mandando||!l.length)return;mandando=true;pintar();const nome=$('#g-nome').value.trim(),m=$('#g-manda');m.disabled=true;try{localStorage.setItem('create-things-nome',nome)}catch(e){}
  const foi=[];let motivo='',abriu=true;
  for(const f of l){m.textContent=`Enviando ${foi.length+1} de ${l.length}`;let r;
    try{const h=await dataExif(f.file);r=await nuvem.reduzir(f.file);abriu=true;try{await nuvem.mandar(codigo,nome,r,h)}catch(e){if(/album_/.test(e.message))throw e;await new Promise(q=>setTimeout(q,1500));await nuvem.mandar(codigo,nome,r,h)}foi.push(f)}
    catch(e){console.warn(e);if(!r){f.on=false;motivo='Uma das fotos não abriu. Mande em JPG.';continue}motivo=/album_fechado/.test(e.message)?'fechou':/album_cheio/.test(e.message)?'O álbum está cheio. Avise a equipe.':'A conexão caiu. Toque em enviar para tentar de novo.';break}}
  mandando=false;lista=lista.filter(f=>!foi.includes(f));
  if(motivo==='fechou')return parou('O álbum já fechou','A equipe encerrou o envio de fotos.');
  if(motivo){nota((foi.length?`${pl(foi.length,'foto chegou','fotos chegaram')}. `:'')+motivo);return pintar()}
  $('#g-form').hidden=true;$('#g-fim').hidden=false;$('#g-h').textContent=nome?`Chegou, ${nome.split(' ')[0]}. Obrigado!`:'Chegou. Obrigado!';const c=$('#g-idas');c.textContent='';foi.slice(0,3).forEach(f=>{const i=new Image();i.src=f.url;i.alt='';c.append(i)});nota('');scrollTo(0,0);
};
$('#g-mais').onclick=()=>{inicio();$('#g-arq').click()};
abrir();
