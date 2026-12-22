// Tema e data, fontes, seleção de vários e atalhos.
'use strict';
Object.assign(IC,{data:traco('<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>'),tecla:traco('<rect x="2.500" y="6" width="19" height="12" rx="3"/><path d="M6.500 10h.01M10 10h.01M14 10h.01M17.500 10h.01M8 14h8"/>'),copia:traco('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 5.500A2 2 0 0 0 14 4H6a2 2 0 0 0-2 2v8a2 2 0 0 0 1.500 2"/>')});

// ---------- tema e data ----------
let fichaDe=null;
async function abrirFicha(p){ // p: projeto guardado; sem p, o que está aberto no editor
  if(S.modo==='escrever')fecharTexto();marcar();fichaDe=p||null;const pj=p?p.pj:S.pj,d=$('#ficha');
  $('#f-nome').value=pj.nome||'';$('#f-tema').value=pj.tema||'';$('#f-ini').value=pj.ini||'';$('#f-fim').value=pj.fim||'';$('#f-capa').checked=pj.naCapa!==false;$('#f-fim').min=pj.ini||'';
  let ps=[],fs=[];try{ps=await banco.todos('projetos');fs=p?await banco.fotosDe(p.id):[...S.fotos.values()]}catch(e){}
  const temas=[...new Set(ps.map(x=>x.pj.tema).filter(Boolean))].slice(0,6),box=$('#f-temas');box.textContent='';
  temas.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{$('#f-tema').value=t};box.append(b)});
  const hs=fs.map(f=>f.hora).filter(Boolean).sort((a,b)=>a-b),b=$('#f-fotos');b.hidden=!hs.length;
  if(hs.length){const a=diaISO(hs[0]),z=diaISO(hs[hs.length-1]);b.textContent='Usar a data das fotos: '+periodo(a,z);b.onclick=()=>{$('#f-ini').value=a;$('#f-fim').value=z===a?'':z}}
  d.showModal();
}
const diaISO=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('#f-ini').addEventListener('input',e=>{$('#f-fim').min=e.target.value;if($('#f-fim').value&&$('#f-fim').value<e.target.value)$('#f-fim').value=''});
$('#ficha form').addEventListener('submit',async ev=>{
  ev.preventDefault();const pj=fichaDe?fichaDe.pj:S.pj,v=i=>$(i).value.trim();if(!fichaDe)lembrar();
  Object.assign(pj,{tema:v('#f-tema'),ini:v('#f-ini'),fim:v('#f-fim')>v('#f-ini')?v('#f-fim'):'',naCapa:$('#f-capa').checked});porNome(pj,v('#f-nome'));if(pj.textos)delete pj.textos.ficha;
  await letras;await carregarFontes(pj);porFicha(pj);$('#ficha').close();
  if(!fichaDe){marcar();$('#e-nome').value=pj.nome;pintarFichaBotao();medir();pintarTudo();return}
  const fotos=new Map();for(const f of await banco.fotosDe(fichaDe.id))fotos.set(f.id,await reviver(f));
  const c=tela(400,500);desenhar(c.getContext('2d'),pj,{fotos,pecas:S.pecas,U:4,x0:0,w:100});await banco.por('projetos',[{...fichaDe,pj,capa:c.toDataURL('image/jpeg',.8)}]);mostrarInicio();
});
function pintarFichaBotao(){const t=fichaTxt(S.pj),b=$('#e-ficha');b.lastElementChild.textContent=t.replace(/ de \d{4}$/,'')||'Tema e data';b.title=t?'Mudar tema e data':'Adicionar tema e data'}

// ---------- fontes ----------
const FONTES=[['Boska',400],['Zodiak',800],['Switzer',600],['Caveat',700],['Clash Display',600],['Cabinet Grotesk',800],['Sentient',400],['Chillax',500],['Gambarino',400],['Melodrama',500],['Tanker',400]].map(([f,p])=>({f,p,nome:f}));
S.fontes=[];
const carregarFontes=pj=>Promise.race([Promise.all([...new Set(pj.els.filter(e=>e.t==='txt'||comFaixa(e)).map(e=>fonteCSS(e,20)))].map(f=>document.fonts.load(f,'Olá ção').catch(()=>{}))),new Promise(r=>setTimeout(r,4000))]);
async function vestirFonte(x){const f='minha_'+x.id,face=new FontFace(f,await x.blob.arrayBuffer());await face.load();document.fonts.add(face);S.fontes.push({f,p:400,nome:x.nome,id:x.id,fora:x.fora})}
const ehFonte=a=>/\.(ttf|otf|woff2?)$/i.test(a.name||'');
async function novasFontes(arqs){
  let ult=null;for(const a of arqs){try{const x={id:uid(),tipo:'fonte',nome:a.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2'),blob:a};await vestirFonte(x);await banco.por('pecas',[x]).catch(()=>{});ult=S.fontes[S.fontes.length-1]}catch(e){console.warn(e)}}
  if(!ult)return avisar('Esta fonte não abriu. Use TTF, OTF ou WOFF.');
  const e=S.sel&&pega(S.sel);if(e&&e.t==='txt')usarFonte(ult);if(!$('#fontes').hidden)pintarFontes();avisar(e&&e.t==='txt'?`${ult.nome} aplicada`:`${ult.nome} está na lista de fontes`);
}
async function usarFonte(x){
  await document.fonts.load(`${x.p} 20px "${x.f}"`,'Olá ção').catch(()=>{});
  mudar(()=>selecionados().filter(e=>e.t==='txt'||comFaixa(e)).forEach(e=>{e.f=x.f;e.p=x.p;if(e.chave)S.pj.fontes={...S.pj.fontes,[e.chave]:{f:x.f,p:x.p}}}));pintarFontes();
}
function pintarFontes(){
  const e=selecionados().find(e=>e.t==='txt'||comFaixa(e)),c=$('#fontes');if(!e){c.hidden=true;return}const rol=c.scrollTop;c.textContent='';
  const n=document.createElement('button');n.className='f-nova';n.innerHTML=IC.mais+'Adicionar fonte';n.onclick=()=>$('#arq-fonte').click();c.append(n);
  [...S.fontes].filter(x=>!x.fora).reverse().concat(FONTES).forEach(x=>{const b=document.createElement('button');b.textContent=x.nome;b.style.font=`${x.p} 23px/1.1 "${x.f}"`;b.setAttribute('aria-pressed',e.f===x.f);b.onclick=()=>usarFonte(x);if(x.id){const t=document.createElement('i'),por=v=>{x.fora=v;marcarFora(x.id,v);if(!$('#fontes').hidden)pintarFontes()};t.className='tx';t.innerHTML=IC.x;t.title='Excluir fonte';t.onclick=ev=>{ev.stopPropagation();por(true);avisar(`${x.nome} excluída da lista`,7000,['Desfazer',()=>por(false)])};b.append(t)}c.append(b)});c.scrollTop=rol;
}
function abrirFontes(){const c=$('#fontes');c.hidden=!c.hidden;if(c.hidden)return;$('#pop').hidden=true;pintarFontes();const r=$('#barra').getBoundingClientRect();c.style.bottom=innerHeight-r.top+10+'px'}
$('#arq-fonte').onchange=e=>{const a=[...e.target.files];e.target.value='';novasFontes(a)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#fontes,#barra'))$('#fontes').hidden=true});

// ---------- vários de uma vez ----------
const selecionados=()=>S.sel?[pega(S.sel)].filter(Boolean):S.pj.els.filter(e=>S.grupo.has(e.id));
function escolherVarios(ids){
  ids=[...new Set(ids)].filter(pega);if(ids.length<2)return escolherEl(ids[0]||null);
  if(S.modo==='escrever')fecharTexto();marcar();S.sel=S.quadro=S.modo=null;S.grupo=new Set(ids);$('#corpo').classList.remove('trocando');pintarAlcas();pintarNums();pintarBarra();pedir();
}
const alternar=id=>{const g=new Set(selecionados().map(e=>e.id));g.has(id)?g.delete(id):g.add(id);escolherVarios([...g])};
// laço: arrastar numa área vazia, ou segurar Shift e arrastar de qualquer lugar
function lacar(ev,aoClicar){
  const fita=()=>$('#fita').getBoundingClientRect(),r0=fita(),x0=(ev.clientX-r0.left)/S.U,y0=(ev.clientY-r0.top)/S.U,ja=ev.shiftKey?selecionados().map(e=>e.id):[];let l=null,ids=[];
  arrasto(ev,{limiar:4,mover(dx,dy,p){
    if(!l){if(S.modo==='escrever')fecharTexto();l=document.createElement('div');l.className='laco';document.body.append(l);document.body.style.cursor='crosshair'}
    rolar(p);const r=fita(),x1=(p.clientX-r.left)/S.U,y1=(p.clientY-r.top)/S.U,a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(y0,y1),d=Math.max(y0,y1);
    l.style.cssText=`left:${r.left+a*S.U}px;top:${r.top+c*S.U}px;width:${(b-a)*S.U}px;height:${(d-c)*S.U}px`;
    ids=S.pj.els.filter(e=>{const k=caixa(e);return k.x<b&&k.x+k.w>a&&k.y<d&&k.y+k.h>c&&!(k.x<=a&&k.x+k.w>=b&&k.y<=c&&k.y+k.h>=d)}).map(e=>e.id);
    const s=new Set([...ja,...ids]);$$('#camada .alca').forEach(q=>q.classList.toggle('dentro',s.has(q.dataset.id)))},
   soltar(m){l&&l.remove();if(m)escolherVarios([...ja,...ids]);else aoClicar()},cancelar(){l&&l.remove();pintarAlcas()}});
}
function arrastarGrupo(ev,id,novo){
  const g=selecionados(),p0=g.map(e=>({x:e.x,y:e.y})),bs=g.map(caixa),x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y)),w=Math.max(...bs.map(b=>b.x+b.w))-x,h=Math.max(...bs.map(b=>b.y+b.h))-y;
  arrasto(ev,{mover(dx,dy,p){lembrar();const U=S.U,f=7/U;let X=dx/U,Y=dy/U;const mx=encaixar([x+X,x+X+w/2,x+X+w],alvosX(),f),my=encaixar([y+Y,y+Y+h/2,y+Y+h],[0,8,62.5,117,125],f);if(mx)X+=mx.d;if(my)Y+=my.d;
    g.forEach((e,i)=>{e.x=p0[i].x+X;e.y=p0[i].y+Y;atualizarCaixa(e)});porContornoG();guias(mx?[mx.a]:[],my?[my.a]:[]);rolar(p);pintarNums();pedir()},
   soltar(m){guias();if(!m)return novo?null:escolherEl(id);marcar();pintarTudo();pintarPasta()}});
}
const semVinculo=e=>{const n={...clone(e),id:uid(),meu:true};delete n.chave;delete n.de;return n};
function porCopias(l,dx=7,dy=7){if(!l.length)return;const gs={},n=l.map(e=>({...semVinculo(e),x:e.x+dx,y:e.y+dy,...(e.gr?{gr:gs[e.gr]||(gs[e.gr]=uid())}:{})}));mudar(()=>{S.pj.els.push(...n)});escolherVarios(n.map(e=>e.id))}
function praPonta(frente){const s=new Set(selecionados().map(e=>e.id));if(!s.size)return;mudar(()=>{const a=S.pj.els.filter(e=>s.has(e.id)),b=S.pj.els.filter(e=>!s.has(e.id));S.pj.els=frente?[...b,...a]:[...a,...b]})}
Object.assign(ACOES,{duplicar(){porCopias(selecionados())},fontes:abrirFontes,ficha(){abrirFicha()},atalhos(){$('#atalhos').showModal()},'fechar-janela'(b){b.closest('dialog').close()},'mais-fonte'(){$('#arq-fonte').click()}});

// ---------- atalhos ----------
const livre=e=>document.body.dataset.tela==='editor'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')&&!document.querySelector('dialog[open]');
const MARCA='create-things:';
['copy','cut'].forEach(t=>addEventListener(t,e=>{if(!livre(e))return;const l=selecionados();if(!l.length)return;e.preventDefault();e.clipboardData.setData('text/plain',MARCA+JSON.stringify(l));if(t==='cut')ACOES.apagar()}));
addEventListener('paste',e=>{if(!livre(e))return;const t=e.clipboardData.getData('text/plain');if(!t.startsWith(MARCA))return;e.preventDefault();e.stopImmediatePropagation();
  try{const l=JSON.parse(t.slice(MARCA.length)).filter(x=>x&&['foto','txt','img','trac','forma','quadro','fita','des'].includes(x.t)&&(x.t!=='foto'||S.fotos.has(x.foto))&&(x.t!=='img'||S.pecas.has(x.peca))&&[x.x,x.y,x.w].every(Number.isFinite));if(!l.length)return;const m=Math.min(...l.map(x=>x.x)),z=Math.max(...l.map(x=>x.x+x.w)),v=meioVisivel(),perto=v>m-60&&v<z+60;porCopias(l,perto?7:v-(m+z)/2,perto?7:0)}catch(_){}},true);
const TECLAS={t:()=>novoTexto('frase'),f:()=>irAba('fotos'),e:()=>irAba('elementos'),s:()=>irAba('estilo'),u:()=>{irAba('estilo');abrirUnir()},l:()=>irAba('cores'),o:()=>ACOES.ordem(),m:()=>ACOES['outro-jeito'](),v:()=>ACOES.previa(),b:()=>ACOES.baixar(),n:()=>ACOES['mais-quadro'](),d:()=>ACOES.ficha(),a:()=>ACOES.album(),'+':()=>ACOES.maior(),'=':()=>ACOES.maior(),'-':()=>ACOES.menor(),'0':()=>ACOES.tudo(),'[':()=>praPonta(false),']':()=>praPonta(true),'?':()=>ACOES.atalhos()};
const irAba=a=>$(`#abas [data-aba=${a}]`).click();
addEventListener('keydown',e=>{
  if(!livre(e)||e.altKey)return;const k=e.key.toLowerCase(),s=selecionados(),seta={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
  if(e.ctrlKey||e.metaKey){if(k==='a'){e.preventDefault();escolherVarios(S.pj.els.map(x=>x.id))}else if(k==='d'){e.preventDefault();ACOES.duplicar()}return}
  if(seta&&s.length&&S.modo!=='enquadrar'&&!e.target.closest('#abas,#corpo')){e.preventDefault();const p=e.shiftKey?5:1;marcar();lembrar();s.forEach(x=>{x.x+=seta[0]*p;x.y+=seta[1]*p});marcar();s.forEach(atualizarCaixa);porContornoG();pintarNums();pedir();return}
  if((k==='delete'||k==='backspace')&&S.grupo.size){e.preventDefault();ACOES.apagar();return}
  if(k==='enter'&&S.sel&&!S.modo&&!e.target.closest('button,.alca')){e.preventDefault();const x=pega(S.sel);x.t==='txt'?escrever():x.t==='foto'&&ACOES.enquadrar();return}
  if(e.repeat&&!'+-='.includes(k))return;if(TECLAS[k]){e.preventDefault();$('#fontes').hidden=true;TECLAS[k]()}
});
