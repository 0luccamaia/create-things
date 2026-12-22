'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const traco=(d,z=20,w=1.8)=>`<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={baixo:traco('<path d="M12 4v15M6 13l6 6 6-6"/>'),mais:traco('<path d="M12 5v14M5 12h14"/>'),menos:traco('<path d="M5 12h14"/>'),volta:traco('<path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>'),vai:traco('<path d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3"/>'),troca:traco('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),cel:traco('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),lixo:traco('<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'),x:traco('<path d="M6 6l12 12M18 6 6 18"/>'),foto:traco('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 17 5-5 4 4 3-3 4 4"/>'),dir:traco('<path d="M5 12h14M13 6l6 6-6 6"/>'),esq:traco('<path d="M19 12H5M11 6l-6 6 6 6"/>'),certo:traco('<path d="m5 12 5 5 9-10"/>'),cor:traco('<path d="M12 20S3.500 15 3.500 9.200A4.400 4.400 0 0 1 12 7.400a4.400 4.400 0 0 1 8.500 1.800C20.500 15 12 20 12 20Z"/>'),bal:traco('<path d="M20 20l-1.200-3.600A8.500 8.500 0 1 0 16 19Z"/>'),env:traco('<path d="M21 3.500 3 9l7.500 4L21 3.500ZM21 3.500 15 21l-4.500-8"/>')};
const vestirIcones=(r=document)=>r.querySelectorAll('[data-i]').forEach(e=>{if(!e.firstChild)e.innerHTML=IC[e.dataset.i]});
const dpr=()=>Math.min(2,window.devicePixelRatio||1);
const clone=o=>JSON.parse(JSON.stringify(o));
const pequena=()=>innerWidth<=760;

const S={grupo:new Set(),fotos:new Map(),pecas:new Map(),pj:null,sel:null,quadro:null,modo:null,zoom:1,U:2,aba:'fotos',hist:[],fut:[],rodada:0,versoes:[],estilo:null,p:0};
const amb=(o={})=>({fotos:S.fotos,pecas:S.pecas,refazer:pedir,...o});
const listaFotos=()=>[...S.fotos.values()].sort((a,b)=>a.ordem-b.ordem||a.nome.localeCompare(b.nome,'pt',{numeric:true}));
const pega=id=>S.pj.els.find(e=>e.id===id);

let _av;function avisar(t,ms=3200,acao){const a=$('#aviso');a.textContent=t;if(acao){const b=document.createElement('button');b.textContent=acao[0];b.onclick=()=>{a.hidden=true;acao[1]()};a.append(b)}a.hidden=false;clearTimeout(_av);_av=setTimeout(()=>a.hidden=true,ms)}
function ir(t){S.grupo.clear();modoExcluir(false);try{if(t==='inicio'||t==='versoes')sessionStorage.removeItem('aberto');else sessionStorage.setItem('aberto',S.pj.id)}catch(e){}$('#fontes').hidden=$('#pop').hidden=true;$$('.tela').forEach(e=>e.hidden=e.id!==t);document.body.dataset.tela=t;$('#aviso').hidden=true;
  if(t==='editor'){S.formato='carrossel';abrirEditor()}if(t==='story'){S.formato='story';mostrarStory()}if(t==='revisao')mostrarRevisao();if(t==='album')mostrarAlbum();if(t==='versoes')mostrarVersoes();if(t==='ordem')mostrarOrdem();if(t==='previa')mostrarPrevia();if(t==='inicio')mostrarInicio()}

// letras prontas antes de medir textos
const letras=Promise.race([Promise.all(['400 20px Boska','800 20px Zodiak','600 20px Switzer','400 20px Switzer','700 20px Switzer','600 20px "Clash Display"','800 20px "Cabinet Grotesk"','400 20px Tanker','700 20px Caveat','500 20px Caveat'].map(f=>document.fonts.load(f,'Olá ção').catch(()=>{}))),new Promise(r=>setTimeout(r,5000))]);
document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>pedir());

// ---------- início ----------
async function mostrarInicio(){
  $('#convite').hidden=false;$('#lendo').hidden=true;let ps=[];try{ps=await banco.todos('projetos')}catch(e){}
  const box=$('#anteriores');box.textContent='';
  ps.sort((a,b)=>b.quando-a.quando).forEach(p=>{const d=document.createElement('div');d.className='ant';if(p.capa)d.style.backgroundImage=`url(${p.capa})`;
    const hoje=new Date(p.quando).toDateString()===new Date().toDateString();
    d.innerHTML=`<button class="abre"></button><span><em></em><small></small><button class="x del" title="Apagar">${IC.lixo}</button></span>`;const ft=fichaTxt(p.pj),bd=document.createElement('button');bd.className='x fd';bd.title=ft?'Mudar tema e data':'Adicionar tema e data';bd.innerHTML=IC.data;bd.onclick=()=>abrirFicha(p);d.querySelector('.del').before(bd);
    const nome=p.pj.nome||'Nosso encontro';d.querySelector('em').textContent=nome;bd.setAttribute('aria-label',bd.title+' de '+nome);if(ft){const q=document.createElement('q');q.textContent=ft;d.querySelector('em').append(q);d.classList.add('com-ficha')}d.querySelector('small').textContent=ft?'':hoje?'Hoje':new Date(p.quando).toLocaleDateString('pt-BR',{day:'numeric',month:'short'});
    d.querySelector('.abre').setAttribute('aria-label','Abrir '+nome);d.querySelector('.abre').onclick=()=>abrirProjeto(p);
    const x=d.querySelector('.del');x.setAttribute('aria-label','Apagar '+nome);let certeza=false;x.onclick=async()=>{if(!certeza){certeza=true;d.querySelector('small').textContent='Apagar? Toque de novo';setTimeout(()=>{certeza=false;if(d.isConnected)d.querySelector('small').textContent=''},3500);return}if(p.pj.album){const al=await nuvem.album(p.id).catch(()=>1);if(al&&nuvem.demo)await nuvem.apagar(al.id);else if(al){avisar('Este carrossel tem um álbum ao vivo. Abra e apague o álbum antes, para as fotos dos convidados saírem da internet.',8000);return}}await banco.apagarProjeto(p.id);mostrarInicio()};
    box.append(d)});
}
async function abrirProjeto(p){
  try{const fs=await banco.fotosDe(p.id);S.fotos=new Map();S.foras.clear();const usadas=new Set(p.pj.els.map(e=>e.foto));for(const f of fs){if(f.fora&&!usadas.has(f.id)){banco.tirar('fotos',f.id).catch(()=>{});continue}delete f.fora;S.fotos.set(f.id,await reviver(f))}await letras;await carregarFontes(p.pj);S.pj=p.pj;S.hist=[];S.fut=[];S.sel=S.quadro=S.modo=null;S.zoom=1;S.aba='fotos';ir('editor')}
  catch(e){console.error(e);avisar('Não consegui abrir este carrossel neste aparelho.')}
}
const ehImagem=f=>f.type.startsWith('image/')||/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(f.name);
// lê as fotos três a três, mostrando as primeiras
async function lerVarias(arqs,aoLer){
  const ok=[],ruins=[];let i=0,n=0;
  await Promise.all([0,1,2].map(async()=>{while(i<arqs.length){const a=arqs[i++];try{const f=a.pega?await lerFoto(await a.pega(),a.hora):await lerFoto(a);ok.push(f);aoLer&&aoLer(++n,f)}catch(e){ruins.push(a.name||'foto');aoLer&&aoLer(++n)}}}));
  return{ok,ruins};
}
const queixa=r=>r.some(n=>/hei[cf]$/i.test(n))?`${r.length} ${r.length>1?'fotos não abriram':'foto não abriu'}. Fotos HEIC do iPhone só abrem aqui em JPG.`:`${r.length} ${r.length>1?'arquivos não abriram':'arquivo não abriu'} e ${r.length>1?'ficaram':'ficou'} de fora.`;
let lendo=false;
async function novo(arqs){
  if(lendo||!arqs.length)return;lendo=true;
  $('#convite').hidden=true;$('#lendo').hidden=false;$('#leque').textContent='';$('#medidor').style.width='0';$('#lendo-t').textContent=`Abrindo ${arqs.length} ${arqs.length>1?'fotos':'foto'}`;
  const{ok,ruins}=await lerVarias(arqs,(n,f)=>{$('#medidor').style.width=n/arqs.length*100+'%';if(f){const l=$('#leque'),im=new Image();im.src=f.url;im.style.transform=`rotate(${(n%3-1)*7}deg)`;l.append(im);while(l.children.length>3)l.firstChild.remove()}});
  lendo=false;
  if(!ok.length){mostrarInicio();avisar(queixa(ruins),6000);return}
  await letras;const id=uid();S.foras.clear();S.fotos=new Map(ok.map(f=>[f.id,f]));S.pj={id,nome:'',perfil:'',textos:{},legendas:{},els:[]};S.rodada=0;S.hist=[];S.fut=[];S.sel=S.quadro=S.modo=null;S.zoom=1;S.aba='fotos';
  $('#v-nome').value='';ir('versoes');if(ruins.length)avisar(queixa(ruins),7000);
}
const gravarFotos=fs=>banco.por('fotos',fs.map(f=>({...gravavel(f),proj:S.pj.id}))).catch(()=>avisar('Sem espaço para guardar neste aparelho. Baixe antes de fechar.',6000));
async function juntar(arqs){
  if(!arqs.length)return;avisar(`Abrindo ${arqs.length} ${arqs.length>1?'fotos':'foto'}`,60000);const{ok,ruins}=await lerVarias(arqs);ok.forEach(f=>S.fotos.set(f.id,f));await gravarFotos(ok);pintarPasta();
  avisar(ruins.length?queixa(ruins):`${ok.length} ${ok.length>1?'fotos novas':'foto nova'} na aba Fotos`);
}
const EXEMPLO=[['1533240332313-0db49b459ad6','18 6:50'],['1495474472287-4d71bcdd2085','18 7:10'],['1508672019048-805c876b67e2','18 9:32'],['1551632811-561732d1e306','18 10:48'],['1539635278303-d4002c07eae3','18 14:20'],['1511632765486-a01980e01a18','18 17:41'],['1530541930197-ff16ac917b0e','18 20:05'],['1478131143081-80f7f84ca84d','18 21:16'],['1510312305653-8ed496efae75','19 6:32'],['1545205597-3d9d02c29597','19 7:25'],['1504280390367-361c6d9f38f4','19 8:40'],['1501555088652-021faa106b9b','19 11:03'],['1527529482837-4698179dc6ce','19 13:12'],['1504674900247-0877df9cc836','19 13:30']]
  .map(([id,q])=>{const[d,h]=q.split(' '),[a,b]=h.split(':');return{name:id,hora:new Date(2026,6,+d,+a,+b).getTime(),pega:async()=>{const r=await fetch(`https://images.unsplash.com/photo-${id}?w=1800&q=80`);if(!r.ok)throw 0;return r.blob()}}});

// ---------- três versões ----------
const RODIZIO=['tarja','serra','colagem','selo','post','recorte','moldura','fogueira','pilha','cartaz','polaroid'];
function tiraEm(cv,pj,W,o={}){const U=W/(pj.n*100),d=dpr();cv.width=Math.round(W*d);cv.height=Math.round(125*U*d);cv.style.width=W+'px';cv.style.height=125*U+'px';const c=cv.getContext('2d');desenhar(c,pj,{...amb(o),U:cv.width/(pj.n*100),x0:o.x0||0,w:pj.n*100});return U}
function quadroEm(cv,pj,i,W,o={}){const d=o.d||dpr();cv.width=Math.round(W*d);cv.height=Math.round(W*1.25*d);cv.style.width=W+'px';cv.style.height=W*1.25+'px';desenhar(cv.getContext('2d'),pj,{...amb(o),U:cv.width/100,x0:i*100,w:100})}
const svgCorte=(h,ex)=>h<110?`<svg><line x1="3" x2="3" y1="1" y2="${h}" stroke="rgba(20,28,20,.4)" stroke-width="2.4" stroke-dasharray="5 4"/><line x1="3" x2="3" y1="1" y2="${h}" stroke="#fff" stroke-width="1.2" stroke-dasharray="5 4"/></svg>`:`<svg preserveAspectRatio="none"><line x1="3" x2="3" y1="0" y2="${ex-5}" stroke="#1a211b" stroke-width="1.6"/><line x1="3" x2="3" y1="${h+ex+5}" y2="${h+2*ex}" stroke="#1a211b" stroke-width="1.6"/><line x1="3" x2="3" y1="${ex+4}" y2="${h+ex-2}" stroke="rgba(20,28,20,.45)" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/><line x1="3" x2="3" y1="${ex+4}" y2="${h+ex-2}" stroke="#fff" stroke-width="2" stroke-dasharray="10 8" stroke-linecap="round"/></svg>`;
const cortesEm=(n,U,ex=20)=>Array.from({length:n-1},(_,i)=>`<div class="corte" style="left:${(i+1)*100*U}px;top:${-ex}px;bottom:${-ex}px">${svgCorte(125*U,ex)}</div>`).join('');
function mostrarVersoes(){
  const sel=escolher(listaFotos(),USAR,S.rodada);
  const R=rodizio();S.versoes=[0,1,2].map(i=>{const q=S.rodada*3+i,k=R[q%R.length],E=ESTILOS[k];return montar({...S.pj,els:[]},k,R.length<3?Math.floor(q/R.length):S.rodada,E.meu?escolher(listaFotos(),E.vagas||1,S.rodada):sel)});
  $('#v-resumo').textContent=S.fotos.size>sel.length?`${S.fotos.size} fotos, ${sel.length} escolhidas`:`${S.fotos.size} ${S.fotos.size>1?'fotos':'foto'}`;pintarVersoes(true);
}
function pintarVersoes(criar){
  const box=$('#v-lista');if(criar){box.textContent='';S.versoes.forEach((v,i)=>{const d=document.createElement('div');d.className='versao';d.innerHTML=`<button class="ver" data-v="${i}" aria-label="Ficar com ${esc(ESTILOS[v.estilo].nome)}"><canvas class="capa"></canvas><div class="tirinha"><canvas></canvas><div class="ct"></div></div></button><div class="v-pe"><span>${esc(ESTILOS[v.estilo].nome)}</span><button class="pil li" data-v="${i}">Ficar com este</button></div>`;box.append(d)})}
  const cs=getComputedStyle(box),px=k=>parseFloat(cs[k])||0,H=(box.clientHeight-px('paddingTop')-px('paddingBottom')-82)/(1.25*4/3),W=Math.min(H,pequena()?innerWidth*.78:(box.clientWidth-px('paddingLeft')-px('paddingRight')-2*px('columnGap'))/3);
  S.versoes.forEach((v,i)=>{const d=box.children[i],[a,b]=d.querySelectorAll('canvas');const w=Math.floor(Math.max(170,W));quadroEm(a,v,0,w,{fino:true});const wt=Math.round(w*Math.min(1,v.n/3)),U=tiraEm(b,v,wt);b.parentNode.style.width=wt+'px';d.querySelector('.ct').innerHTML=cortesEm(v.n,U,0)});
}
let _vn;$('#v-nome').addEventListener('input',e=>{S.pj.nome=e.target.value.trim();clearTimeout(_vn);_vn=setTimeout(()=>{S.versoes.forEach(v=>porNome(v,S.pj.nome));pintarVersoes()},90)});
function porNome(pj,n){pj.nome=n;pj.els.forEach(e=>{if(e.chave==='titulo')e.txt=n||'Nosso encontro'})}
async function ficar(i){S.pj=S.versoes[i];ir('editor');await gravarFotos([...S.fotos.values()]);salvar()}

// ---------- editor ----------
let _q=0;function pedir(){if(_q)return;_q=requestAnimationFrame(()=>{_q=0;const t=document.body.dataset.tela;if(t==='editor'&&S.pj)pintar();else if(t==='versoes')pintarVersoes();else if(t==='previa')pintarPrevia();else if(t==='ordem')pintarOrdemTira();else if(t==='story')pintarStory();else if(t==='revisao')pintarRevisao()})}
function abrirEditor(){pintarFichaBotao();$('#e-nome').value=S.pj.nome;porAba(S.aba);medir();pintarTudo()}
function medir(){
  const m=$('#mesa'),h=Math.max(90,m.clientHeight-74),cs=getComputedStyle(m),w=m.clientWidth-parseFloat(cs.paddingLeft)*2-70;
  const tudo=pequena()?h/125:Math.max(Math.min(w/(S.pj.n*100),h/125),.6);
  S.tudo=tudo;S.U=Math.round(tudo*S.zoom*100)/100;
}
function pintarTudo(){cuidarRecortes();pintar();pintarAlcas();pintarNums();pintarBarra()}
function pintar(){
  const{pj,U}=S,q=$('#quadros'),d=dpr(),f=$('#fita');f.style.width=pj.n*100*U+'px';f.style.height=125*U+'px';
  while(q.children.length<pj.n)q.append(document.createElement('canvas'));while(q.children.length>pj.n)q.lastChild.remove();
  [...q.children].forEach((c,i)=>{const w=Math.round(100*U*d),h=Math.round(125*U*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=100*U+'px';c.style.height=125*U+'px'}
    desenhar(c.getContext('2d'),pj,{...amb({editor:true,fino:U*d>2.2,pular:S.modo==='escrever'?S.sel:null}),U:w/100,x0:i*100,w:100})});
  const k=pj.n+'|'+U;const ct=$('#cortes');if(ct.dataset.k!==k){ct.dataset.k=k;ct.innerHTML=cortesEm(pj.n,U)}
}
const comFaixa=e=>e.t==='quadro'||e.t==='fita'; // texto que se repete
const nomeEl=e=>e.t==='foto'?'Foto':e.t==='quadro'?'Moldura de texto':e.t==='fita'?'Fita de texto':e.t==='des'?'Desenho':e.t==='txt'?'Texto: '+(e.txt.trim()||'vazio'):'Elemento';
function porCaixa(d,e,g=0){const b=caixa(e),U=S.U;d.style.cssText=`left:${b.x*U-g}px;top:${b.y*U-g}px;width:${b.w*U+2*g}px;height:${b.h*U+2*g}px;${e.rot?`transform:rotate(${e.rot}deg)`:''}`}
function pintarAlcas(){
  const c=$('#camada'),foco=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.id:null;c.textContent='';c.classList.toggle('solta',!!S.sel||S.grupo.size>0);c.classList.toggle('riscando',riscando());
  S.pj.els.forEach(e=>{const d=document.createElement('div');d.className='alca'+(e.id===S.sel||S.grupo.has(e.id)?' sel':'');d.dataset.id=e.id;d.dataset.t=e.t;d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label',nomeEl(e));const vz=vazado(e);if(vz){d.classList.add('vz');d.innerHTML=vz}porCaixa(d,e);c.append(d)});
  S.grupo.forEach(i=>{const e=pega(i);if(!e){S.grupo.delete(i);return}const ct=document.createElement('div');ct.className='contorno leve';ct.dataset.g=i;porCaixa(ct,e,e.t==='txt'?4:0);c.append(ct)});
  if(S.grupo.size>1){const ct=document.createElement('div');ct.className='contorno';ct.id='contornoG';ct.innerHTML='<b data-c="nw"></b><b data-c="ne"></b><b data-c="sw"></b><b data-c="se"></b>';c.append(ct);porContornoG()}
  const e=S.sel&&pega(S.sel);
  if(e&&S.modo==='enquadrar'){const f=S.fotos.get(e.foto),j=janela(e),r=recorte(e,f),U=S.U,g=document.createElement('img');g.className='fantasma';g.src=f.url;const w=j.w/r.w,h=j.h/r.h,b=caixa(e);
    const bx=document.createElement('div');bx.style.cssText=`position:absolute;pointer-events:none;left:${b.x*U}px;top:${b.y*U}px;width:${b.w*U}px;height:${b.h*U}px;transform:rotate(${e.rot||0}deg)`;g.style.cssText=`left:${(j.x-r.x*w)*U}px;top:${(j.y-r.y*h)*U}px;width:${w*U}px;height:${h*U}px;max-width:none`;
    const x0=j.x*U,y0=j.y*U,x1=(j.x+j.w)*U,y1=(j.y+j.h)*U,gx=(j.x-r.x*w)*U,gy=(j.y-r.y*h)*U;g.style.clipPath=`path(evenodd,"M0 0H${w*U}V${h*U}H0ZM${x0-gx} ${y0-gy}H${x1-gx}V${y1-gy}H${x0-gx}Z")`;bx.append(g);
    const ct=document.createElement('div');ct.className='contorno';ct.style.cssText=`left:${x0-3}px;top:${y0-3}px;width:${x1-x0+6}px;height:${y1-y0+6}px`;bx.append(ct);c.append(bx)}
  else if(e&&S.modo!=='escrever'){const ct=document.createElement('div');ct.className='contorno';ct.id='contorno';ct.innerHTML='<b data-c="nw"></b><b data-c="ne"></b><b data-c="sw"></b><b data-c="se"></b>'+(e.t!=='foto'||e.m||e.ef||e.forma?'<b data-c="giro"></b>':'');porCaixa(ct,e,e.t==='txt'?10:0);c.append(ct)}
  if(foco){const a=c.querySelector(`[data-id="${foco}"]`);a&&a.focus({preventScroll:true})}
}
function atualizarCaixa(e){const d=$(`#camada .alca[data-id="${e.id}"]`);if(d)porCaixa(d,e);const g=$(`#camada [data-g="${e.id}"]`);if(g)porCaixa(g,e,e.t==='txt'?4:0);const c=$('#contorno');if(c&&e.id===S.sel)porCaixa(c,e,e.t==='txt'?10:0)}
function quadrosDe(e){const b=caixa(e),o=[];for(let i=0;i<S.pj.n;i++)if(b.x+b.w>i*100+1.5&&b.x<(i+1)*100-1.5)o.push(i+1);return o}
function pintarNums(){const on=S.quadro!=null?[S.quadro+1]:selecionados().flatMap(quadrosDe);$('#nums').innerHTML=Array.from({length:S.pj.n},(_,i)=>`<button data-q="${i}" class="${on.includes(i+1)?'on':''}" aria-label="Quadro ${i+1}" style="left:${(i+.5)*100*S.U}px">${i+1}</button>`).join('')}
function pintarBarra(){
  const b=$('#barra');if(riscando()){b.classList.remove('lilas');return barraLivre(b)}const e=S.sel&&pega(S.sel),B=(a,t,i='',c='')=>`<button data-a="${a}" class="${c}" ${t?'':`aria-label="${{desfazer:'Desfazer',refazer:'Refazer',menor:'Diminuir zoom',maior:'Aumentar zoom',apagar:'Tirar','letra-menor':'Letra menor','letra-maior':'Letra maior',mais:'Mais opções',alinhar:'Alinhar o texto'}[a]}" title="${{desfazer:'Desfazer',refazer:'Refazer',menor:'Diminuir zoom',maior:'Aumentar zoom',apagar:'Tirar','letra-menor':'Letra menor','letra-maior':'Letra maior',mais:'Mais opções',alinhar:'Alinhar o texto'}[a]}"`} ${a==='desfazer'&&!S.hist.length||a==='refazer'&&!S.fut.length?'disabled':''}>${i?IC[i]||i:''}${t}</button>`;
  b.classList.toggle('lilas',S.modo==='trocar');let h;
  const cores=()=>paleta().slice(0,e.t==='txt'?4:7).map(c=>`<button class="cor" data-a="cor" data-c="${c}" aria-label="Cor ${c}" aria-pressed="${e.c===c}"><i style="background:${c}"></i></button>`).join('')+(e.t==='txt'?'':`<label class="cor mais-cor" title="Outra cor"><i></i><input type="color" id="cor-livre" value="${e.c}" aria-label="Outra cor"></label>`);
  if(S.quadro!=null)h=`<span class="t">Quadro ${S.quadro+1}</span><hr>${B('tirar-quadro','Tirar quadro','lixo')}${B('solta','Pronto','','e')}`;
  else if(S.grupo.size)h=`<span class="t">${S.grupo.size} selecionados</span><hr>`+(selecionados().some(x=>x.t==='txt')?B('fontes','Fonte')+B('destaque','Destaque','marca'):'')+(selecionados().some(x=>x.t==='foto')?B('efeitos','Efeitos','efeito'):'')+(ajustaveis().length?B('ajustar','Ajustar','ajuste'):'')+B('juntar',selecionados()[0].gr&&selecionados().every(x=>x.gr===selecionados()[0].gr)?'Separar':'Juntar','junta')+'<hr>'+B('mais','','pts','q')+B('apagar','','lixo','q');
  else if(!e)h=B('desfazer','','volta','q')+B('refazer','','vai','q')+'<hr>'+B('desenhar','Desenhar','caneta')+B('criar','Criar forma','formas')+'<hr>'+B('outro-jeito','Montar de outro jeito','troca')+'<hr>'+B('ordem','Ordem')+B('fundo','Cor do fundo','fundo')+'<hr>'+B('menor','','menos','q')+B('tudo','Tudo')+B('maior','','mais','q')+'<hr class="so-mouse">'+B('atalhos','','tecla','q so-mouse');
  else if(S.modo==='trocar')h=`<span class="t">Toque numa foto aqui embaixo</span>${B('solta','Cancelar')}`;
  else if(S.modo==='enquadrar')h=`<span class="t" style="padding:0 12px">${IC.foto}</span><input type="range" id="zoom-foto" min="1" max="3" step="0.01" value="${e.z||1}" aria-label="Aproximar a foto">${B('solta','Pronto','','e')}`;
  else if(S.modo==='legenda')h=(comFaixa(e)?`<input type="text" id="legenda" maxlength="60" aria-label="Texto que se repete" placeholder="Texto que se repete" value="">${B('solta','Pronto','','e')}`:'')+(e.m==='post'?`<input type="text" id="perfil" maxlength="30" aria-label="Perfil" placeholder="Perfil" value="">`:'')+(comFaixa(e)?'':`<input type="text" id="legenda" maxlength="70" aria-label="Legenda" placeholder="Legenda" value="">${B('solta','Pronto','','e')}`);
  else if(e.t==='foto')h=B('desfazer','','volta','q')+'<hr>'+B('enquadrar','Enquadrar','foto')+B('trocar','Trocar','troca')+B('efeitos','Efeitos','efeito')+(e.m?B('legenda','Legenda'):'')+'<hr>'+B('mais','','pts','q')+B('apagar','','lixo','q');
  else if(e.t==='txt')h=B('desfazer','','volta','q')+'<hr>'+B('escrever','Escrever')+B('fontes','Fonte')+B('destaque','Destaque','marca')+B('letra-menor','','A−','q')+B('letra-maior','','A+','q')+(e.linha||e.repete?'':B('alinhar','',e.al==='c'?'alC':e.al==='d'?'alD':'alE','q'))+'<hr>'+cores()+'<hr>'+B('mais','','pts','q')+B('apagar','','lixo','q');
  else h=B('desfazer','','volta','q')+'<hr>'+(e.t==='img'?'':(comFaixa(e)?B('legenda','Escrever')+B('fontes','Fonte'):'')+B('ajustar','Ajustar','ajuste')+'<hr>'+cores()+'<hr>')+B('mais','','pts','q')+B('apagar','','lixo','q');
  b.innerHTML=h;
  if(S.modo==='legenda'){const l=$('#legenda');const qd=comFaixa(e);l.value=qd?e.txt:e.leg||'';const p=$('#perfil');if(p){p.value=S.pj.perfil||apelido(S.pj.nome);p.oninput=()=>{S.pj.perfil=p.value.trim();pedir()}}l.oninput=()=>{if(qd){e.txt=l.value;if(e.chave)S.pj.textos[e.chave]=e.txt;pedir();return}e.leg=l.value;S.pj.legendas[e.foto]=l.value;pedir()};l.focus();l.select()}
  const cl=$('#cor-livre');if(cl)cl.onchange=()=>mudar(()=>{e.c=cl.value;delete e.ct});
  const z=$('#zoom-foto');if(z)z.oninput=()=>{e.z=+z.value;pedir();pintarAlcas()};
}
function escolherEl(id,modo=null){if(S.modo==='escrever')fecharTexto();if(['enquadrar','legenda'].includes(S.modo))marcar();S.grupo.clear();$('#fontes').hidden=$('#pop').hidden=true;S.sel=id;S.quadro=null;S.modo=modo;$('#corpo').classList.toggle('trocando',modo==='trocar');pintarAlcas();pintarNums();pintarBarra();pedir()}

// desfazer: guarda o estado anterior a cada mudança concluída
let _antes=null;
function lembrar(){if(!_antes)_antes=JSON.stringify(S.pj)}
function marcar(){if(!_antes)return;const a=_antes;_antes=null;if(a===JSON.stringify(S.pj))return;S.hist.push(a);if(S.hist.length>60)S.hist.shift();S.fut=[];salvar()}
function mudar(f){marcar();lembrar();f();marcar();if(S.sel&&!pega(S.sel))S.sel=S.modo=null;S.grupo.forEach(i=>{if(!pega(i))S.grupo.delete(i)});medir();pintarTudo();pintarPasta()}
function voltar(de,para){if(S.modo==='escrever')fecharTexto();marcar();if(!de.length)return;para.push(JSON.stringify(S.pj));S.pj=JSON.parse(de.pop());acudirFotos();S.grupo.clear();S.sel=S.quadro=S.modo=null;$('#e-nome').value=S.pj.nome;pintarFichaBotao();medir();pintarTudo();pintarPasta();salvar()}
let _s;function salvar(){clearTimeout(_s);_s=setTimeout(async()=>{const pj=clone(S.pj);try{const c=tela(400,500);desenhar(c.getContext('2d'),pj,{...amb(),U:4,x0:0,w:100});await banco.por('projetos',[{id:pj.id,pj,quando:Date.now(),capa:c.toDataURL('image/jpeg',.8)}])}catch(e){console.warn(e)}},700)}

// texto direto na tira
function escrever(){
  const e=pega(S.sel);if(!e)return;marcar();lembrar();S.modo='escrever';pintarAlcas();pintarBarra();pedir();
  const t=document.createElement('textarea'),v=comDica(e),k=compor(v),b=caixa(e),U=S.U;t.value=e.txt;t.setAttribute('aria-label','Escrever texto');t.placeholder=e.dica||DICA;
  t.style.cssText=`left:${b.x*U}px;top:${b.y*U}px;width:${(b.w+(e.linha?0:3))*U}px;height:${b.h*U}px;font:${fonteCSS(e,k.s*U)};line-height:${k.s*(e.lh||1)*U}px;letter-spacing:${e.ls||0}em;color:${e.c};text-align:${e.al==='c'?'center':e.al==='d'?'right':'left'};text-transform:${e.alta?'uppercase':'none'};white-space:${e.linha?'nowrap':'pre-wrap'}`;
  $('#camada').append(t);$('#camada').classList.add('solta');
  t.oninput=()=>{e.txt=t.value;const n=comDica(e),q=compor(n);t.style.fontSize=q.s*U+'px';t.style.lineHeight=q.s*(e.lh||1)*U+'px';const c=caixa(e);t.style.top=c.y*U+'px';t.style.height=Math.max(c.h*U,t.scrollHeight)+'px'};
  t.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Escape'||(ev.key==='Enter'&&(e.chave==='titulo'||ev.ctrlKey))){ev.preventDefault();fecharTexto()}};t.onblur=()=>setTimeout(()=>{if(t.isConnected)fecharTexto()},0);t.focus();t.select();
}
function fecharTexto(){
  if(S.modo!=='escrever')return;S.modo=null;const e=pega(S.sel);if(e){if(e.chave==='titulo'){const n=e.txt.replace(/\s+/g,' ').trim();porNome(S.pj,n);$('#e-nome').value=n}else if(e.chave&&e.txt.trim())e.linha&&!e.cabe&&!e.repete&&(e.w=largura(e,letrasDe(e).replace(/\n/g,' '))*e.s+.5);if(e.chave)S.pj.textos[e.chave]=e.txt;else if(!e.txt.trim()){S.pj.els=S.pj.els.filter(x=>x!==e);S.sel=null}}
  marcar();pintarTudo();
}
$('#e-nome').addEventListener('focus',()=>{marcar();lembrar()});$('#e-nome').addEventListener('input',e=>{porNome(S.pj,e.target.value.trim());pedir();pintarAlcas()});$('#e-nome').addEventListener('change',marcar);

// ---------- arrastar ----------
function arrasto(ev,{mover,soltar,limiar=5,cancelar}){
  const x0=ev.clientX,y0=ev.clientY,id=ev.pointerId;let ativo=false;
  const m=e=>{if(e.pointerId!==id)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(!ativo&&Math.hypot(dx,dy)<limiar)return;if(!ativo){ativo=true;document.body.style.cursor='grabbing'}e.preventDefault();mover(dx,dy,e)};
  const f=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',m);removeEventListener('pointerup',f);removeEventListener('pointercancel',f);document.body.style.cursor='';if(e.type==='pointercancel'){if(cancelar)cancelar();else if(ativo)soltar(true,e)}else soltar(ativo,e)};
  addEventListener('pointermove',m,{passive:false});addEventListener('pointerup',f);addEventListener('pointercancel',f);
}
const guias=(xs=[],ys=[])=>{$$('.guia').forEach(g=>g.remove());const f=$('#cortes'),U=S.U;xs.forEach(x=>f.insertAdjacentHTML('beforeend',`<div class="guia" style="left:${x*U-1.5}px;top:-20px;bottom:-20px;width:3px"></div>`));ys.forEach(y=>f.insertAdjacentHTML('beforeend',`<div class="guia" style="top:${y*U-1}px;left:0;right:0;height:2px"></div>`))};
// encaixe leve nos cortes, no meio dos quadros e nas margens
function encaixar(pts,alvos,fol){let m=null;for(const p of pts)for(const a of alvos){const d=a-p;if(Math.abs(d)<fol&&(!m||Math.abs(d)<Math.abs(m.d)))m={d,a}}return m}
function alvosX(){const o=[];for(let i=0;i<=S.pj.n;i++){o.push(i*100);if(i<S.pj.n)o.push(i*100+50,i*100+8,i*100+92)}return o}
let dicaT;function dizer(t){const b=$('#barra');b.classList.add('lilas');b.innerHTML=`<span class="t">${t}</span>`}
const frase=q=>q.length>1?`Aparece no ${q.slice(0,-1).join(', ')} e no ${q[q.length-1]}`:q.length?`Fica no quadro ${q[0]}`:'Solte dentro do carrossel';
function rolar(e){const r=$('#mesa').getBoundingClientRect();if(e.clientX<r.left+50)$('#mesa').scrollLeft-=14;else if(e.clientX>r.right-50)$('#mesa').scrollLeft+=14}
$('#camada').addEventListener('pointerdown',ev=>{
  if(ev.button)return;const c=ev.target.closest('[data-c]');if(ev.target.tagName==='TEXTAREA')return;
  if(c){ev.preventDefault();return S.grupo.size?redimensionarGrupo(ev,c.dataset.c):redimensionar(ev,c.dataset.c)}
  const a=ev.target.closest('.alca');if(!a)return;
  const id=a.dataset.id,e=pega(id);if(ev.shiftKey&&ev.pointerType!=='touch'){ev.preventDefault();return lacar(ev,()=>alternar(id))}
  if(e.gr&&S.sel!==id&&!S.grupo.has(id)&&ev.pointerType!=='touch'){tocar(id);if(S.grupo.has(id)){ev.preventDefault();return arrastarGrupo(ev,id,true)}}
  if(S.grupo.has(id)){ev.preventDefault();return arrastarGrupo(ev,id)}if(S.modo==='escrever')fecharTexto();
  if(S.modo==='enquadrar'&&id===S.sel){ev.preventDefault();const f=S.fotos.get(e.foto),j=janela(e),ox=e.ox??.5,oy=e.oy??.45,r=recorte(e,f),g=-(e.rot||0)*Math.PI/180;
    return arrasto(ev,{limiar:1,mover(dx,dy){const X=(dx*Math.cos(g)-dy*Math.sin(g))/S.U,Y=(dx*Math.sin(g)+dy*Math.cos(g))/S.U,lx=1-r.w,ly=1-r.h;if(lx>.001)e.ox=Math.min(1,Math.max(0,ox-X/j.w*r.w/lx));if(ly>.001)e.oy=Math.min(1,Math.max(0,oy-Y/j.h*r.h/ly));pedir();pintarAlcas()},soltar(){}})}
  // no toque, o dedo primeiro escolhe e depois arrasta; assim a tira continua rolando
  if(ev.pointerType==='touch'&&S.sel!==id)return arrasto(ev,{limiar:10,mover(){},soltar(m){if(!m)tocar(id)},cancelar(){}});
  if(e.fd&&S.sel!==id){ev.preventDefault();return lacar(ev,()=>escolherEl(id))} // cor de fundo de um trecho: arrastar por cima seleciona
  const ja=S.sel===id,x0=e.x,y0=e.y,b0=caixa(e);
  arrasto(ev,{limiar:ev.pointerType==='touch'?9:5,
    mover(dx,dy,p){if(!S.arr){S.arr=true;escolherEl(id);marcar();lembrar();praFrente(e)}
      const U=S.U;let x=x0+dx/U,y=y0+dy/U;const bx=b0.x+dx/U,by=b0.y+dy/U,fol=7/U,mx=encaixar([bx,bx+b0.w/2,bx+b0.w],alvosX(),fol),my=encaixar([by,by+b0.h/2,by+b0.h],[0,8,62.5,117,125],fol);
      if(mx)x+=mx.d;if(my)y+=my.d;e.x=x;e.y=y;guias(mx?[mx.a]:[],my?[my.a]:[]);rolar(p);atualizarCaixa(e);pintarNums();dizer(frase(quadrosDe(e)));pedir()},
    soltar(moveu){guias();if(moveu){S.arr=false;const b=caixa(e);if(b.x+b.w<3||b.x>S.pj.n*100-3||b.y>122||b.y+b.h<3){S.pj.els=S.pj.els.filter(z=>z!==e);S.sel=null;avisar('Saiu do carrossel. Desfazer traz de volta.')}marcar();pintarTudo();pintarPasta()}
      else if(ja&&e.t==='txt')escrever();else if(ja&&e.t==='foto'&&S.modo!=='enquadrar'){marcar();lembrar();escolherEl(id);lembrar();S.modo='enquadrar';pintarAlcas();pintarBarra()}else escolherEl(id)}});
});
// quem é arrastado passa para a frente; foto fica acima das fotos e abaixo dos textos
function praFrente(e){const l=S.pj.els.filter(x=>x!==e);let i=l.length;if(e.t==='foto'){i=0;l.forEach((x,k)=>{if(x.t==='foto')i=k+1})}l.splice(i,0,e);S.pj.els=l;pintarAlcas()}
function redimensionar(ev,c){
  const e=pega(S.sel),b=caixa(e),o=clone(e),k0=e.t==='txt'?compor(comDica(e)).s:0;marcar();lembrar();const oe=c.includes('w'),no=c.includes('n');
  const cx=b.x+b.w/2,cy=b.y+b.h/2,fr=$('#fita').getBoundingClientRect();
  arrasto(ev,{limiar:2,mover(dx,dy,p){const U=S.U;
    if(c==='giro'){let g=Math.atan2((p.clientY-fr.top)/U-cy,(p.clientX-($('#fita').getBoundingClientRect().left))/U-cx)*180/Math.PI-90;g=((g+540)%360)-180;if(Math.abs(g)<4)g=0;e.rot=Math.round(g*2)/2}
    else if(e.rot&&(e.t==='foto'&&!e.m||e.t==='forma'&&ESTICA.has(e.k)!==p.shiftKey)){ // tombado: o canto oposto fica parado
      const g=e.rot*Math.PI/180,X=(dx*Math.cos(g)+dy*Math.sin(g))/U,Y=(dy*Math.cos(g)-dx*Math.sin(g))/U,mn=e.t==='foto'?10:Math.min(3,b.w,b.h),w=Math.max(mn,b.w+(oe?-X:X)),h=Math.max(mn,b.h+(no?-Y:Y)),a=(oe?-1:1)*(w-b.w)/2,q=(no?-1:1)*(h-b.h)/2;
      Object.assign(e,{w,h,x:cx+a*Math.cos(g)-q*Math.sin(g)-w/2,y:cy+a*Math.sin(g)+q*Math.cos(g)-h/2})}
    else if(e.t==='foto'&&!e.m||e.t==='forma'&&ESTICA.has(e.k)!==p.shiftKey){const mn=e.t==='foto'?10:Math.min(3,b.w,b.h);let x1=b.x,x2=b.x+b.w,y1=b.y,y2=b.y+b.h;oe?x1+=dx/U:x2+=dx/U;no?y1+=dy/U:y2+=dy/U;const f=7/U,mx=encaixar([oe?x1:x2],alvosX(),f),my=encaixar([no?y1:y2],[0,8,62.5,117,125],f);if(mx)oe?x1+=mx.d:x2+=mx.d;if(my)no?y1+=my.d:y2+=my.d;guias(mx?[mx.a]:[],my?[my.a]:[]);
      if(x2-x1<mn)oe?x1=x2-mn:x2=x1+mn;if(y2-y1<mn)no?y1=y2-mn:y2=y1+mn;Object.assign(e,{x:x1,y:y1,w:x2-x1,h:y2-y1})}
    else{const g=(e.rot||0)*Math.PI/180,X=(dx*Math.cos(g)+dy*Math.sin(g))/U,f=Math.max(.15,Math.min(8,(b.w+(oe?-X:X))/b.w));e.w=o.w*f;if(e.t==='txt'){e.s=k0*f;if(e.cabe)e.cabe=e.w;if(e.auto)e.auto={linhas:compor(comDica(o)).l.length};const h=caixa(e).h;e.x=oe?b.x+b.w-e.w:b.x;const topo=no?b.y+b.h-h:b.y;e.y=e.anc==='b'?topo+h:topo}else{escalar(e,o,f);e.x=oe?b.x+b.w-e.w:b.x;e.y=no?b.y+b.h-e.h:b.y}}
    atualizarCaixa(e);pintarNums();pedir()},soltar(){guias();marcar();pintarTudo()}});
}
$('#mesa').addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.alca,.contorno,textarea,button'))return;if(e.offsetY>e.currentTarget.clientHeight&&e.target.id==='mesa')return;const solta=()=>{if(S.sel||S.quadro!=null||S.grupo.size)escolherEl(null)};if(e.pointerType==='touch')return solta();e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();lacar(e,solta)});
$('#camada').addEventListener('keydown',ev=>{const a=ev.target.closest('.alca');if(!a)return;const e=pega(a.dataset.id);
  if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();if(S.sel===e.id&&e.t==='txt')escrever();else escolherEl(e.id)}});
$('#nums').addEventListener('click',ev=>{const b=ev.target.closest('[data-q]');if(!b)return;const q=+b.dataset.q,era=S.quadro===q;escolherEl(null);if(!era){S.quadro=q;pintarNums();pintarBarra()}});

function porNaMoldura(e,fid){const f=S.fotos.get(fid);e.foto=fid;e.z=1;delete e.mira;focar(e,f);if(e.m)e.leg=S.pj.legendas[fid]??momento(f);S.pj.els.forEach(t=>{if(t.t==='txt'&&t.de===e.id&&S.pj.textos[t.chave]===undefined)t.txt=momento(f).replace(', ',',\n')})}
const molduras=()=>S.pj.els.filter(e=>e.t==='foto').sort((a,b)=>a.x+a.w/2-b.x-b.w/2);
function novaFoto(f,cx,cy){const a=f.w/f.h,w=a>1?64:44,h=w/a;const e={id:uid(),t:'foto',foto:f.id,x:cx-w/2,y:Math.max(4,Math.min(121-h,cy-h/2)),w,h,r:0};const irma=molduras()[1]||molduras()[0];if(irma&&irma.m){e.m=irma.m;e.rot=2;e.h=e.m==='post'?alturaPost(w,Math.min(h,78)):alturaPola(w,Math.min(h,84));e.y=Math.max(4,Math.min(121-e.h,cy-e.h/2));e.leg=S.pj.legendas[f.id]??momento(f)}focar(e,f);S.pj.els.push(e);S.sel=e.id;return e}
const meioVisivel=()=>{const m=$('#mesa').getBoundingClientRect(),f=$('#fita').getBoundingClientRect();return Math.max(30,Math.min(S.pj.n*100-30,(m.left+m.width/2-f.left)/S.U))};
const naTira=e=>{const f=$('#fita').getBoundingClientRect();return e.clientX>f.left&&e.clientX<f.right&&e.clientY>f.top&&e.clientY<f.bottom?{x:(e.clientX-f.left)/S.U,y:(e.clientY-f.top)/S.U}:null};
// tirar uma foto da bandeja e levar para a tira
$('#corpo').addEventListener('pointerdown',ev=>{
  const m=ev.target.closest('.mini[data-f]');if(!m||ev.button)return;const f=S.fotos.get(m.dataset.f);let v=null,alvo=null;
  arrasto(ev,{limiar:ev.pointerType==='touch'?12:6,
    mover(dx,dy,p){if(!v){v=new Image();v.src=f.url;v.className='voando';const w=Math.max(120,Math.min(300,64*S.U));v.style.width=w+'px';document.body.append(v);m.classList.add('indo');if(S.sel)escolherEl(null)}
      v.style.left=p.clientX+'px';v.style.top=p.clientY+'px';rolar(p);$$('.alca.alvo').forEach(a=>a.classList.remove('alvo'));alvo=null;const t=naTira(p);
      if(t){const a=document.elementsFromPoint(p.clientX,p.clientY).find(x=>x.classList&&x.classList.contains('alca')&&x.dataset.t==='foto');if(a){alvo=a.dataset.id;a.classList.add('alvo');dizer('Solte para trocar por esta')}else dizer(frase([Math.floor(t.x/100)+1]))}else dizer('Leve até o carrossel')},
    cancelar(){v&&v.remove();m.classList.remove('indo');pintarBarra()},
    soltar(moveu,p){if(v)v.remove();m.classList.remove('indo');
      if(!moveu){if(S.modo==='trocar'&&S.sel){const e=pega(S.sel);S.modo=null;$('#corpo').classList.remove('trocando');mudar(()=>porNaMoldura(e,f.id));return}mudar(()=>novaFoto(f,meioVisivel(),62));avisar('Foto colocada. Arraste para onde quiser.');return}
      const t=naTira(p);if(!t){pintarBarra();return}if(alvo)mudar(()=>porNaMoldura(pega(alvo),f.id));else mudar(()=>novaFoto(f,t.x,t.y))}});
});

// ---------- pasta ----------
function porAba(a){S.criando=null;if(S.unindo)fecharUnir();S.aba=a;$('#editor').dataset.aba=a;modoExcluir(false);$$('#abas button').forEach(b=>{b.setAttribute('aria-selected',b.dataset.aba===a)});if(a==='estilo'){S.grupo.clear();S.sel=S.quadro=S.modo=null;S.estilo=S.pj.estilo}pintarPasta()}
$('#abas').addEventListener('click',e=>{const b=e.target.closest('[data-aba]');if(!b)return;if(S.modo==='escrever')fecharTexto();marcar();porAba(b.dataset.aba);if(b.dataset.aba!=='estilo'){medir();pintarTudo()}});
function pintarPasta(){
  const c=$('#corpo');$('#n-fotos').textContent=S.fotos.size;
  if(S.aba==='fotos'){const u={};molduras().forEach(e=>{const s=u[e.foto]||(u[e.foto]=new Set());quadrosDe(e).forEach(q=>s.add(q))});
    const rol=c.querySelector('.bandeja')?c.querySelector('.bandeja').scrollLeft:0,l=listaFotos(),dentro=l.filter(f=>u[f.id]).sort((a,b)=>Math.min(...u[a.id])-Math.min(...u[b.id])),fora=l.filter(f=>!u[f.id]);
    c.innerHTML='<div class="bandeja">'+`<button class="mini junta" data-a="mais-fotos">${IC.mais}Mais fotos</button><button class="mini junta" data-a="album">${novas().length?`<span class="bola">${novas().length} para ver</span>`:IC.album}Álbum ao vivo</button>`+[...dentro,...fora].map(f=>`<button class="mini" data-f="${f.id}" aria-label="Foto${u[f.id]?' no quadro '+[...u[f.id]].join(' e '):''}"><img alt="" draggable="false" width="${f.w}" height="${f.h}" src="${f.url}">${u[f.id]&&u[f.id].size?`<u>${[...u[f.id]].sort((a,b)=>a-b).join(', ')}</u>`:''}${TX}</button>`).join('')+'</div>';c.firstChild.scrollLeft=rol}
  else if(S.aba==='elementos'){
    const rol=(c.querySelector('.grade')||{}).scrollTop||0,rol2=(c.firstChild||{}).scrollTop||0;const meus_=[...S.pecas.values()].filter(p=>!p.fora),tr=Object.keys(TRACOS).filter(k=>!OCULTOS.has('tr:'+k)),pe=PECAS_E.filter(p=>!OCULTOS.has('pe:'+p.k));c.innerHTML=`<div class="elems"><div class="pecas"><div class="fazer"><button data-a="desenhar">${IC.caneta}<b>Desenhar</b></button><button data-a="criar">${IC.formas}<b>Criar forma</b></button><button data-a="peca-nova">${IC.mais}<b><span class="so-g">Trazer do</span><span class="so-p">Do</span> Figma</b><small>Copie lá e cole aqui</small></button></div><div class="grade">${meus_.length?'<h2>Seus elementos</h2>':''}${meus_.map(p=>`<button class="peca" data-p="${p.id}" aria-label="Usar elemento"><img alt="" src="${p.url}">${TX}</button>`).join('')}${pe.length?'<h2>Peças dos estilos</h2>':''}${pe.map(p=>`<button class="peca pronta" data-pe="${p.k}" aria-label="${p.nome}" title="${p.nome}"><canvas></canvas>${TX}</button>`).join('')}<h2>Formas</h2>${gradeFormas()}${tr.length?'<h2>Desenhos</h2>':''}${tr.map(k=>`<button class="peca" data-tr="${k}" aria-label="Desenho ${k}"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${TRACOS[k]}"/></svg>${TX}</button>`).join('')}${botaoVoltar('')}</div></div>
    <div class="escrever"><h2>Escrever<button class="mf" data-a="mais-fonte">Adicionar fonte</button></h2><button data-tx="titulo"><span style="font:400 40px/1 Boska">Título</span><small>Grande</small></button><button data-tx="frase"><span style="font:400 24px/1 Boska">Uma frase</span><small>Média</small></button><button data-tx="legenda"><span style="font:500 18px/1 Switzer">Legenda</span><small>Pequena</small></button><button data-tx="nome"><span class="tarjado">Com tarja</span><small>Destaque</small></button></div></div>`;vestirFormas();vestirProntas();c.querySelector('.grade').scrollTop=rol;c.firstChild.scrollTop=rol2}
  else if(S.aba==='cores')pintarCores();
  else if(S.unindo)pintarUnir();
  else pintarEstilos();
}
const fotosEmUso=()=>{const v=new Set(),o=[];molduras().forEach(e=>{if(!v.has(e.foto)&&S.fotos.has(e.foto)){v.add(e.foto);o.push(S.fotos.get(e.foto))}});return o.length?o:escolher(listaFotos())};
let _tiras={};const L0=()=>estilosVisiveis()[0];
function pintarEstilos(){
  const c=$('#corpo'),sel=fotosEmUso(),L=estilosVisiveis();if(!L.includes(S.estilo))S.estilo=L[0];_tiras={};c.innerHTML=`<div class="est"><nav aria-label="Estilos"><div class="nomes">${L.map(k=>`<button data-est="${k}" aria-pressed="${k===S.estilo}">${esc(ESTILOS[k].nome)}</button>`).join('')}</div><button class="duo g" data-a="usar-estilo" style="all:unset"></button><div class="guarda"><button class="pil li" data-a="unir">Unir estilos</button><button class="pil li" data-a="guardar-estilo">Salvar estilo</button></div></nav><div class="roda">${L.map(k=>`<button class="faixa" data-est="${k}" aria-label="Estilo ${esc(ESTILOS[k].nome)}" aria-pressed="${k===S.estilo}"><canvas></canvas>${TX}</button>`).join('')}${botaoVoltar('est')}</div></div>`;
  c.querySelector('[data-a="usar-estilo"]').outerHTML=`<button class="duo g" data-a="usar-estilo"><b></b><i>${IC.dir}</i></button>`;
  const r=c.querySelector('.roda'),W=r.clientWidth-parseFloat(getComputedStyle(r).paddingRight);
  c.querySelectorAll('.faixa').forEach(b=>{const k=b.dataset.est;_tiras[k]=k===S.pj.estilo?S.pj:montar(S.pj,k,S.pj.semente,fotosPara(k,sel));b.style.width=W+'px';tiraEm(b.firstChild,_tiras[k],W)});verEstilo(S.estilo,false);
}
function verEstilo(k,rola=true){S.estilo=k;$$('#corpo [data-est]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.est===k));$('#corpo [data-a="usar-estilo"] b').textContent=k===S.pj.estilo?(ESTILOS[k].nome.length>8?'Continuar':'Continuar com '+ESTILOS[k].nome):'Usar '+ESTILOS[k].nome;const f=$(`#corpo .faixa[data-est="${k}"]`),r=$('#corpo .roda'),nm=$(`#corpo .nomes [data-est="${k}"]`),no=nm.parentElement;no.scrollTop=nm.offsetTop-no.offsetTop-no.clientHeight/2+nm.offsetHeight/2;if(pequena())no.scrollLeft=nm.offsetLeft-no.offsetLeft-60;r.scrollTo({top:f.offsetTop-r.offsetTop-(r.clientHeight-f.offsetHeight)/2,behavior:rola?'smooth':'auto'})}

// ---------- elementos ----------
async function vestirPeca(p){const url=URL.createObjectURL(p.blob),img=new Image();img.src=url;await img.decode();return{...p,url,img,w:p.w||img.naturalWidth||200,h:p.h||img.naturalHeight||200}}
function arrumarSvg(txt){const d=new DOMParser().parseFromString(txt,'image/svg+xml'),s=d.documentElement;if(s.nodeName.toLowerCase()!=='svg'||d.querySelector('parsererror'))throw new Error('svg');const v=(s.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);let w=parseFloat(s.getAttribute('width')),h=parseFloat(s.getAttribute('height'));if(/%/.test(s.getAttribute('width')||''))w=0;if(/%/.test(s.getAttribute('height')||''))h=0;w=w||v[2]||300;h=h||v[3]||300;if(v.length<4)s.setAttribute('viewBox',`0 0 ${w} ${h}`);const e=1200/Math.max(w,h);s.setAttribute('width',w*e);s.setAttribute('height',h*e);return{blob:new Blob([new XMLSerializer().serializeToString(d)],{type:'image/svg+xml'}),w:w*e,h:h*e}}
async function novasPecas(arqs){const ft=arqs.filter(a=>typeof a!=='string'&&ehFonte(a));if(ft.length){await novasFontes(ft);arqs=arqs.filter(a=>!ft.includes(a));if(!arqs.length)return}let ok=0;for(const a of arqs){try{const svg=typeof a==='string'||a.type==='image/svg+xml'||/\.svg$/i.test(a.name||'');const g=svg?arrumarSvg(typeof a==='string'?a:await a.text()):{blob:a};const p=await vestirPeca({id:uid(),...g});S.pecas.set(p.id,p);await banco.por('pecas',[{id:p.id,blob:p.blob,w:p.w,h:p.h}]).catch(()=>{});ok++;if(S.pj&&document.body.dataset.tela==='editor')usarPeca(p)}catch(e){console.warn(e)}}
  avisar(ok?(ok>1?`${ok} elementos no carrossel`:'Elemento no carrossel. Arraste para onde quiser.'):'Este arquivo não abriu. Use SVG ou PNG.')}
function porMeu(e){if(S.aba==='estilo')porAba('elementos');while(S.pj.els.some(o=>o.meu&&Math.abs(o.x+o.w/2-e.x-e.w/2)<8&&Math.abs(o.y-e.y)<16)){e.x+=14;e.y+=9}
  mudar(()=>{e.id=uid();e.meu=true;S.pj.els.push(e);S.sel=e.id;S.quadro=null;S.modo=null})}
function usarPeca(p){const k=Math.min(46/p.w,46/p.h),w=p.w*k,h=p.h*k,x=meioVisivel();porMeu({t:'img',peca:p.id,x:x-w/2,y:62-h/2,w,h,rot:0})}
const corTexto=()=>{const n=parseInt(S.pj.fundo.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>140?'#1a211b':'#ffffff'};
function novoTexto(k){const T={titulo:{f:'Boska',p:400,s:20,ls:-.035,lh:.94,w:80},frase:{f:'Boska',p:400,s:9,ls:-.02,lh:1.12,w:64},legenda:{f:'Switzer',p:500,s:5,ls:-.01,lh:1.25,w:56},nome:{f:'Switzer',p:700,s:13,ls:-.045,lh:1.16,w:78}}[k],x=meioVisivel(),cr=(S.pj.tons&&S.pj.tons[0])||'#e9ff5c';porMeu({t:'txt',txt:'',c:k==='nome'?LETRA(cr):corTexto(),x:x-T.w/2,y:50,...T,...(k==='nome'?{d:{k:'tarja',c:cr}}:{})});escrever()}
$('#corpo').addEventListener('click',e=>{const p=e.target.closest('[data-p]'),t=e.target.closest('[data-tr]'),x=e.target.closest('[data-tx]'),s=e.target.closest('[data-est]'),m=e.target.closest('.mini[data-f]');if(p)usarPeca(S.pecas.get(p.dataset.p));else if(t)porMeu({t:'trac',k:t.dataset.tr,c:corTexto(),x:meioVisivel()-17,y:45,w:34,h:34,rot:0});else if(x)novoTexto(x.dataset.tx);else if(s)verEstilo(s.dataset.est);else if(m&&e.detail===0)mudar(()=>S.modo==='trocar'&&S.sel?(porNaMoldura(pega(S.sel),m.dataset.f),S.modo=null):novaFoto(S.fotos.get(m.dataset.f),meioVisivel(),62))});

// ---------- quadros ----------
const esticar=()=>S.pj.els.forEach(e=>{if(e.repete){e.w=S.pj.n*100-10;e.cabe=S.pj.n*100-14}});
function maisQuadro(){if(S.pj.n>=20)return avisar('O Instagram aceita até 20 quadros.');const uso=new Set(molduras().map(e=>e.foto)),livre=listaFotos().filter(f=>!uso.has(f.id)),f=livre.length?escolher(livre,1)[0]:null;
  mudar(()=>{const x=S.pj.n*100;S.pj.n++;esticar();if(f){const e=novaFoto(f,x+50,62);if(!e.m){const letreiro=S.pj.els.some(t=>t.repete),faixa=molduras().filter(m=>m!==e&&!m.m);let y=12,h=101;if(letreiro&&faixa.length){y=Math.min(...faixa.map(m=>m.y));h=Math.max(...faixa.map(m=>m.y+m.h))-y}Object.assign(e,letreiro?{x:x+7,y,w:86,h}:{x:x+12,y,w:76,h},letreiro?{r:faixa[0]&&faixa[0].r}:{});focar(e,f)}}S.sel=null});$('#mesa').scrollLeft=1e6;if(!f)avisar('Quadro vazio. Todas as fotos já estão em uso.')}
function tirarQuadro(q){if(S.pj.n<2)return avisar('O carrossel precisa de pelo menos um quadro.');const a=q*100,b=a+100;mudar(()=>{S.pj.els=S.pj.els.filter(e=>{if(e.repete)return true;const c=caixa(e),plana=e.t==='foto'&&!e.m,m=c.x+c.w/2;if(plana&&c.x<a-1&&c.x+c.w>a&&c.x+c.w<=b+1){e.w=a-c.x;focar(e,S.fotos.get(e.foto));return true}if(plana&&c.x>=a-1&&c.x<b&&c.x+c.w>b+1){e.w=c.x+c.w-b;e.x=a;focar(e,S.fotos.get(e.foto));return true}if(m>=a&&m<b)return false;if(m>=b)e.x-=100;return true});S.pj.n--;esticar();S.quadro=null})}

// ---------- ordem ----------
function mostrarOrdem(){$('#o-nome').textContent=S.pj.nome||'Nosso encontro';marcar();lembrar();pintarOrdem()}
function pintarOrdemTira(){let c=$('#o-tira canvas');if(!c){c=document.createElement('canvas');$('#o-tira').append(c)}const h=innerHeight*.27;tiraEm(c,S.pj,Math.min($('#o-tira').clientWidth-2*parseFloat(getComputedStyle($('#o-tira')).paddingLeft),h/125*S.pj.n*100,1480))}
function pintarOrdem(indo=-1){pintarOrdemTira();const c=$('#o-fotos'),r=c.scrollLeft;c.innerHTML=molduras().map((e,i)=>{const f=S.fotos.get(e.foto);return`<button class="of${i===indo?' indo':''}" data-n="${i}" aria-label="Foto ${i+1}, use as setas para mudar de lugar"><img alt="" draggable="false" width="${f.w}" height="${f.h}" style="aspect-ratio:${f.w}/${f.h}" src="${f.url}"><span>${f.hora?horaTxt(f.hora):i+1}</span></button>`}).join('');c.scrollLeft=r;c.classList.toggle('muitas',c.children.length>12)}
function reordenar(l){molduras().forEach((e,i)=>{if(e.foto!==l[i])porNaMoldura(e,l[i])})}
const mudarLugar=(de,para)=>{const l=molduras().map(e=>e.foto),[f]=l.splice(de,1);l.splice(para,0,f);reordenar(l)};
$('#o-fotos').addEventListener('pointerdown',ev=>{const b=ev.target.closest('.of');if(!b||ev.button)return;let n=+b.dataset.n,v=null;const f=S.fotos.get(molduras()[n].foto),h=b.querySelector('img').clientHeight;
  arrasto(ev,{limiar:ev.pointerType==='touch'?12:5,mover(dx,dy,p){if(!v){v=new Image();v.src=f.url;v.className='voando';v.style.height=h+'px';document.body.append(v);pintarOrdem(n)}v.style.left=p.clientX+'px';v.style.top=p.clientY+'px';const c=$('#o-fotos');if(p.clientX>innerWidth-60)c.scrollLeft+=14;if(p.clientX<60)c.scrollLeft-=14;
      const o=[...c.children];let alvo=n;if(pequena()){let d=1e9;o.forEach((x,i)=>{const r=x.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-p.clientX,r.top+r.height/2-p.clientY);if(q<d){d=q;alvo=i}})}else for(let i=0;i<o.length;i++){const r=o[i].getBoundingClientRect(),m=r.left+r.width/2;if(i<n&&p.clientX<m){alvo=i;break}if(i>n&&p.clientX>m)alvo=i}if(alvo!==n){mudarLugar(n,alvo);n=alvo;pintarOrdem(n)}},
    soltar(){v&&v.remove();pintarOrdem()},cancelar(){v&&v.remove();pintarOrdem()}})});
$('#o-fotos').addEventListener('keydown',e=>{const b=e.target.closest('.of'),d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!b||!d)return;const n=+b.dataset.n,p=n+d;if(p<0||p>=molduras().length)return;e.preventDefault();mudarLugar(n,p);pintarOrdem();$(`#o-fotos [data-n="${p}"]`).focus()});

// ---------- prévia e saída ----------
let PU=3;
function mostrarPrevia(){S.p=0;$('#p-nome').textContent=S.pj.nome||'Nosso encontro';$('#p-arroba').textContent=S.pj.perfil||apelido(S.pj.nome);S.folhas=folhas();const n=S.folhas.length;$('#previa').classList.toggle('em-story',ehStory());$('#p-info').textContent=`${n} ${n>1?'imagens':'imagem'}, 1080 × ${ehStory()?1920:1350}`;
  const f=S.fotos.get(S.pj.capa)||listaFotos()[0],c=$('#p-foto').getContext('2d'),q=Math.min(f.mapa.width,f.mapa.height);c.drawImage(f.mapa,(f.mapa.width-q)/2,(f.mapa.height-q)/2,q,q,0,0,76,76);$('#p-desliza').textContent='';for(let i=0;i<n;i++)$('#p-desliza').append(document.createElement('canvas'));$('#p-tira').innerHTML='<canvas></canvas>';pintarPrevia()}
function pintarPrevia(){const H=$('#p-palco').clientHeight-24,st=ehStory(),pr=st?16/9:1.25,cab=st?0:78,w=Math.floor(Math.min((H-(st?0:144))/pr,innerWidth-40,460));PU=w/100;const cel=$('#p-cel'),top=16;cel.style.width=w+'px';cel.style.top=top+'px';$('#p-janela').style.height=w*pr+'px';
  [...$('#p-desliza').children].forEach((c,i)=>{c.style.flex='none';folhaEm(c,S.folhas[i],w,{fino:true})});const t=$('#p-tira');t.hidden=st;t.style.top=top+78+'px';t.style.left=innerWidth/2-w/2+'px';if(!st)tiraEm(t.firstChild,S.pj,w*S.pj.n);
  const y=top+cab+w*pr/2-26;$('#p-ant').style.cssText=`top:${y}px;left:calc(50% - ${w/2+74}px)`;$('#p-prox').style.cssText=`top:${y}px;left:calc(50% + ${w/2+22}px)`;porP(S.p)}
function porP(i){const n=S.folhas.length;S.p=Math.max(0,Math.min(n-1,i));const x=-S.p*PU*100;$('#p-desliza').style.transform=$('#p-tira').style.transform=`translateX(${x}px)`;$('#p-conta').textContent=`${S.p+1}/${n}`;$('#p-pontos').innerHTML=n>12&&!ehStory()?'':Array.from({length:n},(_,k)=>`<i class="${k===S.p?'on':''}"></i>`).join('');$('#p-ant').disabled=S.p===0;$('#p-prox').disabled=S.p===n-1}
$('#p-janela').addEventListener('pointerdown',ev=>arrasto(ev,{limiar:8,mover(){},soltar(m,e){const d=e.clientX-ev.clientX;if(m&&Math.abs(d)>30)porP(S.p+(d<0?1:-1))}}));
function entregar(blob,nome){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
// ---------- ações ----------
const ACOES={
  inicio(){if(S.modo==='escrever')fecharTexto();marcar();S.pj&&S.pj.n&&document.body.dataset.tela!=='versoes'&&salvar();ir('inicio')},
  'escolher-fotos'(){$('#arq').click()},exemplo(){novo(EXEMPLO)},'mais-fotos'(){$('#arq').click()},'peca-nova'(){$('#arq-peca').click()},
  'outros-tres'(){S.rodada++;mostrarVersoes()},previa(){if(S.modo==='escrever')fecharTexto();marcar();ir('previa')},'voltar-editor'(){marcar();S.sel=S.quadro=S.modo=null;ir('editor')},baixar(){baixar()},'baixar-um'(){baixar(S.p)},'p-ant'(){porP(S.p-1)},'p-prox'(){porP(S.p+1)},
  desfazer(){voltar(S.hist,S.fut)},refazer(){voltar(S.fut,S.hist)},ordem(){S.sel=null;ir('ordem')},'por-horario'(){reordenar(molduras().map(e=>S.fotos.get(e.foto)).sort((a,b)=>a.ordem-b.ordem).map(f=>f.id));pintarOrdem()},
  'outro-jeito'(){const s=fotosEmUso();mudar(()=>{S.pj=montar(S.pj,S.pj.estilo,(S.pj.semente||0)+1,s)})},
  menor(){zoomar(1/1.35)},maior(){zoomar(1.35)},tudo(){S.zoom=1;medir();pintarTudo()},
  solta(){if(S.modo==='trocar'){escolherEl(S.sel);return}escolherEl(null)},enquadrar(){marcar();lembrar();S.modo='enquadrar';pintarAlcas();pintarBarra()},trocar(){if(S.aba!=='fotos')porAba('fotos');escolherEl(S.sel,'trocar')},legenda(){marcar();lembrar();S.modo='legenda';pintarBarra()},escrever(){escrever()},
  apagar(){mudar(()=>{const s=new Set(selecionados().map(e=>e.id));S.pj.els=S.pj.els.filter(e=>!s.has(e.id));S.sel=null;S.grupo.clear()})},
  'letra-menor'(){letra(1/1.1)},'letra-maior'(){letra(1.1)},cor(b){mudar(()=>{pega(S.sel).c=b.dataset.c})},
  'mais-quadro'(){maisQuadro()},'tirar-quadro'(){tirarQuadro(S.quadro)},
  'usar-estilo'(){const k=S.estilo,novoPj=_tiras[k];if(k!==S.pj.estilo){marcar();lembrar();S.pj=novoPj;marcar();S.zoom=1}porAba('fotos');medir();pintarTudo()}
};
function letra(f){mudar(()=>{const e=pega(S.sel),s=compor(comDica(e)).s;e.s=Math.max(2.5,Math.min(90,s*f));e.w=Math.max(e.w,Math.min(e.w*f,200));if(e.auto)delete e.auto;if(e.cabe)delete e.cabe})}
function zoomar(f){const m=$('#mesa'),c=meioVisivel();S.zoom=Math.max(.6,Math.min(6,S.zoom*f));if(Math.abs(S.zoom-1)<.05)S.zoom=1;medir();pintarTudo();const e=S.sel&&pega(S.sel);m.scrollLeft=$('#fita').offsetLeft+(e?e.x+e.w/2:c)*S.U-m.clientWidth/2-m.offsetLeft}
document.addEventListener('click',e=>{const v=e.target.closest('[data-v]');if(v)return ficar(+v.dataset.v);const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACOES[b.dataset.a])ACOES[b.dataset.a](b)});
$('#arq').onchange=e=>{const a=[...e.target.files].filter(ehImagem);e.target.value='';document.body.dataset.tela==='inicio'?novo(a):juntar(a)};
$('#arq-peca').onchange=e=>{const a=[...e.target.files];e.target.value='';novasPecas(a)};

const temArq=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');let _sai;
addEventListener('dragover',e=>{if(!temArq(e))return;e.preventDefault();clearTimeout(_sai);const t=document.body.dataset.tela;if(t==='inicio')$('#solte').classList.add('sobre');else if(t==='editor')$('#cair').hidden=false;_sai=setTimeout(()=>{$('#solte').classList.remove('sobre');$('#cair').hidden=true},160)});
addEventListener('drop',e=>{if(!temArq(e))return;e.preventDefault();$('#cair').hidden=true;$('#solte').classList.remove('sobre');const a=[...e.dataTransfer.files],t=document.body.dataset.tela;
  if(t==='inicio'){const f=a.filter(ehImagem);f.length?novo(f):avisar('Solte arquivos de foto, como JPG ou PNG.')}
  else if(t==='editor'){const el=a.filter(f=>ehFonte(f)||/svg/.test(f.type)||(S.aba==='elementos'&&/png|webp/.test(f.type))),ft=a.filter(f=>!el.includes(f)&&ehImagem(f));if(el.length)novasPecas(el);if(ft.length)juntar(ft)}});
addEventListener('paste',e=>{if(document.body.dataset.tela!=='editor'||/INPUT|TEXTAREA/.test(e.target.tagName))return;const f=[...e.clipboardData.files].filter(x=>x.type.startsWith('image/')),t=e.clipboardData.getData('text/plain').trim();if(/^(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(t)){e.preventDefault();novasPecas([t])}else if(f.length){e.preventDefault();novasPecas(f)}});
addEventListener('keydown',e=>{
  if(document.body.dataset.tela==='previa'){if(e.key==='ArrowLeft')porP(S.p-1);if(e.key==='ArrowRight')porP(S.p+1);if(e.key==='Escape')ACOES['voltar-editor']();return}
  if(document.body.dataset.tela==='story'&&e.key==='Escape')ir('editor');
  if(document.body.dataset.tela!=='editor'||document.querySelector('dialog[open]'))return;const campo=/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range';
  if(campo){if(e.key==='Enter'||e.key==='Escape')if(e.target.id==='legenda'||e.target.id==='perfil')escolherEl(null);else e.target.blur();return}
  const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?ACOES.refazer():ACOES.desfazer()}else if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();ACOES.refazer()}
  else if((e.key==='Delete'||e.key==='Backspace')&&S.sel&&!S.modo){e.preventDefault();ACOES.apagar()}else if(e.key==='Escape')escolherEl(null)});
// a rodinha do mouse anda para o lado onde só há largura
['#mesa','#o-fotos'].forEach(q=>$(q).addEventListener('wheel',e=>{const c=e.currentTarget;if(e.ctrlKey&&c.id==='mesa'){e.preventDefault();zoomar(e.deltaY<0?1.12:1/1.12);return}if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&c.scrollWidth>c.clientWidth+2){e.preventDefault();c.scrollLeft+=e.deltaY}},{passive:false}));
// a mesa muda de altura quando a pasta abre e fecha
new ResizeObserver(()=>{if(document.body.dataset.tela!=='editor'||!S.pj||S.aba==='estilo'||S.modo==='escrever')return;const u=S.U;medir();if(Math.abs(u-S.U)>.004)pintarTudo()}).observe($('#mesa'));
let _r;addEventListener('resize',()=>{clearTimeout(_r);_r=setTimeout(()=>{const t=document.body.dataset.tela;if(t==='editor'&&S.pj){if(S.modo==='escrever')return;medir();pintarTudo();if(S.aba==='estilo')pintarPasta()}else pedir()},120)});

function iniciar(){vestirIcones();mostrarInicio();
banco.todos('pecas').then(async l=>{await carregarMeus(l);for(const p of l){try{if(p.morta||['estilo','ocultos','paleta'].includes(p.tipo))continue;if(p.tipo==='fonte'){await vestirFonte(p);continue}if(p.tipo==='filtro'){S.filtros.push(p.f);continue}S.pecas.set(p.id,await vestirPeca(p))}catch(e){}}if(S.pj)pedir();await reabrir()}).catch(()=>{})}
