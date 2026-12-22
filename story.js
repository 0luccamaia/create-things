// O mesmo carrossel em 1080 x 1920: um story por foto, com o texto que estava perto dela.
'use strict';
const SA=1920/10.8, S_ALTO=250/10.8, S_BAIXO=SA-340/10.8; // o Instagram cobre 250 px em cima e 340 embaixo
const lumi=h=>{if(h.length===4)h='#'+[...h.slice(1)].map(c=>c+c).join('');const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const contraste=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
const legivel=(c,fundo)=>contraste(lumi(c),lumi(fundo))<3.3?LETRA(fundo):c;
function textoStory(t){
  const tit=t.chave==='titulo',txt=t.chave&&/^frase/.test(t.chave)?t.txt.replace(/\n/g,' '):t.txt;
  const s=tit?Math.min(t.s,26):t.chave==='palavra'?32:t.chave==='fim'?17:t.chave==='ficha'?5.4:Math.max(7.6,Math.min(18,t.s*1.4));
  const e={id:uid(),t:'txt',txt,x:9,y:0,w:82,s,f:t.f,p:t.p,c:t.c,ls:t.ls,lh:Math.max(t.lh||1,.94),...(t.al?{al:t.al}:{}),...(t.alta?{alta:1}:{}),...(t.d?{d:t.d}:{}),auto:{linhas:tit?3:t.chave==='palavra'?1:t.chave==='fim'?2:5}};
  return e;
}
function montarStory(pj){
  const fs=pj.els.filter(e=>e.t==='foto'&&S.fotos.has(e.foto)).sort((a,b)=>a.x+a.w/2-b.x-b.w/2),meio=e=>{const b=caixa(e);return b.x+b.w/2};
  const pg=(fs.length?fs:[null]).map(e=>({e,tx:[],ex:[]}));
  // cada texto e elemento segue a foto mais próxima na tira
  const dona=t=>{if(t.chave==='titulo'||t.chave==='ficha')return pg[0];if(t.chave==='fim')return pg[pg.length-1];const pr=t.de&&pg.find(p=>p.e&&p.e.id===t.de);if(pr)return pr;const b=caixa(t),m=b.x+b.w/2,n=b.y+b.h/2;let d=1e9,o=pg[0];
    for(const p of pg)if(p.e){const q=Math.hypot(Math.max(p.e.x-m,0,m-p.e.x-p.e.w),Math.max(p.e.y-n,0,n-p.e.y-p.e.h))+Math.abs(meio(p.e)-m)*.05;if(q<d){d=q;o=p}}return o};
  // peças juntas (adesivo com texto, placa com seta) continuam juntas
  const gs=new Map();pj.els.forEach(e=>{if(e.gr)gs.set(e.gr,[...(gs.get(e.gr)||[]),e])});gs.forEach((l,k)=>{if(l.length<2||l.some(e=>e.t==='foto'||e.chave==='titulo'||e.chave==='fim'||e.chave==='ficha'))return gs.delete(k);
    const bs=l.map(caixa),x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y)),u={grupo:l,meu:l[0].meu,t:'grupo',x,y,w:Math.max(...bs.map(b=>b.x+b.w))-x,h:Math.max(...bs.map(b=>b.y+b.h))-y,de:(l.find(e=>e.de)||{}).de};dona(u).ex.push(u)});
  for(const e of pj.els)if(gs.has(e.gr))continue;else if(e.t==='txt'&&e.txt.trim())dona(e).tx.push(e);else if(e.t==='img'||e.t==='trac'||e.t==='des'||(e.t==='fita'&&e.meu)||(e.t==='forma'&&(e.meu||(!e.l&&['estrela','lacre'].includes(e.k)))))dona(e).ex.push(e);
  // na mistura, cada story fica com a cor do trecho de onde a foto veio
  const cor=p=>{const m=p.e&&meio(p.e),f=pj.els.find(q=>q.fd&&m>=q.x&&m<q.x+q.w);return f?f.c:pj.fundo};
  return pg.map((p,i)=>{const fundo=cor(p),l=pagina({...pj,fundo},p,i===0,i===pg.length-1);l.fundo=fundo;return l});
}
function pagina(pj,p,prim,ult){
  const els=[],moldura=p.e&&p.e.m,cedro=['serra','fogueira','tarja','moldura','contorno'].includes(raiz(pj)),recortada=p.e&&p.e.ef&&p.e.ef.fundo&&S.fotos.get(p.e.foto).recM,alt=l=>l.reduce((s,t)=>s+caixa(t).h+5,l.length?-5:0),qd=pj.els.find(e=>e.t==='quadro'),fm=pj.filtro&&pj.filtro.moldura,emb=qd||fm?7:0,util=S_BAIXO-S_ALTO-8-emb*2,topo=S_ALTO+4+emb;
  const pares=p.tx.map(t=>({t,n:Object.assign(textoStory(t),emb?{x:14,w:72}:{})})),cima=pares.filter(a=>a.t.chave==='titulo'||a.t.chave==='ficha').sort((a,b)=>(b.t.chave==='titulo')-(a.t.chave==='titulo')).map(a=>a.n),resto=pares.filter(a=>a.t.chave!=='titulo'&&a.t.chave!=='ficha').map(a=>a.n);
  const apertar=(l,max)=>{let g=0;while(alt(l)>max&&g++<40)l.forEach(t=>t.s*=.94)},pilha=(l,y)=>{l.forEach(t=>{t.y=y;y+=caixa(t).h+5});return y};
  if(!p.e){const l=[...cima,...resto];apertar(l,util);l.forEach(t=>t.c=t.d&&noFundo(t.d.k)?t.c:legivel(t.c,pj.fundo));pilha(l,topo+(util-alt(l))/2);return l}
  const f=S.fotos.get(p.e.foto),ar=f.w/f.h,g={id:uid(),t:'foto',foto:f.id,x:0,y:0,w:100,h:SA};
  for(const k of['ef','forma','cf'])if(p.e[k])g[k]=p.e[k];if(p.e.per&&g.ef&&g.ef.desf){g.ef={...g.ef};delete g.ef.desf}if(pj.filtro)g.fil=pj.filtro;
  const cheia=cedro&&!moldura&&!recortada&&(cima.length||p.e.h>=110||(ar<1.65&&['tarja','moldura'].includes(raiz(pj)))||(!resto.length&&ar<1.05)),fim=ult&&!prim&&cedro&&!moldura&&!recortada&&p.tx.some(t=>t.chave==='fim');
  if(cheia){delete g.forma;
    const l=[...cima,...resto];focar(g,f,.4);if(l.length){apertar(l,util*.62);const lado=ladoCalmo(g,f,p.e.veu||'alto');g.veu=lado;l.forEach(t=>{if(lumi(t.c)<.5&&!(t.d&&noFundo(t.d.k)))t.c='#ffffff'});pilha(l,lado==='alto'?topo:S_BAIXO-4-emb-alt(l))}
  }else if(fim){apertar(resto,34);const h=alt(resto);g.h=S_BAIXO-4-h-8;resto.forEach(t=>t.c=t.d&&noFundo(t.d.k)?t.c:legivel(t.c,pj.fundo));pilha(resto,g.h+8)}
  else{
    apertar(cima,46);apertar(resto,44);[...cima,...resto].forEach(t=>t.c=t.d&&noFundo(t.d.k)?t.c:legivel(t.c,pj.fundo));
    const vaga=util-66-(moldura?22:0);if(alt(cima)+alt(resto)>vaga){apertar(cima,resto.length?vaga*.55:vaga);apertar(resto,Math.max(8,vaga-alt(cima)))}
    const hc=cima.length?alt(cima)+8:0,hr=resto.length?alt(resto)+8:0,banda=cedro&&!moldura&&ar>1.2;
    g.w=moldura==='post'?82:moldura==='polaroid'?76:banda?100:82;g.x=(100-g.w)/2;g.m=moldura;g.leg=p.e.leg;g.r=p.e.r||0;
    const extra=moldura==='post'?alturaPost(g.w,0):moldura==='polaroid'?alturaPola(g.w,0):0,sobra=util-hc-hr-extra;
    g.h=Math.max(34,Math.min(sobra,(g.w-(moldura==='polaroid'?8.6:0))/Math.min(1.12,Math.max(.62,ar))))+extra;if(g.forma&&g.forma!=='caixa'&&g.forma!=='selo'){const q=g.ef&&g.ef.fundo?1/(1-SAI):1,k=g.forma==='arco'?1.2:g.forma==='aspas'?.86:1;g.h=g.w*k*q;if(g.h>sobra){g.w*=sobra/g.h;g.h=sobra;g.x=(100-g.w)/2}}if(moldura)g.rot=Math.max(-3,Math.min(3,p.e.rot||0));
    const y=topo+(util-hc-hr-g.h)/2;pilha(cima,y);g.y=y+hc;pilha(resto,g.y+g.h+8);
  }
  focar(g,f,.4);if(recortada)mirar(g,f);const meu=(pj.st||{})[f.id];if(meu)Object.assign(g,meu);
  els.push(g,...cima,...resto);
  for(const e of p.ex){const b=e.grupo?e:caixa(e),k=Math.min(1.5,Math.max(.7,g.w/p.e.w)),w=Math.min(80,b.w*k),h=b.h*w/b.w,q=v=>Math.max(-.6,Math.min(.6,v)),
    x=g.x+g.w/2+q((b.x+b.w/2-p.e.x-p.e.w/2)/p.e.w)*g.w-w/2,y=g.y+g.h/2+q((b.y+b.h/2-p.e.y-p.e.h/2)/p.e.h)*Math.min(g.h,110)-h/2;
    const X=Math.max(4,Math.min(96-w,x)),Y=Math.max(S_ALTO+2,Math.min(S_BAIXO-2-h,y));if(e.grupo){const f=w/b.w;e.grupo.forEach(o=>{const n={...clone(o),id:uid()};escalar(n,o,f);n.x=X+(o.x-b.x)*f;n.y=Y+(o.y-b.y)*f;els.push(n)});continue}if(e.t==='forma'&&!e.meu&&[...cima,...resto].some(t=>{const k=caixa(t);return X<k.x+k.w*.8&&Y<k.y+k.h+1&&Y+h>k.y-1}))continue;{const n={...e,id:uid()};escalar(n,e,w/e.w);els.push({...n,x:X,y:Y,w,h})}}
  if(qd||fm)els.push({id:uid(),t:'quadro',f:'Switzer',p:600,ls:.06,s:3.3,...(qd||{}),...(fm?{txt:fm.txt,c:fm.c,ct:undefined}:{}),x:4,y:S_ALTO-3,w:92,h:S_BAIXO-S_ALTO+6,rot:0});
  return els;
}

// ---------- folhas: o que vai para a prévia e para o arquivo ----------
const ehStory=()=>S.formato==='story';
function folhas(){return ehStory()?montarStory(S.pj).map(els=>({pj:{...S.pj,els,fundo:els.fundo},x0:0,h:SA})):Array.from({length:S.pj.n},(_,i)=>({pj:S.pj,x0:i*100,h:QA}))}
function folhaEm(cv,f,W,o={}){const d=o.d||dpr();cv.width=Math.round(W*d);cv.height=Math.round(W*f.h/100*d);cv.style.width=W+'px';cv.style.height=W*f.h/100+'px';desenhar(cv.getContext('2d'),f.pj,{...amb(o),U:cv.width/100,x0:f.x0,w:100})}

// tira de leitura, com cortes, números e marcas
function tiraViva(box,pj,W,marcas=[],acesos=[]){
  if(!box.firstChild)box.innerHTML='<div class="tv"><canvas></canvas><div class="ct"></div><div class="tn"></div></div>';
  const t=box.firstChild,U=tiraEm(t.firstChild,pj,W,{fino:W>pj.n*200});t.style.width=W+'px';t.style.height=125*U+'px';const on=new Set([...marcas.flatMap(quadrosDe),...acesos]);
  t.querySelector('.ct').innerHTML=cortesEm(pj.n,U,125*U<110?0:16)+marcas.map(e=>{const b=caixa(e),x=Math.max(b.x*U-7,2),y=Math.max(b.y*U-7,2);return`<div class="marca-r" style="left:${x}px;top:${y}px;width:${Math.min((b.x+b.w)*U+7,W-2)-x}px;height:${Math.min((b.y+b.h)*U+7,125*U-2)-y}px"></div>`}).join('');
  t.querySelector('.tn').innerHTML=Array.from({length:pj.n},(_,i)=>`<span class="${on.has(i+1)?'on':''}" style="left:${(i+.5)*100*U}px">${i+1}</span>`).join('');
}

// ---------- tela ----------
function mostrarStory(){$('#s-nome').textContent=S.pj.nome||'Nosso encontro';S.fs=null;S.folhas=folhas();const c=$('#s-lista');c.textContent='';
  S.folhas.forEach((_,i)=>{const b=document.createElement('button');b.className='st'+(i===Math.min(2,S.folhas.length-1)?' faixas':'');b.dataset.s=i;b.setAttribute('aria-label',`Story ${i+1}. Use as setas para mudar o enquadramento`);b.innerHTML='<canvas></canvas><i class="fx a"></i><i class="fx b"></i>';c.append(b)});c.scrollLeft=0;pintarFiltros();pintarStory()}
function pintarStory(){
  const cb=$('#s-tira'),W=Math.min(cb.clientWidth,S.pj.n*100*(pequena()?.62:1.8));tiraViva(cb,S.pj,Math.floor(W));
  const c=$('#s-lista'),cs=getComputedStyle(c),h=c.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),w=Math.floor(Math.max(110,Math.min(h*9/16,250)));S.sw=w;
  c.classList.toggle('cabe',S.folhas.length*(w+22)<=c.clientWidth-2*parseFloat(cs.paddingLeft));[...c.children].forEach((b,i)=>folhaEm(b.firstChild,S.folhas[i],w,{fino:true}));
}
const comFaixas=b=>$$('.st').forEach(x=>x.classList.toggle('faixas',x===b));
function panStory(i,X,Y,o){ // move a foto dentro da moldura do story
  const g=S.folhas[i].pj.els.find(e=>e.t==='foto');if(!g)return;const f=S.fotos.get(g.foto),j=janela(g),r=recorte(g,f),lx=1-r.w,ly=1-r.h;
  if(lx>.001)g.ox=Math.min(1,Math.max(0,o.ox-X/j.w*r.w/lx));if(ly>.001)g.oy=Math.min(1,Math.max(0,o.oy-Y/j.h*r.h/ly));
  S.pj.st={...S.pj.st,[g.foto]:{ox:g.ox,oy:g.oy}};folhaEm($('#s-lista').children[i].firstChild,S.folhas[i],S.sw,{fino:true});
}
const posStory=i=>{const g=S.folhas[i].pj.els.find(e=>e.t==='foto');return g?{ox:g.ox??.5,oy:g.oy??.45}:null};
$('#s-lista').addEventListener('pointerover',e=>{const b=e.target.closest('.st');if(b&&e.pointerType==='mouse')comFaixas(b)});
$('#s-lista').addEventListener('focusin',e=>{const b=e.target.closest('.st');if(b)comFaixas(b)});
$('#s-lista').addEventListener('pointerdown',ev=>{const b=ev.target.closest('.st');if(!b||ev.button)return;const i=+b.dataset.s,o=posStory(i),escolhe=()=>{$$('.st').forEach(x=>x.classList.toggle('sel',x===b));comFaixas(b)};if(!o)return;
  if(ev.pointerType==='touch'&&!b.classList.contains('sel'))return arrasto(ev,{limiar:10,mover(){},soltar(m){if(!m)escolhe()},cancelar(){}});
  marcar();lembrar();arrasto(ev,{limiar:4,mover(dx,dy){if(!b.classList.contains('sel'))escolhe();panStory(i,dx/S.sw*100,dy/S.sw*100,o)},soltar(m){if(!m)escolhe();marcar()}})});
$('#s-lista').addEventListener('keydown',e=>{const b=e.target.closest('.st'),v={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(!b||!v)return;const i=+b.dataset.s,o=posStory(i);if(!o)return;e.preventDefault();marcar();lembrar();panStory(i,...v,o);marcar()});
