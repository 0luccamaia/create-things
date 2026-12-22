// Confere o carrossel antes de baixar e resolve cada ponto com um toque.
'use strict';
const linhasDe=e=>{const k=compor(e);return k.l.map(l=>largura(e,l)*k.s)};
const comE=q=>q.length>1?q.slice(0,-1).join(', ')+' e '+q[q.length-1]:String(q[0]);
function revisar(tudo){
  const pj=S.pj,L=[],fs=[...S.fotos.values()],nit=fs.map(f=>f.nitidez).sort((a,b)=>a-b),meio=nit[nit.length>>1]||1,uso=new Set(molduras().map(e=>e.foto));
  const por=(tipo,e,x)=>L.push({tipo,id:e&&e.id,q:e?quadrosDe(e):[],chave:`${tipo}:${e?e.id:x.q}:${e&&e.t==='txt'?e.txt+Math.round(e.x)+Math.round(e.y)+e.c:e?e.foto:''}`,...x});
  const tit=pj.els.find(e=>e.chave==='titulo');
  if(!pj.nome&&(tit||pj.els.some(e=>e.m==='post')))por('nome',tit||pj.els.find(e=>e.m==='post'),{h:'Falta o nome',p:'Como se chama o evento?',campo:'Escreva aqui'});
  for(const e of pj.els)if(e.t==='txt'&&/\[[^\]]+\]/.test(e.txt)&&e.chave!=='titulo')por('lacuna',e,{h:'Falta completar',p:`O que vai no lugar de ${e.txt.match(/\[[^\]]+\]/)[0]}?`,campo:'Escreva aqui'});
  for(const e of molduras()){const f=S.fotos.get(e.foto);if(!f)continue;const r=recorte(e,f),j=janela(e),estica=j.w*10.8/(r.w*f.w);
    if(fs.length>3&&f.nitidez<meio*.16){const livres=fs.filter(g=>!uso.has(g.id)&&g.nitidez>meio*.25).map(g=>({g,irma:distancia(f.hash,g.hash)<=14||(f.hora&&g.hora&&Math.abs(f.hora-g.hora)<600000),d:distancia(f.hash,g.hash)+(f.hora&&g.hora?Math.min(40,Math.abs(f.hora-g.hora)/6e5):20)})).filter(o=>o.irma||o.g.nitidez>meio*.5).sort((a,b)=>b.irma-a.irma||a.d-b.d)[0];
      por('tremida',e,livres?{h:'Foto tremida',p:livres.irma?'Há outra do mesmo momento, nítida.':'Há outra nítida que ficou de fora.',b:'Trocar pela nítida',troca:livres.g.id}:{h:'Foto tremida',p:'Parece fora de foco neste tamanho.',b:'Escolher outra'})}
    else if(estica>2)por('pequena',e,{h:'Foto pequena',p:'Neste tamanho ela sai sem nitidez.',b:'Escolher outra'})}
  if(ehStory())return tudo?L:L.filter(x=>!(pj.aceitos||[]).includes(x.chave)); // no story não há corte
  for(const e of pj.els)if(e.t==='txt'&&e.txt.trim()&&!e.repete){
    const k=compor(e),ls=linhasDe(e),rc=ls.map(l=>e.x+recuo(e,l)),esq=Math.min(...rc),dir=Math.max(...ls.map((l,i)=>rc[i]+l)),b=caixa(e),larg=pj.n*100;
    const fora=esq<-.5||dir>larg+.5||b.y<-2||b.y+b.h>127;let corte=0;if(k.s<18)for(let c=100;c<larg;c+=100)if(ls.some((l,i)=>rc[i]<c-.6&&rc[i]+l>c+.6))corte=c;
    if(fora)por('fora',e,{h:'Texto para fora',p:'Uma parte não aparece na imagem.',b:'Trazer para dentro'});
    else if(corte)por('corte',e,{h:'Texto no corte',p:'A frase sai partida em dois quadros.',b:'Afastar do corte',q:[corte/100,corte/100+1]});
    else if(e.d){if(contraste(lumi(e.c),lumi(e.d.c))<1.9)por('claro',e,{h:'Texto difícil de ler',p:'A letra se mistura com o destaque.',b:'Mudar a cor',cor:LETRA(e.d.c)})}
    else{const W=Math.max(8,Math.round(Math.max(...ls))),H=Math.max(4,Math.round(b.h)),c=tela(W,H),x=c.getContext('2d',{willReadFrequently:true});desenhar(x,pj,{...amb(),U:1,x0:b.x,y0:b.y,w:W,pular:e.id});const d=x.getImageData(0,0,W,H).data,h2=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};let s=0;for(let i=0;i<d.length;i+=4)s+=.2126*h2(d[i])+.7152*h2(d[i+1])+.0722*h2(d[i+2]);s/=W*H;
      if(contraste(lumi(e.c),s)<1.9)por('claro',e,{h:'Texto difícil de ler',p:'A cor se mistura com o fundo.',b:'Mudar a cor',cor:contraste(1,s)>contraste(lumi('#1a211b'),s)?'#ffffff':'#1a211b'})}}
  for(let i=0;i<pj.n;i++)if(!pj.els.some(e=>{if(e.t==='txt'&&!e.txt.trim())return false;const b=caixa(e);return b.x<i*100+97&&b.x+b.w>i*100+3}))por('vazio',null,{h:'Quadro vazio',p:'Não há nada nesta imagem.',b:'Tirar quadro',q:[i+1]});
  return tudo?L:L.filter(x=>!(pj.aceitos||[]).includes(x.chave));
}
// leva o texto para dentro de um quadro: testa larguras e lugares e fica com o mais perto que esteja livre
function acomodar(e){
  if(e.al){const r=Math.max(...linhasDe(e)),d=recuo(e,r);e.x+=d;e.w=r+.6}
  const r0=Math.max(...linhasDe(e));if(r0>84){delete e.linha;delete e.cabe;e.w=84;let g=0;while(Math.max(...linhasDe(e))>84&&g++<60)e.s*=.95}
  const w0=Math.max(...linhasDe(e))+.6,s=compor(e).s,b0=caixa(e),n=S.pj.n,at=Math.max(0,Math.min(n-1,Math.floor((e.x+w0/2)/100)));let m=null;
  const outros=S.pj.els.filter(o=>o!==e&&o.t!=='trac'&&o.t!=='des'&&!(o.t==='txt'&&!o.txt.trim())).map(o=>({o,b:caixa(o)})).filter(({o,b})=>!(o.t==='foto'&&b.h>110));
  for(const w of e.linha?[w0]:[w0,60,48,37]){if(w>w0)continue;const v={...e,w,s};delete v.auto;const rw=Math.max(...linhasDe(v));if(rw>w+.7)continue;const h=caixa(v).h;if(h>112)continue;
    for(const q of[at-1,at,at+1])if(q>=0&&q<n){const a=q*100+8,z=q*100+92-rw;for(const x of new Set([Math.max(a,Math.min(z,e.x)),a,z,Math.max(a,Math.min(z,q*100+56))]))for(const y of new Set([Math.max(6,Math.min(119-h,b0.y)),Math.max(6,119-h),8])){
      let c=Math.abs(x-e.x)+Math.abs(y-b0.y)*.7+(w0-w)*.25;for(const{b}of outros){const lx=Math.min(b.x+b.w,x+rw)-Math.max(b.x,x)+2,ly=Math.min(b.y+b.h,y+h)-Math.max(b.y,y)+2;if(lx>0&&ly>0)c+=150+lx*ly*.2}
      if(!m||c<m.c)m={c,x,y,w:e.al?rw+.6:w,h}}}}
  if(!m)return;delete e.auto;e.s=s;e.w=m.w;e.x=m.x;e.y=e.anc==='b'?m.y+m.h:m.y;
}
const NUM=['','Um','Dois','Três','Quatro','Cinco','Seis','Sete','Oito','Nove','Dez'];
function mostrarRevisao(){$('#r-nome').textContent=S.pj.nome||'Nosso encontro';S.rev=revisar();pintarRevisao(true)}
function pintarRevisao(novo){
  const R=S.rev,n=R.length;$('#revisao').classList.toggle('pronta',!n);const c=$('#r-tira'),cs=getComputedStyle(c),larg=c.clientWidth-2*parseFloat(cs.paddingLeft);
  tiraViva(c,S.pj,Math.floor(Math.max(pequena()?S.pj.n*92:0,Math.min(larg,S.pj.n*100*Math.max(1,innerHeight*.37/125)))),R.map(x=>pega(x.id)).filter(Boolean),R.flatMap(x=>x.q));
  if(novo){$('#r-h').textContent=n?`${NUM[n]||n} ${n>1?'ajustes':'ajuste'} antes de postar`:'Tudo pronto para postar';$('#r-mesmo').hidden=!n;$('#r-baixar').hidden=!!n;const l=$('#r-lista');l.textContent='';
    R.forEach((x,i)=>{const d=document.createElement('article');d.className='rv';d.innerHTML=`<button class="rv-foto" data-rv="ver" data-n="${i}"><canvas></canvas></button><div><span class="bola"></span><h2></h2><p></p></div>`;const v=d.lastChild;
      v.querySelector('.bola').textContent=comE(x.q);v.querySelector('h2').textContent=x.h;v.querySelector('p').textContent=x.p;d.firstChild.setAttribute('aria-label','Abrir no carrossel: '+x.h);
      if(x.campo){const f=document.createElement('form');f.innerHTML=`<input type="text" maxlength="60" autocomplete="off"><button aria-label="Confirmar">${IC.certo}</button>`;f.firstChild.placeholder=x.campo;f.firstChild.setAttribute('aria-label',x.p);f.onsubmit=e=>{e.preventDefault();const t=f.firstChild.value.trim();if(t)resolver(x,t);else f.firstChild.focus()};v.append(f)}
      else{const b=document.createElement('button');b.className='pil es';b.dataset.rv='ok';b.dataset.n=i;b.textContent=x.b;v.append(b)}l.append(d)})}
  $$('#r-lista .rv').forEach((d,i)=>{const cv=d.querySelector('canvas'),x=R[i],e=x.id&&pega(x.id),bx=d.querySelector('.rv-foto'),w=bx.clientWidth,h=bx.clientHeight,D=dpr();if(!w)return;
    const b=e?caixa(e):{x:(x.q[0]-1)*100,y:0,w:100,h:125},rz=h/w;let L=Math.max(46,b.w*1.22,b.h*1.2/rz);if(x.tipo==='corte')L=Math.max(L,52);L=Math.min(L,125/rz);const x0=Math.max(0,Math.min(S.pj.n*100-L,b.w>L-6?b.x-6:b.x+b.w/2-L/2)),y0=Math.max(0,Math.min(125-L*rz,b.y+b.h/2-L*rz/2));
    cv.width=w*D;cv.height=h*D;desenhar(cv.getContext('2d'),S.pj,{...amb({fino:true}),U:cv.width/L,x0,y0,w:L});bx.querySelectorAll('.corte').forEach(k=>k.remove());for(let k=100;k<S.pj.n*100;k+=100)if(k>x0+1&&k<x0+L-1)bx.insertAdjacentHTML('beforeend',`<div class="corte" style="left:${(k-x0)/L*w}px;top:0;bottom:0">${svgCorte(h,0)}</div>`)});
}
function resolver(x,txt){
  const e=x.id&&pega(x.id);marcar();S.sel=null;
  if(x.b==='Escolher outra'){ir('editor');S.aba==='fotos'||porAba('fotos');escolherEl(x.id,'trocar');return}
  if(x.tipo==='vazio'){tirarQuadro(x.q[0]-1);return mostrarRevisao()}
  lembrar();
  if(x.tipo==='nome'){porNome(S.pj,txt)}else if(x.tipo==='lacuna'){e.txt=e.txt.replace(/\[[^\]]+\]/,()=>txt);if(e.chave)S.pj.textos[e.chave]=e.txt}
  else if(x.tipo==='tremida')porNaMoldura(e,x.troca);else if(x.tipo==='claro')e.c=x.cor;else acomodar(e);
  marcar();mostrarRevisao();
}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-rv]');if(!b)return;const x=S.rev[+b.dataset.n];if(b.dataset.rv==='ok')resolver(x);else{ir('editor');if(x.id&&pega(x.id))escolherEl(x.id)}});
function pedirBaixar(){if(S.modo==='escrever')fecharTexto();marcar();if(revisar().length)ir('revisao');else baixar()}
Object.assign(ACOES,{baixar:pedirBaixar,
  'baixar-mesmo'(){S.pj.aceitos=[...new Set([...(S.pj.aceitos||[]),...S.rev.map(x=>x.chave)])];salvar();baixar()},
  story(){if(S.modo==='escrever')fecharTexto();marcar();S.sel=S.quadro=S.modo=null;ir('story')},carrossel(){ir('editor')},
  'voltar-editor'(){marcar();S.sel=S.quadro=S.modo=null;ir(ehStory()?'story':'editor')}});
