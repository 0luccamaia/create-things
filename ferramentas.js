// Ferramentas da tela: tirar o fundo, efeitos da foto, destaque do texto, cor do fundo e formas.
'use strict';
Object.assign(IC,{efeito:traco('<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900ZM18.500 16v5M16 18.500h5"/>'),fundo:traco('<path d="M5 12.500 12.500 5l7 7-7.500 7.500a2 2 0 0 1-2.800 0L5 15.300a2 2 0 0 1 0-2.800ZM5.500 13.500h13M10 2.500l4 4"/>'),pincel:traco('<path d="M14 5l5 5L9.500 19.500 4 20l.5-5.500ZM12 7l5 5"/>'),marca:traco('<rect x="3" y="7" width="18" height="10" rx="2.500"/><path d="M8 14l2.200-4.500h.6L13 14M9 12.500h3M16 10v4"/>')});

// ---------- tirar o fundo ----------
const REC={w:null,n:0,pend:new Map(),fila:Promise.resolve(),faz:new Map()};
function motorRecorte(){
  if(REC.w)return REC.w;const w=REC.w=new Worker('recorte-worker.js?v=13'),cai=e=>{REC.pend.forEach(p=>p.no(new Error(e)));REC.pend.clear();w.terminate();REC.w=null};
  w.onmessage=({data:d})=>{const p=REC.pend.get(d.id);if(!p)return;if(d.baixando!=null)p.aviso(`Preparando o recorte, ${Math.round(d.baixando*100)}%. Só na primeira vez.`);else if(d.modo)p.aviso(d.modo==='lento'?'Recortando. Este aparelho leva cerca de meio minuto por foto.':'Recortando');else{REC.pend.delete(d.id);d.erro?p.no(new Error(d.erro)):p.ok(d.mascara)}};
  w.onerror=e=>cai(e.message||'recorte');return w;
}
const LR=1024;
async function guardarRecorte(f,c){ // c: máscara em transparência, 1024 x 1024
  const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,LR,LR).data;let x0=LR,y0=LR,x1=-1,y1=-1,n=0;const lin=new Uint32Array(LR),col=new Uint32Array(LR);
  for(let i=0,k=3;i<LR*LR;i++,k+=4)if(d[k]>140){n++;lin[i/LR|0]++;col[i%LR]++}
  for(let i=0;i<LR;i++){if(lin[i]>3){if(i<y0)y0=i;y1=i}if(col[i]>3){if(i<x0)x0=i;x1=i}}
  const cob=n/LR/LR,auto=f.rec&&f.rec.auto;f.recM=await createImageBitmap(c);f.rec={v:uid(),cob,cx:x1>x0&&y1>y0?[x0/LR,y0/LR,(x1+1)/LR,(y1+1)/LR]:null,blob:await paraBlob(c,'image/png'),auto};if(!auto)f.rec.auto=f.rec.blob;
  if(S.fotos.has(f.id)&&S.pj&&S.pj.els.length)gravarFotos([f]);
}
function recortar(f,certo=false){ // devolve true se achou alguém; certo: só aceita recorte bem definido
  if(f.recM)return Promise.resolve(true);if(REC.faz.has(f.id))return REC.faz.get(f.id);
  const p=REC.fila=REC.fila.catch(()=>{}).then(async()=>{
    const b=await garantirCheia(f)||f.mapa,c=tela(LR,LR),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(b,0,0,LR,LR);const px=x.getImageData(0,0,LR,LR);
    const m=await new Promise((ok,no)=>{const w=motorRecorte(),id=++REC.n;REC.pend.set(id,{ok,no,aviso:t=>avisar(t,120000)});w.postMessage({id,px:px.data})});
    let n=0,al=0,ch=0;for(let i=0;i<m.length;i++){const v=m[i]<14?0:m[i]>241?255:m[i];px.data[i*4+3]=v;if(v>140)n++;if(v>25)al++;if(v>225)ch++}
    if(n/m.length<(certo?.012:.003)||(certo&&(ch<al*.72||n/m.length>.9))){f.rec=null;f.semGente=true;if(S.pj&&S.pj.els.length)gravarFotos([f]);return false}
    x.putImageData(px,0,0);await guardarRecorte(f,c);return true;
  }).finally(()=>REC.faz.delete(f.id));REC.faz.set(f.id,p);return p;
}
// recorta o que o carrossel pede e ainda não tem; chamado sempre que a tira muda
let _cuida=false;
async function cuidarRecortes(){
  const falta=()=>S.pj&&S.pj.els.find(e=>e.t==='foto'&&e.ef&&(e.ef.fundo||e.ef.desfF)&&(f=>f&&!f.recM&&!f.semGente&&!f.recErro)(S.fotos.get(e.foto)));
  const ajeitar=()=>S.pj&&S.pj.els.forEach(e=>{const f=e.t==='foto'&&e.ef&&e.ef.fundo&&e.forma&&S.fotos.get(e.foto);if(f&&f.recM&&e.mira!==f.id){mirar(e,f);e.mira=f.id;tratadas.clear()}});
  ajeitar();if(_cuida||!falta())return;_cuida=true;let bem=0,so=true;const pj=S.pj.id;
  for(let e;(e=falta())&&S.pj.id===pj;){const f=S.fotos.get(e.foto);try{if(await recortar(f,!e.meuFundo)){bem++;if(e.ef&&e.ef.fundo)so=false}else if(e.meuFundo){const a=e.ef={...e.ef};const so=a.desfF&&!a.fundo;delete a.fundo;delete a.desfF;if(!Object.keys(a).length)delete e.ef;delete e.meuFundo;salvar();avisar(so?'Não achei uma pessoa nesta foto. O desfoque ficou na foto toda.':'Não achei uma pessoa nesta foto. Ela continua inteira.',5000)}}catch(x){console.warn(x);f.recErro=true;avisar('O recorte não funcionou neste aparelho. A foto continua inteira.',6000)}ajeitar();pedir();if(document.body.dataset.tela==='editor'){pintarAlcas();if(!$('#pop').hidden)pintarPop()}}
  _cuida=false;if(bem){salvar();avisar(so?'Só o fundo ficou desfocado':bem>1?`${bem} fotos recortadas`:'Fundo tirado')}
}

// ---------- painel sobre a barra ----------
let _pop=null;
function abrirPop(qual){const c=$('#pop');if(!c.hidden&&_pop===qual){c.hidden=true;return}$('#fontes').hidden=true;_pop=qual;c.hidden=false;c.scrollTop=0;pintarPop()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#pop,#barra,#aviso'))$('#pop').hidden=true});
function pintarPop(){
  const c=$('#pop'),rol=c.scrollTop;const ok=_pop==='forma'?paraForma(c):_pop==='mais'?paraMais(c):_pop==='fundo'?paraFundo(c):_pop==='destaque'?paraDestaque(c):paraEfeitos(c);if(!ok){c.hidden=true;return}
  const r=$('#barra').getBoundingClientRect();const baixo=innerHeight-r.bottom-20;c.style.top=r.bottom+10+'px';c.style.maxHeight=Math.max(baixo,180)+'px';c.scrollTop=rol;
}
const paleta=()=>[...new Set(['#ffffff','#1a211b',...(S.pj.tons||[]),...(S.pj.paleta?[S.pj.paleta.c[4],S.pj.paleta.c[0]]:[]),'#e8dcc9','#bccbec','#e9ff5c','#ff5a24','#cdb4ff','#1f4a32'].map(c=>c.toLowerCase()))].slice(0,9);
function linhaCores(titulo,atual,aoMudar){
  const d=document.createElement('div');d.className='cores';const n=document.createElement('span');n.textContent=titulo;d.append(n);const l=paleta(),tem=l.includes((atual||'').toLowerCase());
  l.forEach(c=>{const b=document.createElement('button');b.className='cor';b.style.setProperty('--k',c);b.setAttribute('aria-label',`${titulo} ${c}`);b.setAttribute('aria-pressed',(atual||'').toLowerCase()===c);b.onclick=()=>aoMudar(c);d.append(b)});
  const o=document.createElement('label'),i=document.createElement('input');o.className='cor outra';o.title='Outra cor';i.type='color';i.value=atual&&/^#\w{6}$/.test(atual)?atual:'#ff5a24';i.setAttribute('aria-label',titulo+', outra cor');if(!tem&&atual){o.style.setProperty('--k',atual);o.classList.add('on')}i.onchange=()=>aoMudar(i.value);o.append(i);d.append(o);return d;
}
const ladrilho=(nome,ligado,desenho,aoTocar)=>{const b=document.createElement('button');b.className='lad';b.setAttribute('aria-pressed',!!ligado);const c=tela(168,168);desenho(c.getContext('2d'),c);b.append(c);const s=document.createElement('span');s.textContent=nome;b.append(s);b.onclick=aoTocar;return b};

// ---------- efeitos da foto ----------
const EFS=[['fundo','Sem fundo'],['pb','Preto e branco'],['desf','Desfocar'],['papel','Papel'],['ret','Pontos'],['mescla','Misturar'],['sombra','Sombra'],['linha','Contorno']];
const FORMAS=[['','Reta'],['caixa','Redonda'],['circulo','Círculo'],['selo','Selo'],['flor','Flor'],['arco','Arco'],['placa','Placa'],['macio','Bloco macio'],['bolha','Bolha'],['hexagono','Hexágono'],['losango','Losango'],['coracao','Coração'],['aspas','Aspas']];
const fotosSel=()=>selecionados().filter(e=>e.t==='foto');
function soltarMoldura(e){if(!e.m)return;const j=janela(e);e.x+=j.x;e.y+=j.y;e.w=j.w;e.h=j.h;delete e.m;delete e.leg}
function ligarEfeito(k){
  const l=fotosSel();if(!l.length)return;const liga=!l.every(e=>e.ef&&e.ef[k]);
  mudar(()=>l.forEach(e=>{const ef={...e.ef};if(liga){if(k==='fundo'){soltarMoldura(e);e.meuFundo=true;S.fotos.get(e.foto).semGente=S.fotos.get(e.foto).recErro=false}if(k==='linha'||k==='sombra')soltarMoldura(e);if(k==='mescla')soltarMoldura(e);ef[k]=k==='linha'?(S.pj.tons&&S.pj.tons[0])||'#ffffff':k==='desf'?.6:1}else{delete ef[k];if(k==='desf')delete ef.desfF;if(k==='fundo'){delete e.mira;e.z=Math.max(1,e.z||1);focar(e,S.fotos.get(e.foto))}}
    if(Object.keys(ef).length)e.ef=ef;else delete e.ef}));pintarPop();
}
function porForma(k){mudar(()=>fotosSel().forEach(e=>{soltarMoldura(e);if(k)e.forma=k;else delete e.forma;delete e.mira;if(ARREDONDA.has(k))e.r=Math.min(e.w,e.h)*(k==='caixa'||k==='arco'?.1:TIPOS[k][3]||0);else delete e.r;if(['circulo','flor','bolha','coracao'].includes(k)){const d=Math.min(e.w,e.h);if(Math.max(e.w,e.h)/d<1.35){e.x+=(e.w-d)/2;e.y+=(e.h-d)/2;e.w=e.h=d}}if(!k&&e.ef&&e.ef.fundo)e.z=Math.max(1,e.z||1);if(!(e.ef&&e.ef.fundo&&k))focar(e,S.fotos.get(e.foto))}));pintarPop()}
function amostra(c,cv,e,extra){ // quadradinho com a foto e um efeito só
  const f=S.fotos.get(e.foto),n={t:'foto',id:'x',foto:e.foto,x:0,y:0,w:42,h:42,...extra};focar(n,f);if(extra.ef&&extra.ef.fundo&&f.recM)mirar(n,f);
  const p=extra.dentro?6:0,U=cv.width/42;c.fillStyle=extra.bg||S.pj.fundo;c.fillRect(0,0,cv.width,cv.height);if(extra.bg==='x'){for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#dfe4dc':'#fff';c.fillRect(i*21,j*21,21,21)}}
  if(p)Object.assign(n,{x:p,y:p,w:42-2*p,h:42-2*p});c.save();c.scale(U,U);if(extra.oval){c.beginPath();c.ellipse(21,25,13,19,0,0,7);c.clip()}desenharEl(c,n,{...S.pj,fundo:extra.bg&&extra.bg!=='x'?extra.bg:S.pj.fundo},{...amb(),U});c.restore();
}
function paraEfeitos(c){
  const l=fotosSel();if(!l.length)return false;c.textContent='';const e=l[0],f=S.fotos.get(e.foto),on=k=>l.every(x=>x.ef&&x.ef[k]),g=document.createElement('div');g.className='lads';
  const EX={fundo:{ef:f.recM?{fundo:1}:{},bg:'x',oval:!f.recM},pb:{ef:{pb:1}},desf:{ef:{desf:.7}},papel:{ef:{papel:1}},ret:{ef:{ret:1}},mescla:{ef:{mescla:1,pb:1},bg:(S.pj.tons&&S.pj.tons[0])||'#ff8a5c'},sombra:{ef:{sombra:1},dentro:1,bg:'#eef0ea'},linha:{ef:{linha:(S.pj.tons&&S.pj.tons[0])||'#a869c6'},dentro:1,bg:'#eef0ea'}};
  EFS.forEach(([k,n])=>g.append(ladrilho(n,on(k),(x,cv)=>amostra(x,cv,e,EX[k]),()=>ligarEfeito(k))));c.append(g);
  if(on('desf')){const d=document.createElement('div'),s=l.every(x=>x.ef.desfF);d.className='regua';d.innerHTML=`<label><span>Desfoque</span><input type="range" min=".05" max="1" step=".05" value="${e.ef.desf}"></label><div class="chave" role="group" aria-label="O que desfocar"><button aria-pressed="${!s}">Foto toda</button><button aria-pressed="${s}">Só o fundo</button></div>`;
    const i=d.querySelector('input'),b=d.querySelectorAll('button');i.oninput=()=>{lembrar();l.forEach(x=>{x.ef={...x.ef,desf:+i.value}});pedir()};i.onchange=()=>marcar();
    b[0].onclick=()=>{mudar(()=>l.forEach(x=>{x.ef={...x.ef};delete x.ef.desfF}));pintarPop()};b[1].onclick=()=>{mudar(()=>l.forEach(x=>{x.ef={...x.ef,desfF:1};x.meuFundo=true;const f=S.fotos.get(x.foto);f.semGente=f.recErro=false}));pintarPop()};c.append(d)}
  const fm=document.createElement('div');fm.className='formas';fm.innerHTML='<span>Forma</span>';
  FORMAS.forEach(([k,n])=>{const b=document.createElement('button');b.setAttribute('aria-pressed',(e.forma||(e.r?'caixa':''))===k&&!e.m);b.setAttribute('aria-label',n);b.title=n;const v=tela(72,72),x=v.getContext('2d');x.scale(2,2);x.translate(4,4);x.fillStyle=getComputedStyle(b).color;x.fill(caminhoForma(k||'caixa',28,28,k==='caixa'?8:k==='arco'?2:TIPOS[k]&&TIPOS[k][3]?28*TIPOS[k][3]:0));b.append(v);b.onclick=()=>porForma(k);fm.append(b)});c.append(fm);
  if(!e.m&&ARREDONDA.has(e.forma||'caixa'))c.append(regua('Cantos',0,1,.01,cantoDe(e),v=>l.forEach(x=>{if(!x.m)porCanto(x,v)})));
  if((on('fundo')||l.every(x=>x.ef&&x.ef.desfF))&&l.length===1&&f.recM){const b=document.createElement('button');b.className='pil es larga';b.innerHTML=IC.pincel+'Retocar o recorte';b.onclick=()=>abrirPincel(f);c.append(b)}
  if(on('linha'))c.append(linhaCores('Contorno',e.ef.linha,k=>{mudar(()=>l.forEach(x=>{x.ef={...x.ef,linha:k}}));pintarPop()}));
  if(on('fundo')&&e.forma)c.append(linhaCores('Atrás',e.cf||'#ff5a24',k=>{mudar(()=>l.forEach(x=>{x.cf=k}));pintarPop()}));
  return true;
}

// ---------- retoque do recorte com o dedo ----------
let pin=null;
async function abrirPincel(f){
  $('#pop').hidden=true;const b=await garantirCheia(f)||f.mapa,m=tela(LR,LR);m.getContext('2d',{willReadFrequently:true}).drawImage(f.recM,0,0,LR,LR);pin={f,b,m,tira:true,volta:[]};
  $('#pincel').showModal();const mx=Math.min(innerWidth-(pequena()?82:120),860),my=innerHeight-(pequena()?300:270),k=Math.min(mx/f.w,my/f.h),c=$('#pin-c');c.width=Math.round(f.w*k*dpr());c.height=Math.round(f.h*k*dpr());c.style.width=f.w*k+'px';c.style.height=f.h*k+'px';modoPincel(true);pintarPincel();
}
function modoPincel(t){pin.tira=t;$('#pin-tira').setAttribute('aria-pressed',t);$('#pin-volta').setAttribute('aria-pressed',!t)}
function pintarPincel(){const c=$('#pin-c'),x=c.getContext('2d'),W=c.width,H=c.height;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.drawImage(pin.m,0,0,W,H);x.globalCompositeOperation='source-in';x.drawImage(pin.b,0,0,W,H);x.globalCompositeOperation='destination-over';x.globalAlpha=.26;x.drawImage(pin.b,0,0,W,H);x.globalAlpha=1;x.fillStyle='#d9b8ea';x.fillRect(0,0,W,H);$('#pin-desfaz').disabled=!pin.volta.length}
$('#pin-c').addEventListener('pointerdown',ev=>{
  ev.preventDefault();const c=ev.currentTarget,x=pin.m.getContext('2d'),R=()=>+$('#pin-t').value;c.setPointerCapture(ev.pointerId);const cp=tela(LR,LR);cp.getContext('2d').drawImage(pin.m,0,0);pin.volta.push(cp);if(pin.volta.length>12)pin.volta.shift();let u=null,q=0;
  const pt=e=>{const r=c.getBoundingClientRect(),p=[(e.clientX-r.left)/r.width*LR,(e.clientY-r.top)/r.height*LR],kx=LR/r.width,ky=LR/r.height;x.save();x.globalCompositeOperation=pin.tira?'destination-out':'source-over';x.scale(kx,ky);x.lineWidth=R();x.lineCap=x.lineJoin='round';x.shadowBlur=0;x.beginPath();const a=u||p;x.moveTo(a[0]/kx,a[1]/ky);x.lineTo(p[0]/kx+.01,p[1]/ky);x.stroke();x.restore();u=p;if(!q)q=requestAnimationFrame(()=>{q=0;pin&&pintarPincel()})};
  pt(ev);const mv=e=>pt(e),up=()=>{c.removeEventListener('pointermove',mv);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up)};c.addEventListener('pointermove',mv);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
});
Object.assign(ACOES,{
  'pin-tira'(){modoPincel(true)},'pin-volta'(){modoPincel(false)},'pin-desfaz'(){const v=pin.volta.pop();if(v){pin.m=v;pintarPincel()}},
  async 'pin-zero'(){const i=await createImageBitmap(pin.f.rec.auto),n=tela(LR,LR);n.getContext('2d').drawImage(i,0,0,LR,LR);pin.volta.push(pin.m);pin.m=n;pintarPincel()},
  async 'pin-ok'(){const{f,m}=pin;$('#pincel').close();await guardarRecorte(f,m);tratadas.clear();silhuetas.clear();pedir();salvar()},
  efeitos(){abrirPop('efeitos')},destaque(){abrirPop('destaque')},fundo(){abrirPop('fundo')},'outra-cor'(){},
  'sem-fundo'(){ligarEfeito('fundo')},'preto-branco'(){ligarEfeito('pb')}
});

// ---------- destaque do texto ----------
const DESTAQUES=[['','Nenhum'],['tarja','Tarja'],['pilula','Pílula'],['seta','Seta'],['contorno','Contorno'],['sombra','Sombra']];
const noFundo=k=>['tarja','pilula','seta'].includes(k);
function porDestaque(k,cor){
  mudar(()=>selecionados().filter(e=>e.t==='txt').forEach(e=>{if(!k){if(e.d&&noFundo(e.d.k)&&contraste(lumi(e.c),lumi(S.pj.fundo))<2.6)e.c=corTexto();delete e.d;return}
    const c=cor||(e.d&&e.d.c)||(S.pj.tons&&S.pj.tons[0])||'#e9ff5c';e.d={k,c};if(noFundo(k))e.c=LETRA(c);else if(k==='contorno'&&contraste(lumi(e.c),lumi(c))<2)e.c=LETRA(c)}));pintarPop();
}
function paraDestaque(c){
  const l=selecionados().filter(e=>e.t==='txt');if(!l.length)return false;c.textContent='';const e=l[0],k0=e.d?e.d.k:'',g=document.createElement('div');g.className='lads';
  DESTAQUES.forEach(([k,n])=>g.append(ladrilho(n,k0===k,(x,cv)=>{const cr=(e.d&&e.d.c)||(S.pj.tons&&S.pj.tons[0])||'#e9ff5c',bg=k==='sombra'?'#7f8f84':'#eef0ea';x.fillStyle=bg;x.fillRect(0,0,168,168);const t={t:'txt',id:'y',txt:k==='seta'?'Dia':'Dia\nbom',x:0,y:0,w:50,s:k==='pilula'?13:15,f:e.f,p:e.p,ls:e.ls,lh:1.2,c:noFundo(k)?LETRA(cr):k==='sombra'?'#ffffff':k==='contorno'?LETRA(cr):'#1a211b',...(k?{d:{k,c:cr}}:{})};if(k==='pilula'||k==='seta')t.txt='Dia';
    const w=Math.max(...compor(t).l.map(v=>largura(t,v)))*t.s,m=Math.min(1,28/w);t.s*=m;t.x=(42-w*m)/2-(k==='seta'?2:0);t.y=(42-caixa(t).h)/2;x.save();x.scale(4,4);desenharEl(x,t,S.pj,{...amb(),U:4});x.restore()},()=>porDestaque(k))));
  c.append(g);if(k0&&k0!=='sombra')c.append(linhaCores('Cor',e.d.c,k=>porDestaque(k0,k)));c.append(linhaCores('Letra',e.c,k=>{mudar(()=>l.forEach(x=>{x.c=k}));pintarPop()}));
  const p=document.createElement('div');p.className='par';p.append(ligarPop('Tudo em maiúsculas',!!e.alta,v=>{mudar(()=>l.forEach(x=>{if(v)x.alta=1;else delete x.alta;if(x.linha&&!x.cabe&&!x.repete)x.w=largura(x,letrasDe(x).replace(/\n/g,' '))*x.s+.5}));pintarPop()}));c.append(p);return true;
}
// ---------- fundo da tira ----------
function paraFundo(c){
  c.textContent='';const E=ESTILOS[S.pj.estilo]||ESTILOS.serra,das=coresDasFotos(),l=[...new Set(['#ffffff','#1a211b',...E.cores,...ORDEM_ESTILOS.flatMap(x=>ESTILOS[x].cores.slice(0,1))])].filter(k=>!das.includes(k)).slice(0,16);
  const usar=k=>{mudar(()=>{S.pj.fundo=S.pj.fundoMeu=k;acertarLetras(S.pj)});pintarPop()};
  [...(S.pj.paleta?[['Da paleta',[...new Set(S.pj.paleta.c)]]]:[]),['Das suas fotos',das],['Outras cores',l]].forEach(([t,cs])=>{const h=document.createElement('h3'),d=document.createElement('div');h.textContent=t;d.className='fundos';cs.forEach(k=>{const b=document.createElement('button');b.style.background=k;b.setAttribute('aria-label','Fundo '+k);b.setAttribute('aria-pressed',S.pj.fundo===k);b.onclick=()=>usar(k);d.append(b)});c.append(h,d)});
  const o=document.createElement('label');o.className='pil outra-l';o.textContent='Outra cor';const i=document.createElement('input');i.type='color';i.value=S.pj.fundo;i.onchange=()=>usar(i.value);o.append(i);
  const p=document.createElement('label');p.className='liga';p.innerHTML='<input type="checkbox"><i></i>Textura de papel';p.firstChild.checked=!!S.pj.textura;p.firstChild.onchange=e=>{mudar(()=>{if(e.target.checked)S.pj.textura='papel';else delete S.pj.textura})};
  const r=document.createElement('div');r.className='par';r.append(p,o);c.append(r);return true;
}
// letra que sumiria no fundo novo troca de cor; a que está sobre foto fica como está
function acertarLetras(pj){const k=pj.fundo,nova=LETRA(k);pj.els.forEach(e=>{const some=c=>contraste(lumi(c),lumi(k))<2.2;if(e.t==='txt'&&!(e.d&&noFundo(e.d.k))&&some(e.c)&&!pj.els.some(q=>q.t==='foto'&&dentroDe(e,q)))e.c=nova;else if((e.t==='trac'||e.t==='des'||(e.t==='forma'&&(e.l||e.h<1)))&&contraste(lumi(e.c),lumi(k))<1.3)e.c=nova})}
const dentroDe=(t,q)=>{const a=caixa(t),b=caixa(q),x=a.x+a.w/2,y=a.y+a.h/2;return x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h};

// ---------- formas na aba Elementos ----------
const PECAS_F=[['caixa','Retângulo',44,30],['pilula','Pílula',46,16],['circulo','Círculo',34,34],['lacre','Lacre',32,32],['estrela','Estrela',30,30],['flor','Flor',36,36],['petala','Pétalas',44,44],['selo','Selo',44,54],['seta','Seta',46,16],['aspas','Aspas',36,30],['arco','Arco',36,46],['aro','Aro',40,40],['fio','Fio',60,.5]];
let novaForma=function(k){const[,,w,h]=PECAS_F.find(p=>p[0]===k),x=meioVisivel(),e={t:'forma',k:k==='aro'?'circulo':k==='fio'?'caixa':k,c:(S.pj.tons&&S.pj.tons[0])||'#ff5a24',x:x-w/2,y:62-h/2,w,h,rot:0};if(k==='aro')e.l=.5;if(k==='fio')e.c=corTexto();if(k==='arco')e.r=2;porMeu(e)}
function novoQuadro(){const x=Math.floor(meioVisivel()/100)*100;porMeu({t:'quadro',txt:S.pj.tema||S.pj.nome||'',c:(S.pj.tons&&S.pj.tons[0])||'#2f6bff',f:'Switzer',p:600,ls:.06,s:3.4,x:x+12,y:16,w:76,h:92,rot:0})}
const gradeFormas=()=>(OCULTOS.has('qd')?'':`<button class="peca" data-qd aria-label="Moldura de texto" title="Moldura de texto"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 12h76v76H12zM26 26h48v48H26z"/><path stroke-dasharray="7 4" stroke-width="5" d="M19 19h62v62H19z"/></svg>${TX}</button>`)+PECAS_F.filter(p=>!OCULTOS.has('fm:'+p[0])).map(([k,n,w,h])=>{const m=Math.min(88/w,88/h),W=w*m,H=Math.max(3,h*m);return`<button class="peca" data-fm="${k}" aria-label="${n}" title="${n}"><svg viewBox="0 0 100 100"></svg>${TX}</button>`}).join('');
function vestirFormas(){ // o mesmo desenho da tira, em miniatura
  $$('#corpo [data-fm]').forEach(b=>{const[k,,w,h]=PECAS_F.find(p=>p[0]===b.dataset.fm),c=tela(116,116),x=c.getContext('2d'),m=Math.min(104/w,104/h);x.translate((116-w*m)/2,(116-Math.max(h*m,4))/2);x.fillStyle=x.strokeStyle='#1a211b';const p=caminhoForma(k==='aro'?'circulo':k==='fio'?'caixa':k,w*m,Math.max(4,h*m),(TIPOS[k][3]||0)*Math.min(w,h)*m,k==='janela'?{g:12}:{ah:20});if(k==='aro'){x.lineWidth=4;x.stroke(p)}else x.fill(p,k==='janela'?'evenodd':'nonzero');c.style.cssText='width:58px;height:58px';b.replaceChildren(c,...b.querySelectorAll('.tx'))});
}
$('#corpo').addEventListener('click',e=>{const f=e.target.closest('[data-fm]');if(f)novaForma(f.dataset.fm);else if(e.target.closest('[data-qd]'))novoQuadro()});
Object.assign(TECLAS,{r:()=>fotosSel().length&&ligarEfeito('fundo'),p:()=>fotosSel().length&&ligarEfeito('pb'),x:()=>fotosSel().length&&abrirPop('efeitos'),h:()=>selecionados().some(e=>e.t==='txt')&&abrirPop('destaque')});
