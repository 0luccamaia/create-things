// O que é da pessoa: excluir da barra, salvar estilos próprios, cores tiradas das fotos e aviso de versão nova.
'use strict';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
S.foras=new Map();S.meus=[];S.tirando=false;
const OCULTOS=new Set(); // o que veio com o site e a pessoa não quer ver
const gravarOcultos=()=>banco.por('pecas',[{id:'ocultos',tipo:'ocultos',l:[...OCULTOS]}]).catch(()=>{});
const TX=`<i class="tx">${IC.x}</i>`;

// ---------- excluir da barra ----------
// nada some na hora: fica marcado, dá para desfazer, e só sai do aparelho quando nenhum carrossel usa
async function marcarFora(id,v){try{const d=await pede((await bd()).transaction('pecas').objectStore('pecas').get(id));if(d){d.fora=v;await banco.por('pecas',[d])}}catch(e){console.warn(e)}}
function excluirElemento(b){
  const p=b.dataset.p&&S.pecas.get(b.dataset.p);
  if(p){const usa=S.pj.els.some(e=>e.peca===p.id),por=v=>{p.fora=v;marcarFora(p.id,v);pintarPasta()};por(true);avisar(usa?'Elemento excluído da barra. No carrossel ele continua.':'Elemento excluído',7000,['Desfazer',()=>por(false)]);return}
  const k=b.dataset.tr?'tr:'+b.dataset.tr:b.dataset.pe?'pe:'+b.dataset.pe:b.dataset.fm?'fm:'+b.dataset.fm:'qd';OCULTOS.add(k);gravarOcultos();pintarPasta();avisar('Elemento excluído',7000,['Desfazer',()=>{OCULTOS.delete(k);gravarOcultos();pintarPasta()}]);
}
function devolverFoto(id){const f=S.foras.get(id);if(!f)return;S.foras.delete(id);delete f.fora;S.fotos.set(id,f);if(S.pj.tiradas)S.pj.tiradas=S.pj.tiradas.filter(x=>x!==id);gravarFotos([f])}
const acudirFotos=()=>S.pj.els.forEach(e=>{if(e.t==='foto'&&!S.fotos.has(e.foto))devolverFoto(e.foto)}); // Ctrl Z depois de excluir
function excluirFoto(id){
  const f=S.fotos.get(id);if(!f)return;if(S.fotos.size<2)return avisar('O carrossel precisa de pelo menos uma foto.');
  const usa=S.pj.els.some(e=>e.foto===id);S.fotos.delete(id);S.foras.set(id,f);f.fora=true;gravarFotos([f]);
  if(usa)mudar(()=>{S.pj.els=S.pj.els.filter(e=>e.foto!==id)});else pintarPasta();if(id.startsWith('a_')){S.pj.tiradas=[...(S.pj.tiradas||[]),id];salvar()}
  const h=S.hist.length;avisar(usa?'Foto excluída, também do carrossel':'Foto excluída',7000,['Desfazer',()=>{devolverFoto(id);if(usa&&S.hist.length===h)ACOES.desfazer();else{pintarPasta();salvar()}}]);
}
const estilosVisiveis=()=>[...(temMistura()?['mistura']:[]),...S.meus.filter(x=>!x.fora).sort((a,b)=>b.quando-a.quando).map(x=>x.id),...ORDEM_ESTILOS].filter(k=>!OCULTOS.has('est:'+k));
// nas três versões: um estilo da pessoa por vez, com dois do site
function rodizio(){const v=new Set(estilosVisiveis()),m=[...v].filter(k=>ESTILOS[k].meu),d=RODIZIO.filter(k=>v.has(k)),l=[];while(m.length||d.length){if(m.length)l.push(m.shift());l.push(...d.splice(0,2))}return l}
function excluirEstilo(k){
  const l=estilosVisiveis(),i=l.indexOf(k);if(l.length<2)return avisar('Precisa ficar pelo menos um estilo.');
  const x=S.meus.find(m=>m.id===k),por=v=>{if(k==='mistura')S.pj.mistura={...S.pj.mistura,fora:v};else if(x){x.fora=v;marcarFora(k,v)}else{v?OCULTOS.add('est:'+k):OCULTOS.delete('est:'+k);gravarOcultos()}if(S.aba==='estilo')pintarEstilos()};
  if(S.estilo===k)S.estilo=l[i+1]||l[i-1];por(true);avisar(`${ESTILOS[k].nome} excluído dos estilos`,7000,['Desfazer',()=>{S.estilo=k;por(false)}]);
}
const alvoExcluir=t=>{const b=t.closest('.mini[data-f],.peca:not(.nova),.pal[data-x],#corpo .faixa[data-est],#corpo nav [data-est]');return b&&(S.tirando||t.closest('.tx'))?b:null};
$('#corpo').addEventListener('pointerdown',e=>{if(alvoExcluir(e.target))e.stopImmediatePropagation()},true);
$('#corpo').addEventListener('click',e=>{const b=alvoExcluir(e.target);if(!b)return;e.stopImmediatePropagation();e.stopPropagation();if(b.dataset.f)excluirFoto(b.dataset.f);else if(b.dataset.est)excluirEstilo(b.dataset.est);else if(b.dataset.x)excluirPaleta(b.dataset.x);else excluirElemento(b)},true);
function modoExcluir(v){S.tirando=v;if(v&&S.modo==='trocar')escolherEl(S.sel);$('#corpo').classList.toggle('tirando',v);const b=$('#tirar');b.setAttribute('aria-pressed',v);b.innerHTML=v?IC.certo+'<span>Pronto</span>':IC.lixo+'<span>Excluir</span>';b.setAttribute('aria-label',v?'Terminar de excluir':'Excluir itens desta aba')}
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.tirando)modoExcluir(false)});
const ocultosDe=g=>[...OCULTOS].filter(k=>(/^(est|pal):/.exec(k)||['',''])[1]===g); // '': elementos
const botaoVoltar=g=>{const n=ocultosDe(g).length;return n?`<button class="${g==='est'?'pil li':g?'pal nova':'peca nova'} volta-o" data-a="trazer" data-de="${g}">${IC.volta}Trazer de volta ${g==='est'?n+(n>1?' estilos':' estilo'):g?n+(n>1?' paletas':' paleta'):n+' do site'}</button>`:''};
Object.assign(ACOES,{'tirar-modo'(){modoExcluir(!S.tirando)},trazer(b){ocultosDe(b.dataset.de).forEach(k=>OCULTOS.delete(k));gravarOcultos();pintarPasta()},'guardar-estilo'(){abrirGuardar(false)}});

// ---------- estilo próprio: guarda o desenho sem as fotos ----------
const meioX=e=>{const b=caixa(e);return b.x+b.w/2},r2=v=>typeof v==='number'?Math.round(v*100)/100:v,plano=t=>(t||'').replace(/\s+/g,' ').trim();
const CAMPOS=['t','x','y','w','h','rot','r','m','forma','cf','ef','per','veu','op','gr'];
function modelo(pj){
  const fe=pj.els.filter(e=>e.t==='foto').sort((a,b)=>meioX(a)-meioX(b)),fs=fe.map(e=>S.fotos.get(e.foto)).filter(Boolean),els=[];
  for(const e of pj.els){
    if(e.t==='foto'){const n={i:fe.indexOf(e)};CAMPOS.forEach(k=>{if(e[k]!=null)n[k]=r2(e[k])});els.push(n);continue}
    if(e.t==='txt'&&!e.txt.trim()&&!e.chave)continue;
    const n={...e,o:e.o||e.id};delete n.id;delete n.co;Object.keys(n).forEach(k=>n[k]=r2(n[k]));
    if(e.t==='txt'||comFaixa(e)){const t=plano(e.txt),d=fe.findIndex(x=>x.id===e.de),f=d>=0&&S.fotos.get(fe[d].foto);if(d>=0){n.de=d;n.v='momento';if(/\n/.test(e.txt)||(!t&&!e.d))n.nl=1}else delete n.de;
      if(d<0){if(t&&t===pj.tema)n.v='tema';else if(e.chave!=='titulo'&&t&&t===pj.nome)n.v='nome';else if(e.t==='txt'&&(e.chave==='palavra'||(t&&t===palavraDoDia(fs))))n.v='palavra';else if(fs.some(q=>t&&t===momento(q)))n.v='momento'}
      if(e.chave==='titulo'&&!e.linha&&!e.auto){const k=compor(e);n.auto={linhas:Math.max(2,k.l.length)};n.s=r2(k.s)}}
    els.push(n);
  }
  return{n:pj.n,els};
}
// o que muda de um carrossel para outro (textos, fotos) não conta: serve para saber se o desenho é novo
const assinatura=pj=>{let h=5381;const s=JSON.stringify([pj.fundo,pj.textura,modelo(pj).els.map(({o,txt,v,nl,w,chave,de,meu,...e})=>e.linha?e:{...e,w})]);for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};

const cruza=(e,X)=>{if(['forma','trac','des'].includes(e.t))return false;const b=caixa(e),w=e.t==='txt'?Math.max(...linhasDe(e)):b.w,x=b.x+(e.t==='txt'?recuo(e,w):0);return x<X-5&&x+w>X+5};
// encaixa o desenho na quantidade de fotos: tira ou repete quadros inteiros sempre que dá
function ajustarVagas(M,k){
  let els=M.els,n=M.n;const vagas=l=>l.filter(e=>e.t==='foto').length;if(vagas(els)===k)return{els,n};
  const larga=e=>e.repete||(n>1&&e.t!=='foto'&&e.t!=='txt'&&e.w>=n*100-30),faixa=els.filter(larga),n0=n;els.forEach((e,i)=>e.q=i);
  const cortes=[0];for(let c=1;c<n;c++)if(!els.some(e=>!larga(e)&&cruza(e,c*100)))cortes.push(c);cortes.push(n);
  let bl=cortes.slice(0,-1).map((a,i)=>({a,n:cortes[i+1]-a,els:[]}));els.filter(e=>!larga(e)).forEach(e=>{const m=meioX(e)/100;(bl.find(b=>m<b.a+b.n)||bl[bl.length-1]).els.push(e)});
  bl.forEach(b=>b.els.forEach(e=>e.x-=b.a*100));let falta=k-vagas(els);
  while(falta<0){const c=bl.slice(1,-1).filter(b=>vagas(b.els)&&vagas(b.els)<=-falta).sort((a,b)=>vagas(b.els)-vagas(a.els)||b.a-a.a)[0];if(!c)break;bl=bl.filter(b=>b!==c);falta+=vagas(c.els)}
  while(falta<0){ // sobrou vaga num quadro que fica: sai a menor foto e a vizinha ocupa o lugar
    const b=[...bl].sort((p,q)=>vagas(q.els)-vagas(p.els)||q.a-p.a)[0],l=b.els.filter(e=>e.t==='foto').sort((p,q)=>p.w*p.h-q.w*q.h),e=l.find(v=>!(b===bl[0]&&v.i===0))||l[0];b.els=b.els.filter(v=>v!==e&&!(v.de===e.i&&v.t==='txt'));falta++;
    const junto=(a1,a2,b1,b2)=>Math.min(a2,b2)-Math.max(a1,b1)>.6*Math.max(a2-a1,b2-b1);
    for(const v of l){if(v===e||v.m||v.forma||v.per||v.rot)continue;const dx=Math.max(e.x-v.x-v.w,v.x-e.x-e.w),dy=Math.max(e.y-v.y-v.h,v.y-e.y-e.h);if(junto(e.y,e.y+e.h,v.y,v.y+v.h)&&dx>-3&&dx<16){const x=Math.min(e.x,v.x);v.w=Math.max(e.x+e.w,v.x+v.w)-x;v.x=x;break}if(junto(e.x,e.x+e.w,v.x,v.x+v.w)&&dy>-3&&dy<16){const y=Math.min(e.y,v.y);v.h=Math.max(e.y+e.h,v.y+v.h)-y;v.y=y;break}}
    for(let c=b.n-1;c>=0&&b.n>1;c--){const x0=c*100,tem=b.els.some(v=>!['forma','trac','des'].includes(v.t)&&(q=>q.x<x0+94&&q.x+q.w>x0+6)(caixa(v)));if(tem)continue;b.els=b.els.filter(v=>{const m=meioX(v);if(m>=x0&&m<x0+100)return false;if(m>=x0+100)v.x-=100;return true});b.n--}
    if(!b.els.length&&bl.length>1)bl=bl.filter(v=>v!==b)}
  let j=0;const fimB=()=>bl.length>1?bl.length-1:bl.length,total=()=>bl.reduce((s,b)=>s+b.n,0),meio=bl.slice(1,-1).filter(b=>vagas(b.els));
  while(falta>0&&total()<20){
    const c=meio.filter(b=>vagas(b.els)<=falta&&total()+b.n<=20);j++;let novo;
    if(c.length){const b=c[(j-1)%c.length];novo={n:b.n,els:clone(b.els.filter(e=>!e.meu)).map(e=>({...e,...(e.o?{o:e.o+'_'+j}:{}),...(e.gr?{gr:e.gr+'_'+j}:{}),...(e.chave?{chave:e.chave+'_'+j}:{}),...(e.i!=null?{i:e.i+j*100}:{}),...(e.de!=null?{de:e.de+j*100}:{})}))}}
    else{const l=els.filter(e=>e.t==='foto').sort((a,b)=>a.i-b.i),b=clone(l[1]||l[0]||{t:'foto'});delete b.veu;delete b.per;Object.assign(b,{i:900+j},b.m?{w:84,x:8,h:b.m==='post'?alturaPost(84,76):alturaPola(84,84)}:{x:12,y:12,w:76,h:101});if(b.m)b.y=(125-b.h)/2;novo={n:1,els:[b]}}
    bl.splice(fimB(),0,novo);falta-=vagas(novo.els)}
  let x=0;const out=[];bl.forEach(b=>{b.els.forEach(e=>{e.x+=x*100;out.push(e)});x+=b.n});n=x;
  faixa.forEach(e=>{e.w+=(n-n0)*100;if(e.cabe)e.cabe+=(n-n0)*100;out.push(e)});
  return{els:out.sort((a,b)=>(a.q??0)-(b.q??0)),n};
}
function montarMeu(mod,fs,pj,o,r){
  const{els,n}=ajustarVagas(clone(mod),fs.length),k=fs.length,vg=els.filter(e=>e.t==='foto').sort((a,b)=>meioX(a)-meioX(b)),g=(pj.semente||0)%k,l=[...fs.slice(g),...fs.slice(0,g)],antes=pj.els||[];
  const erro=(f,e)=>{const j=janela(e);return Math.abs(Math.log(f.w/f.h*j.h/j.w))};
  for(let i=1;i<l.length-1&&i<vg.length-1;i++)if(erro(l[i],vg[i])+erro(l[i+1],vg[i+1])-erro(l[i+1],vg[i])-erro(l[i],vg[i+1])>.3){[l[i],l[i+1]]=[l[i+1],l[i]];i++}
  const falas=[...FALAS].sort(()=>r()-.5),de={};let q=0;vg.forEach((e,i)=>{e.id=uid();if(e.i!=null)de[e.i]=e});
  els.forEach(e=>{delete e.q;if(e.t==='foto'){const i=vg.indexOf(e),f=l[i];delete e.i;if(!f)return;e.foto=f.id;if(e.m)e.leg=pj.legendas[f.id]??momento(f);focar(e,f);o.els.push(e);return}
    e.id=uid();
    if(e.t==='txt'||comFaixa(e)){const d=e.de!=null?de[e.de]:null,f=d&&S.fotos.get(d.foto),ja=!e.chave&&antes.find(a=>a.o===e.o||a.id===e.o),meu=e.chave&&pj.textos[e.chave],m=momento(f||(e.v==='momento'?l[0]:null));
      if(d)e.de=d.id;else delete e.de;
      e.txt=e.chave==='titulo'?pj.nome||'Nosso encontro':meu!=null?meu:ja&&ja.txt?ja.txt:e.v==='momento'?(m?(e.nl?m.replace(', ',',\n'):m):e.d?falas[q++%falas.length]:''):e.v==='palavra'?palavraDoDia(fs)||falas[q++%falas.length]:e.v==='tema'?pj.tema||(comFaixa(e)?'Até o próximo encontro':''):e.v==='nome'?pj.nome||'Nosso encontro':e.txt;
      if(e.t==='txt'&&e.linha&&!e.cabe&&!e.repete&&e.txt){const w=largura(e,letrasDe(e).replace(/\n/g,' '))*e.s+.5;if(w>84){e.s*=84/w;e.w=84}else e.w=w;const c=Math.floor(e.x/100)+1;if(c<n&&cruza(e,c*100)&&e.w<86)e.x=foraDoCorte(e.x,e.w,n)}
      delete e.v;delete e.nl;if(!e.txt.trim()&&!e.chave)return}
    o.els.push(e)});
  return n;
}
function registrarEstilo(x){ESTILOS[x.id]={nome:x.nome,cores:[x.fundo],tons:x.tons?[x.tons]:null,papel:x.papel,raiz:x.raiz,meu:true,vagas:x.mod.els.filter(e=>e.t==='foto').length,ids:new Set(x.mod.els.map(e=>e.o)),montar:(fs,pj,o,r)=>montarMeu(x.mod,fs,pj,o,r)};const i=S.meus.findIndex(m=>m.id===x.id);i<0?S.meus.push(x):S.meus[i]=x}
// o estilo da pessoa pede uma quantidade de fotos: completa com as que estão fora
function fotosPara(k,l){const v=ESTILOS[k].vagas||0;if(l.length>=v)return l;const fora=listaFotos().filter(f=>!l.includes(f));return fora.length?[...l,...escolher(fora,v-l.length)].slice(0,Math.max(v,l.length)):l}

let _baixou=false;
function abrirGuardar(baixou){
  _baixou=baixou;const E=ESTILOS[S.pj.estilo];$('#gd-h').textContent=baixou?'Salvar este estilo?':'Salvar este estilo';$('#gd-p').textContent=(baixou?'As imagens já foram baixadas. ':'')+'No próximo evento, ele aparece montado com as fotos novas.';$('#gd-nome').value=E&&E.meu?E.nome:'';$('#gd-nome').placeholder=nomeLivre();
  $('#guardar').showModal();nomeGuardar();const c=$('#gd-c');tiraEm(c,S.pj,c.parentElement.clientWidth);
}
const nomeLivre=()=>{let i=1;while(S.meus.some(x=>!x.fora&&x.nome===(i>1?'Meu estilo '+i:'Meu estilo')))i++;return i>1?'Meu estilo '+i:'Meu estilo'};
const comNome=n=>S.meus.find(x=>!x.fora&&x.nome.toLowerCase()===n.toLowerCase());
function nomeGuardar(){$('#gd-ok').textContent=comNome($('#gd-nome').value.trim())?'Atualizar estilo':'Salvar estilo'}
$('#gd-nome').addEventListener('input',nomeGuardar);
$('#guardar').addEventListener('close',()=>{if(_baixou&&S.pj){S.pj.visto=assinatura(S.pj);salvar()}_baixou=false});
$('#guardar form').addEventListener('submit',async ev=>{
  ev.preventDefault();const nome=$('#gd-nome').value.trim()||nomeLivre(),ja=comNome(nome),pj=S.pj,E=ESTILOS[pj.estilo]||{},x={id:ja?ja.id:'meu_'+uid(),tipo:'estilo',nome,raiz:E.raiz||pj.estilo,fundo:pj.fundo,tons:pj.tons||null,papel:pj.textura?1:0,mod:modelo(pj),quando:Date.now()};
  try{await banco.por('pecas',[x])}catch(e){avisar('Sem espaço para guardar neste aparelho.',5000);return}
  registrarEstilo(x);pj.estilo=x.id;pj.semente=0;delete pj.fundoMeu;fixarPaleta(pj);pj.visto=assinatura(pj);salvar();$('#guardar').close();if(document.body.dataset.tela==='editor'&&S.aba==='estilo')porAba('estilo');avisar(ja?`${nome} atualizado`:`${nome} salvo na aba Estilo`,5000);
});
function convidarEstilo(){if(S.pj.visto!==assinatura(S.pj))setTimeout(()=>{if(!document.querySelector('dialog[open]'))abrirGuardar(true)},600)}

// ---------- cores tiradas das fotos ----------
let _cf={};
function coresDasFotos(){
  const fs=fotosEmUso(),k=fs.map(f=>f.id).join();if(_cf.k===k)return _cf.l;const g=new Map(),c=tela(14,14),x=c.getContext('2d',{willReadFrequently:true});
  fs.slice(0,12).forEach(f=>{x.drawImage(f.mapa,0,0,14,14);const d=x.getImageData(0,0,14,14).data;for(let i=0;i<d.length;i+=4){const[r,gr,b]=[d[i],d[i+1],d[i+2]],mx=Math.max(r,gr,b),mn=Math.min(r,gr,b),s=mx?(mx-mn)/mx:0;if(mx<26)continue;let h=0;if(mx>mn)h=mx===r?((gr-b)/(mx-mn)+6)%6:mx===gr?(b-r)/(mx-mn)+2:(r-gr)/(mx-mn)+4;const q=(s<.14?'n':Math.floor(h*2))+'|'+Math.floor(mx/86),o=g.get(q)||{r:0,g:0,b:0,n:0,p:0};o.r+=r;o.g+=gr;o.b+=b;o.n++;o.p+=.25+s;g.set(q,o)}});
  const hex=v=>'#'+v.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join(''),l=[];
  for(const o of[...g.values()].sort((a,b)=>b.p-a.p)){const v=[o.r/o.n,o.g/o.n,o.b/o.n];if(l.every(w=>Math.hypot(w[0]-v[0],w[1]-v[1],w[2]-v[2])>46))l.push(v);if(l.length>=5)break}
  const viva=[...l].sort((a,b)=>(Math.max(...b)-Math.min(...b))-(Math.max(...a)-Math.min(...a)))[0]||[120,130,120];
  _cf={k,l:[...new Set([viva.map(v=>v*.2+255*.8),...l,viva.map(v=>v*.34)].map(hex))]};return _cf.l;
}

// ---------- abrir: estilos, ocultos e limpeza ----------
async function carregarMeus(l){
  l.filter(p=>p.tipo==='ocultos').forEach(p=>p.l.forEach(k=>OCULTOS.add(k)));
  const fora=l.filter(p=>p.fora);let uso='';if(fora.length){try{uso=JSON.stringify((await banco.todos('projetos')).map(p=>p.pj))+JSON.stringify(l.filter(p=>p.tipo==='estilo'&&!p.fora))}catch(e){uso=null}}
  for(const p of fora)if(uso!=null&&!uso.includes(p.id)){p.morta=true;banco.tirar('pecas',p.id).catch(()=>{})}
  for(const p of l)if(p.tipo==='paleta'&&!p.morta)S.paletas.push(p);
  for(const p of l)if(p.tipo==='estilo'&&!p.morta){registrarEstilo(p);carregarFontes({els:p.mod.els})}
}
async function reabrir(){const id=sessionStorage.getItem('aberto');if(!id||document.body.dataset.tela!=='inicio')return;const p=(await banco.todos('projetos')).find(x=>x.id===id);if(p&&document.body.dataset.tela==='inicio'&&!lendo)await abrirProjeto(p)}
let _vista=0;
async function conferirVersao(){
  if(document.visibilityState!=='visible'||!location.protocol.startsWith('http')||Date.now()-_vista<20000)return;_vista=Date.now();
  try{const v=t=>(t.match(/app\.js\?v=(\d+)/)||[])[1],n=v(await(await fetch(location.pathname,{cache:'no-store'})).text()),a=v($('script[src^="app.js"]').getAttribute('src'));if(n&&n!==a)avisar('O site tem novidades',15000,['Atualizar',()=>{if(S.pj&&S.pj.n&&sessionStorage.getItem('aberto')){marcar();salvar()}setTimeout(()=>location.reload(),1000)}])}catch(e){}
}
['visibilitychange'].forEach(t=>document.addEventListener(t,conferirVersao));addEventListener('focus',conferirVersao);
modoExcluir(false);TECLAS.c=()=>{escolherEl(null);abrirPop('fundo')};
