// Paletas de cor: a aba Cores, o criador e a troca de cores da tira inteira.
// Uma paleta tem cinco cores, cada uma com um papel fixo.
'use strict';
const PAPEIS=['Fundo','Destaque','Apoio','Detalhe','Letra'];
S.paletas=[];S.criando=null;
Object.assign(IC,{cad:traco('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),cadA:traco('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>')});
const PRONTAS=[
  ['mare','Maré',['#0f3d4c','#ffd166','#7fc8c2','#ff7a59','#f3f7ee']],
  ['goiaba','Goiaba',['#ffd9cf','#d92c45','#1f5c4a','#ffb13d','#3a1220']],
  ['ipe','Ipê',['#ffc629','#1d3fbf','#e5432d','#fff4d1','#17203a']],
  ['manha','Manhã',['#eaf1f7','#2f6bff','#ffb703','#ff6b5e','#14213d']],
  ['mata','Mata',['#16382b','#f2c14e','#9cc69b','#e4572e','#f5f1e3']],
  ['acai','Açaí',['#3b1c4a','#f7b2d9','#b8e986','#ff8f50','#fbeffa']],
  ['barro','Barro',['#a03f24','#ffe3c2','#2b2a4c','#f5b841','#fff5ea']],
  ['ceu','Céu aberto',['#8ec5ff','#0b2a5b','#fff275','#e8405a','#0b1f3f']],
  ['menta','Menta',['#cfeee0','#0d7a5f','#ff7f6b','#f6c945','#12372f']],
  ['festa','Festa',['#cc1f62','#ffe84d','#3c1bd6','#ffb3d1','#fff7fb']],
  ['noite','Noite',['#14172b','#ffd23f','#5d7cff','#ff6f91','#eef0ff']],
  ['cimento','Cimento',['#dcdcd7','#ff4b1f','#2a2a2a','#8c8c86','#1c1c1c']]
].map(([id,nome,c])=>({id,nome,c}));

// ---------- contas de cor (oklch: mudar o tom sem mudar a claridade) ----------
const _lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},_gam=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
function paraLab(h){const n=parseInt(h.slice(1),16),r=_lin(n>>16),g=_lin(n>>8&255),b=_lin(n&255),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
const paraLch=h=>{const[l,a,b]=paraLab(h);return[l,Math.hypot(a,b),(Math.atan2(b,a)*180/Math.PI+360)%360]};
function deLch(L,C,H){
  for(let k=0;k<40;k++,C*=.93){const a=C*Math.cos(H*Math.PI/180),b=C*Math.sin(H*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3,
    v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
    if(v.every(x=>x>=-.0005&&x<=1.0005)||k===39)return'#'+v.map(x=>Math.round(Math.max(0,Math.min(1,_gam(Math.max(0,x))))*255).toString(16).padStart(2,'0')).join('')}
}
const longeDe=(a,b)=>{const p=paraLab(a),q=paraLab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])},contr=(a,b)=>contraste(lumi(a),lumi(b));

// jeito 0: fundo claro, 1: fundo escuro, 2: fundo de cor cheia. t: três tons (matizes), v: força da cor
function comporCinco(jeito,t,r,v=1){
  const e=(a,b)=>a+(b-a)*r(),[p,q,u]=t;let f,x;
  if(jeito===0){f=[e(.93,.965),e(.02,.05)*v,r()<.5?p:u];x=[[e(.5,.62),e(.18,.24)*v,p],[e(.32,.44),e(.08,.14)*v,q],[e(.76,.85),e(.13,.18)*v,u],[.24,.04,p]]}
  else if(jeito===1){f=[e(.2,.33),e(.03,.09)*v,r()<.5?p:q];x=[[e(.83,.91),e(.12,.17)*v,p],[e(.62,.74),e(.09,.15)*v,q],[e(.64,.72),e(.17,.22)*v,u],[.96,.015,p]]}
  else{const c=r()<.5,L=c?e(.76,.86):e(.44,.54);f=[L,e(.13,.19)*v,p];x=c?[[e(.34,.44),e(.12,.18)*v,q],[e(.55,.62),e(.18,.23)*v,u],[.96,.05,p],[.23,.04,p]]:[[e(.88,.93),e(.09,.15)*v,q],[e(.24,.32),e(.06,.12)*v,u],[e(.74,.82),e(.13,.17)*v,u],[.97,.012,p]]}
  return[f,...x].map(k=>deLch(...k));
}
const serve=(c,fx)=>{const solta=(...i)=>i.some(k=>!fx[k]);let n=0;if(solta(0,4)&&contr(c[0],c[4])<4.5)n+=3;if(solta(0,1)&&contr(c[0],c[1])<2.2)n+=2;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(solta(i,j)&&longeDe(c[i],c[j])<.13)n++;c.forEach((k,i)=>{const[L,C,H]=paraLch(k);if(!fx[i]&&C>.05&&H>72&&H<128&&L<.74)n++});return n}; // 0 é perfeita; amarelo escuro vira lama
function procurar(faz,fx){let m=null,mn=99;for(let i=0;i<80&&mn;i++){const c=faz().map((k,j)=>fx[j]||k),n=serve(c,fx);if(n<mn){m=c;mn=n}}return m}
// cor presa no fundo manda no jeito; nas outras, manda no matiz
const jeitoDe=(fx,r)=>{if(!fx[0])return r()<.36?0:r()<.5?1:2;const[L,C]=paraLch(fx[0]);return L>.88?0:L<.38?1:C>.08?2:L>.6?0:1};
function sortearCores(fx=[],r=Math.random){
  const presa=[1,2,3,0].map(i=>fx[i]&&paraLch(fx[i])).find(k=>k&&k[1]>.04);
  return procurar(()=>{const b=presa?presa[2]:r()*360,g=[[0,32,-34],[0,180,36],[0,125,240],[0,155,205],[0,65,185]][Math.floor(r()*5)].map(d=>(b+d+(r()-.5)*18+360)%360);return comporCinco(jeitoDe(fx,r),g,r,r()<.2?.6:1)},fx);
}
function coresDeFoto(jeito,fx=[],r=Math.random){
  const l=coresDasFotos().slice(1,-1).map(paraLch).filter(k=>k[1]>.03).sort((a,b)=>b[1]-a[1]),h=[];l.forEach(k=>{if(h.every(x=>Math.abs((x-k[2]+540)%360-180)>22))h.push(k[2])});if(!h.length)h.push(75);
  for(const d of[180,40,-40])if(h.length<3)h.push((h[0]+d+360)%360);
  const v=l.length?Math.max(.72,Math.min(1.05,l[0][1]/.13)):.35;return procurar(()=>comporCinco(jeito??jeitoDe(fx,r),r()<.6?h.slice(0,3):[...h.slice(0,3)].sort(()=>r()-.5),r,v),fx);
}
let _pf={};
function paletasDasFotos(){const k=coresDasFotos().join();if(_pf.k!==k)_pf={k,l:['Fotos, clara','Fotos, escura','Fotos, forte'].map((nome,i)=>({id:'foto'+i,nome,c:coresDeFoto(i,[],sorteio(31+i*7))}))};return _pf.l}

// ---------- pôr a paleta na tira ----------
// Cada cor lembra de onde veio (e.co), então dá para trocar de paleta quantas vezes quiser e voltar às cores do estilo.
const TONS0=['#e9ff5c','#ff5a24','#cdb4ff'],TINTAS=['#ffffff','#fff','#1a211b'];
const lerCor=(e,k)=>k==='dc'?e.d&&e.d.c:k==='dc2'?e.d&&e.d.c2:k==='li'?e.ef&&e.ef.linha:e[k];
const porCor=(e,k,v)=>{if(k==='dc')e.d={...e.d,c:v};else if(k==='dc2')e.d={...e.d,c2:v};else if(k==='li')e.ef={...e.ef,linha:v};else e[k]=v};
const camposCor=e=>['c','cf','dc','dc2','li'].filter(k=>typeof lerCor(e,k)==='string');
function atrasDe(pj,t){const i=pj.els.indexOf(t);for(let j=i-1;j>=0;j--){const q=pj.els[j];if(!dentroDe(t,q))continue;if(q.t==='foto'||q.t==='img')return null;if(q.t==='forma'&&!q.l&&q.h>6)return q.c}return pj.fundo}
// letra solta que ficou quase da cor do que está atrás dela volta a aparecer
const lerBem=pj=>pj.els.forEach(t=>{if(t.t!=='txt'||t.meu||(t.d&&noFundo(t.d.k)))return;const f=atrasDe(pj,t);if(f&&contr(t.c,f)<2.4)t.c=LETRA(f)});
function pintarPaleta(pj,p){
  const b=pj.cor0||(pj.cor0={fundo:pj.fundo,tons:pj.tons||null,...(pj.fundoMeu?{meu:pj.fundoMeu}:{})}),antes=pj.paleta?pj.paleta.c:[b.fundo,...(b.tons||[])],papel=v=>{const i=antes.slice(0,4).findIndex(c=>c.toLowerCase()===v);return i<0?null:'@'+i},
    cor=o=>o==='@d'?p?p.c[3]:'#ff5a24':o[2]==='s'?sombrear(cor(o.slice(0,2)),.78):o[0]!=='@'?o:p?p.c[+o[1]]:+o[1]?(b.tons||TONS0)[o[1]-1]:b.fundo,co=new Map();
  pj.els.forEach(e=>{const m={};if(e.t==='foto'&&e.forma&&!e.cf&&e.ef&&e.ef.fundo){e.cf='#ff5a24';e.co={...e.co,cf:['@d','#ff5a24']}}camposCor(e).forEach(k=>{const v=lerCor(e,k),g=e.co&&e.co[k],letra=k==='c'&&e.t==='txt';let o=g&&g[1]===v?g[0]:(!(letra&&TINTAS.includes(v.toLowerCase()))&&papel(v.toLowerCase()))||v;const dele=o[0]==='@'&&g&&g[2],n=!p&&dele?dele:cor(o);if(n!==v)porCor(e,k,n);m[k]=dele?[o,n,dele]:[o,n]});co.set(e,m)});
  if(!p){pj.fundo=b.fundo;if(b.tons)pj.tons=b.tons;else delete pj.tons;if(b.meu)pj.fundoMeu=b.meu;else delete pj.fundoMeu;delete pj.paleta;delete pj.cor0;pj.els.forEach(e=>{if(e.co&&e.co.cf&&e.co.cf[0]==='@d'||co.get(e).cf&&co.get(e).cf[0]==='@d')delete e.cf;const q=Object.entries(co.get(e)).filter(([,x])=>x[2]);if(q.length)e.co=Object.fromEntries(q);else delete e.co});return}
  pj.fundo=p.c[0];pj.tons=p.c.slice(1,4);delete pj.fundoMeu;pj.paleta={id:p.id,nome:p.nome,c:[...p.c]};
  // a letra nunca some: sobre cor, escolhe a primeira da paleta que se lê bem
  const letra=p.c[4],aj=(e,k,v)=>{if(lerCor(e,k)===v)return;porCor(e,k,v);const m=co.get(e);m[k]=[m[k]?m[k][0]:v,v,...(m[k]&&m[k][2]?[m[k][2]]:[])]},melhor=(l,f,min=3.6)=>{const n=c=>Math.min(...f.map(x=>contr(c,x)));return l.find(c=>n(c)>=min)||[...l,'#1a211b','#ffffff'].sort((x,y)=>n(y)-n(x))[0]};
  pj.els.forEach(e=>{const m=co.get(e);
    if(e.t==='txt'){
      if(e.d&&noFundo(e.d.k)){const c=melhor([letra,p.c[0]],[e.d.c],4.6);if(e.d.c2&&contr(c,e.d.c2)<3){const d=melhor([letra,p.c[0]],[e.d.c,e.d.c2],4.6);if(contr(d,e.d.c)<3||contr(d,e.d.c2)<3){aj(e,'dc2',e.d.c);aj(e,'c',c)}else aj(e,'c',d)}else aj(e,'c',c);return}
      const f=atrasDe(pj,e);if(f){const o=m.c[0],l=o[0]==='@'?[cor(o),letra]:[...(!b.tons&&e.chave==='titulo'?[p.c[1]]:[]),letra];aj(e,'c',melhor(l,[f]))}
      if(e.d&&e.d.k==='contorno'&&contr(e.c,e.d.c)<3.2)aj(e,'dc',melhor([p.c[2],p.c[3],p.c[0],letra],[e.c]));
    }else if((e.t==='trac'||e.t==='des'||(e.t==='forma'&&(e.l||e.h<1)))&&(TINTAS.includes(m.c[0])||contr(e.c,p.c[0])<1.5))aj(e,'c',letra)});
  pj.els.forEach(e=>{const m=co.get(e);Object.keys(m).forEach(k=>{if(m[k][0]===m[k][1])delete m[k]});if(Object.keys(m).length)e.co=m;else delete e.co});
}
// ao salvar um estilo, as cores da paleta passam a ser as cores dele
function fixarPaleta(pj){delete pj.paleta;delete pj.cor0;pj.els.forEach(e=>delete e.co)}

// ---------- aba Cores ----------
const paletasVisiveis=()=>[...S.paletas.filter(p=>!p.fora).sort((a,b)=>b.quando-a.quando),...paletasDasFotos(),...PRONTAS.filter(p=>!OCULTOS.has('pal:'+p.id))];
const faixasCor=c=>`<span class="pf" aria-hidden="true">${c.map(k=>`<i style="background:${k}"></i>`).join('')}</span>`;
function pintarCores(){
  const c=$('#corpo');if(S.criando&&!S.pj.paleta)S.criando=null;$('#editor').classList.toggle('criando',!!S.criando);if(S.criando)return pintarCriador();
  const rol=(c.querySelector('.palhetas')||{}).scrollTop||0,at=S.pj.paleta,b=S.pj.cor0||S.pj,letra=S.pj.cor0?LETRA(b.fundo):corTexto(),foto=/^foto\d$/,igual=p=>at&&at.id===p.id&&at.c.join()===p.c.join();
  c.innerHTML=`<div class="palhetas"><button class="pal nova" data-a="pal-criar">${IC.mais}Criar paleta</button><button class="pal" data-pal="" aria-pressed="${!at}">${faixasCor([b.fundo,...(b.tons||[]),letra])}<b>Cores do estilo</b></button>${paletasVisiveis().map(p=>`<button class="pal" data-pal="${p.id}" ${foto.test(p.id)?'':`data-x="${p.id}"`} aria-pressed="${!!igual(p)}">${faixasCor(p.c)}<b>${esc(p.nome)}</b>${foto.test(p.id)?'':TX}</button>`).join('')}${botaoVoltar('pal')}</div>`;c.firstChild.scrollTop=rol;
}
$('#corpo').addEventListener('click',e=>{const b=e.target.closest('.pal[data-pal]');if(!b)return;const p=paletasVisiveis().find(x=>x.id===b.dataset.pal);if(!b.dataset.pal&&!S.pj.paleta)return;mudar(()=>pintarPaleta(S.pj,p||null));const n=$(`#corpo [data-pal="${b.dataset.pal}"]`);if(n)n.focus({preventScroll:true})});
function excluirPaleta(id){
  const x=S.paletas.find(p=>p.id===id),nome=(x||PRONTAS.find(p=>p.id===id)).nome,por=v=>{if(x){x.fora=v;marcarFora(id,v)}else{v?OCULTOS.add('pal:'+id):OCULTOS.delete('pal:'+id);gravarOcultos()}if(S.aba==='cores')pintarPasta()};
  por(true);avisar(`${nome} excluída das paletas`,7000,['Desfazer',()=>por(false)]);
}

// ---------- criador ----------
function abrirCriador(){
  escolherEl(null);marcar();const at=S.pj.paleta,l=TINTAS.includes(corTexto())?corTexto():'#1a211b',t=S.pj.tons||[],c=at?at.c:t.length>2?[S.pj.fundo,...t.slice(0,3),l]:coresDeFoto(jeitoDe([S.pj.fundo],Math.random),[S.pj.fundo]);
  const propria=at&&S.paletas.find(p=>p.id===at.id&&!p.fora);S.criando={antes:at?clone(at):null,nome:propria?propria.nome:'',trava:[0,0,0,0,0],i:S.hist.length};aplicarNova(c);
}
const aplicarNova=c=>mudar(()=>pintarPaleta(S.pj,{id:'nova',nome:'Nova',c}));
const presas=()=>S.pj.paleta.c.map((c,i)=>S.criando.trava[i]?c:null);
const nomePaleta=()=>{let i=1;while(S.paletas.some(x=>!x.fora&&x.nome===(i>1?'Minha paleta '+i:'Minha paleta')))i++;return i>1?'Minha paleta '+i:'Minha paleta'};
const paletaDe=n=>S.paletas.find(x=>!x.fora&&x.nome.toLowerCase()===n.toLowerCase());
function pintarCriador(){
  const c=$('#corpo');
  if(!c.querySelector('.criador')){
    c.innerHTML=`<div class="criador"><div class="tintas">${PAPEIS.map((p,i)=>`<div class="tinta"><label><span>${p}</span><em></em><input type="color" data-i-cor="${i}" aria-label="Cor: ${p}"></label><button data-trava="${i}"></button></div>`).join('')}</div><div class="cr-lado"><label class="fl-t">Nome da paleta<input id="pal-nome" type="text" maxlength="16" autocomplete="off"></label><div class="cr-b"><button class="pil cl" data-a="pal-sortear">${IC.troca}Sortear</button><button class="pil cl" data-a="pal-fotos">${IC.foto}Das fotos</button><button class="pil li" data-a="pal-cancelar">Cancelar</button><button class="pil es" data-a="pal-salvar">Salvar paleta</button></div></div></div>`;
    const n=$('#pal-nome');n.value=S.criando.nome;n.placeholder=nomePaleta();n.oninput=()=>{S.criando.nome=n.value;rotuloSalvar()};n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();ACOES['pal-salvar']()}};
    c.querySelectorAll('[data-i-cor]').forEach(q=>{q.oninput=()=>{const l=[...S.pj.paleta.c];l[+q.dataset.iCor]=q.value;lembrar();pintarPaleta(S.pj,{id:'nova',nome:'Nova',c:l});vestirTintas();pedir()};q.onchange=()=>{marcar();pintarBarra()}});
    c.querySelectorAll('[data-trava]').forEach(q=>q.onclick=()=>{const i=+q.dataset.trava;S.criando.trava[i]=S.criando.trava[i]?0:1;vestirTintas()});
  }
  vestirTintas();rotuloSalvar();
}
const rotuloSalvar=()=>{$('#corpo [data-a=pal-salvar]').textContent=paletaDe((S.criando.nome||'').trim())?'Atualizar paleta':'Salvar paleta'};
function vestirTintas(){$$('#corpo .tinta').forEach((d,i)=>{const k=S.pj.paleta.c[i],t=S.criando.trava[i],q=d.querySelector('input'),b=d.querySelector('button');d.style.background=k;d.style.color=LETRA(k);d.querySelector('em').textContent=k.toUpperCase();if(document.activeElement!==q||q.value!==k)q.value=k;b.innerHTML=t?IC.cad:IC.cadA;b.setAttribute('aria-pressed',!!t);b.title=t?'Soltar esta cor':'Manter esta cor ao sortear';b.setAttribute('aria-label',`${b.title}: ${PAPEIS[i]}`)})}
Object.assign(ACOES,{
  'pal-criar':abrirCriador,
  'pal-sortear'(){if(S.criando.trava.every(Boolean))return avisar('Todas as cores estão presas. Solte um cadeado.');aplicarNova(sortearCores(presas()))},
  'pal-fotos'(){if(S.criando.trava.every(Boolean))return avisar('Todas as cores estão presas. Solte um cadeado.');aplicarNova(coresDeFoto(null,presas()))},
  'pal-cancelar'(){const a=S.criando.antes;S.criando=null;mudar(()=>pintarPaleta(S.pj,a))},
  async 'pal-salvar'(){
    const nome=(S.criando.nome||'').trim()||nomePaleta(),ja=paletaDe(nome),x={id:ja?ja.id:'pal_'+uid(),tipo:'paleta',nome,c:[...S.pj.paleta.c],quando:Date.now()};
    try{await banco.por('pecas',[x])}catch(e){avisar('Sem espaço para guardar neste aparelho.',5000);return}
    if(ja)Object.assign(ja,x);else S.paletas.push(x);S.criando=null;S.pj.paleta={id:x.id,nome,c:[...x.c]};salvar();if(S.aba==='cores')pintarPasta();avisar(ja?`${nome} atualizada`:`${nome} salva na aba Cores`);
  }
});
