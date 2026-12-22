// Um único desenho para tudo: editor, miniaturas, prévia e arquivo final.
// Medidas em "unidades": cada quadro tem 100 x 125 (1080 x 1350 px na saída).
'use strict';
const QL=100, QA=125;
const med=tela(4,4).getContext('2d');
const fonteCSS=(e,s)=>`${e.p||400} ${s}px "${e.f}", ${/Boska|Zodiak|Sentient|Gambarino|Melodrama/.test(e.f)?'serif':'sans-serif'}`;
function largura(e,txt){med.font=fonteCSS(e,100);if('textRendering'in med)med.textRendering='geometricPrecision';if('letterSpacing'in med)med.letterSpacing=(e.ls||0)*100+'px';return med.measureText(txt).width/100}
const letrasDe=e=>e.alta?e.txt.toLocaleUpperCase('pt-BR'):e.txt;
const recuo=(e,l)=>e.al==='c'?(e.w-l)/2:e.al==='d'?e.w-l:0; // alinhamento: quanto a linha anda para a direita
function quebrar(e,s){
  if(e.linha)return[letrasDe(e).replace(/\n/g,' ')];
  const out=[];
  for(const par of letrasDe(e).split('\n')){let l='';for(const p of par.split(' ')){const t=l?l+' '+p:p;if(l&&largura(e,t)*s>e.w){out.push(l);l=p}else l=t}out.push(l)}
  return out;
}
// tamanho e linhas; textos "auto" diminuem até caber
function compor(e){
  let s=e.s;
  if(e.auto){const L=e.auto.linhas,min=e.s*.3;while(s>min){const l=quebrar(e,s);if(l.length<=L&&l.every(t=>largura(e,t)*s<=e.w))break;s*=.95}}
  if(e.linha&&e.cabe)s=Math.min(e.s,e.cabe/Math.max(.1,largura(e,letrasDe(e).replace(/\n/g,' '))));
  return{s,l:quebrar(e,s)};
}
const DICA='Escreva aqui';
function comDica(e){return e.t==='txt'&&!e.txt.trim()?{...e,txt:e.dica||DICA,fantasma:true}:e}
function caixa(e){
  if(e.t!=='txt')return{x:e.x,y:e.y,w:e.w,h:e.h};
  const v=comDica(e),c=compor(v),h=c.l.length*c.s*(e.lh||1);
  return{x:e.x,y:e.anc==='b'?e.y-h:e.y,w:e.w,h};
}
// onde fica a foto dentro da moldura
function janela(e){
  if(e.m==='post'){const m=e.w/88;return{x:0,y:12.2*m,w:e.w,h:e.h-28.6*m,m}}
  if(e.m==='polaroid'){const m=e.w/60;return{x:3.4*m,y:3.4*m,w:e.w-6.8*m,h:e.h-17*m,m}}
  return{x:0,y:0,w:e.w,h:e.h,m:1};
}
const alturaPost=(w,h)=>h+28.6*w/88, alturaPola=(w,h)=>h+17*w/60;
function recorte(e,f){ // pedaço da foto, em fração de 0 a 1
  const j=janela(e),r=j.w/j.h,a=f.w/f.h,z=e.z||1;let w=a>r?r/a:1,h=a>r?1:a/r;w/=z;h/=z;
  return{x:(1-w)*(e.ox??.5),y:(1-h)*(e.oy??.45),w,h};
}
// enquadra no que tem mais detalhe e evita que o corte passe pela parte mais cheia
function focar(e,f,centro=.06){
  const base={...e,z:1},n=11,j=janela(e);let melhor=-1e9,ox=.5,oy=.45;
  const cortes=[];for(let c=Math.ceil((e.x+j.x)/QL)*QL;c<e.x+j.x+j.w;c+=QL){const q=(c-e.x-j.x)/j.w;if(q>.04&&q<.96)cortes.push(q)}
  const at=(x,y)=>f.det[Math.min(GR-1,Math.max(0,Math.floor(y*GR)))*GR+Math.min(GR-1,Math.max(0,Math.floor(x*GR)))];
  const r0=recorte({...base,ox:0,oy:0},f),sx=r0.w<.995,sy=r0.h<.995;
  for(let a=0;a<(sx?n:1);a++)for(let b=0;b<(sy?n:1);b++){
    const o=sx?a/(n-1):.5,p=sy?b/(n-1):.45,r=recorte({...base,ox:o,oy:p},f);let s=0;
    for(let i=0;i<14;i++)for(let k=0;k<14;k++)s+=at(r.x+r.w*(i+.5)/14,r.y+r.h*(k+.5)/14);s/=196;
    let c=0;for(const q of cortes)for(let k=0;k<20;k++)for(const d of[-.012,0,.012])c+=at(r.x+r.w*(q+d),r.y+r.h*(k+.5)/20)/60;
    const nota=s-c*.9-(Math.abs(o-.5)+Math.abs(p-.4))*centro;if(nota>melhor){melhor=nota;ox=o;oy=p}
  }
  e.ox=ox;e.oy=oy;return e;
}
// o lado da foto (alto ou baixo) com mais espaço livre para o título
function ladoCalmo(e,f,preferido){
  const r=recorte(e,f),soma=(a,b)=>{let s=0;for(let i=0;i<10;i++)for(let k=0;k<8;k++){const x=r.x+r.w*Math.min(1,(8+84*i/9)/e.w),y=r.y+r.h*(a+(b-a)*k/7);s+=f.det[Math.min(GR-1,Math.floor(y*GR))*GR+Math.min(GR-1,Math.floor(x*GR))]}return s/80};
  const alto=soma(.06,.4),baixo=soma(.62,.95);return preferido==='baixo'?(baixo<alto*1.1?'baixo':'alto'):(alto<baixo*1.3?'alto':'baixo');
}
const P=typeof Path2D!=='undefined'?{cor:new Path2D('M12 20S3.5 15 3.5 9.2A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8.5 1.8C20.5 15 12 20 12 20Z'),bal:new Path2D('M20 20l-1.2-3.6A8.5 8.5 0 1 0 16 19Z'),env:new Path2D('M21 3.5 3 9l7.5 4L21 3.5ZM21 3.5 15 21l-4.5-8')}:{};
function redondo(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)))}
// escurece de leve atrás do título, só o quanto a foto precisar
function veu(c,e,f,j){
  const alto=e.veu==='alto',r=recorte(e,f);let s=0;for(let i=0;i<12;i++){const y=r.y+r.h*(alto?(i%4+.5)/10:1-(i%4+.5)/10),x=r.x+r.w*((i%3)+.5)/4.5;s+=f.luz[Math.min(7,Math.floor(y*8))*8+Math.min(7,Math.floor(x*8))]}
  const a=Math.min(.62,Math.max(.12,(s/12-45)/250)),g=c.createLinearGradient(0,alto?j.y:j.y+j.h,0,alto?j.y+j.h*.62:j.y+j.h*.38);
  g.addColorStop(0,`rgba(14,20,16,${a})`);g.addColorStop(.55,`rgba(14,20,16,${a*.6})`);g.addColorStop(1,'rgba(14,20,16,0)');c.fillStyle=g;c.fillRect(j.x,j.y,j.w,j.h);
}
// letra grande reduzida pela escala: evita que o navegador arredonde o espaço entre letras
function linhaTexto(c,e,s,txt,x,y,traco){const K=100/s;c.save();c.translate(x,y);c.scale(1/K,1/K);c.font=fonteCSS(e,100);if('textRendering'in c)c.textRendering='geometricPrecision';if('letterSpacing'in c)c.letterSpacing=(e.ls||0)*100+'px';if(traco){c.lineWidth=traco;c.strokeText(txt,0,0)}else c.fillText(txt,0,0);c.restore()}
function curto(e,s,txt,max){if(largura(e,txt)*s<=max)return txt;while(txt&&largura(e,txt+'…')*s>max)txt=txt.slice(0,-1);return txt.trimEnd()+'…'}
function desenharEl(c,e0,pj,amb){
  const e=comDica(e0);if(e.fantasma&&!amb.editor)return;if(amb.pular===e.id)return;
  const b=caixa(e);c.save();if(e.op!=null)c.globalAlpha=e.op;c.translate(b.x+b.w/2,b.y+b.h/2);if(e.rot)c.rotate(e.rot*Math.PI/180);c.translate(-b.w/2,-b.h/2);
  if(e.t==='foto'){
    const f=amb.fotos.get(e.foto),j=janela(e);
    if(e.m){c.save();c.shadowColor='rgba(25,32,50,.32)';c.shadowBlur=5*amb.U;c.shadowOffsetY=1.6*amb.U;c.fillStyle='#fff';redondo(c,0,0,b.w,b.h,(e.m==='post'?3.5:.8)*j.m);c.fill();c.restore()}
    if(f)desenharFoto(c,e,f,j,b,pj,amb);else{c.fillStyle='#c9cfc6';c.fillRect(j.x,j.y,j.w,j.h)}
    if(e.m==='post'){const m=j.m,F={f:'Switzer',p:600,ls:-.01},perfil=pj.perfil||apelido(pj.nome);
      c.save();c.beginPath();c.arc(7*m,6.1*m,3.6*m,0,7);c.clip();const cp=amb.fotos.get(pj.capa)||f;if(cp){const q=Math.min(cp.mapa.width,cp.mapa.height);c.drawImage(cp.mapa,(cp.mapa.width-q)/2,(cp.mapa.height-q)/2,q,q,3.4*m,2.5*m,7.2*m,7.2*m)}c.restore();
      c.fillStyle='#1a211b';c.textBaseline='middle';linhaTexto(c,F,3.7*m,curto(F,3.7*m,perfil,60*m),12.8*m,6.3*m);for(let i=0;i<3;i++){c.beginPath();c.arc((79.5+i*2.1)*m,6.1*m,.6*m,0,7);c.fill()}
      const y=j.y+j.h;c.strokeStyle='#1a211b';c.lineJoin='round';['cor','bal','env'].forEach((k,i)=>{c.save();c.translate((3.2+i*8.8)*m,y+2.4*m);c.scale(6.4*m/24,6.4*m/24);c.lineWidth=1.8;c.stroke(P[k]);c.restore()});
      c.textBaseline='alphabetic';const wn=(largura(F,perfil)*3.6+1.2)*m;linhaTexto(c,F,3.6*m,curto(F,3.6*m,perfil,50*m),3.6*m,y+13.2*m);if(e.leg){const G={f:'Switzer',p:400,ls:-.01};linhaTexto(c,G,3.6*m,curto(G,3.6*m,e.leg,80*m-Math.min(wn,51*m)),3.6*m+Math.min(wn,51*m),y+13.2*m)}
    }
    if(e.m==='polaroid'&&e.leg){const m=j.m,F={f:'Caveat',p:500,ls:0};c.fillStyle='#2a312b';c.textBaseline='middle';linhaTexto(c,F,7.6*m,curto(F,7.6*m,e.leg,b.w-9*m),4.4*m,j.y+j.h+6.6*m)}
  }else if(e.t==='txt'){
    const k=compor(e),lh=k.s*(e.lh||1);c.fillStyle=e.c;c.textBaseline='alphabetic';if(e.fantasma)c.globalAlpha=.42;else if(e.d&&e.d.c)destacar(c,e,k,lh,amb.U);
    k.l.forEach((t,i)=>{let x=e.repete||!e.al?0:recuo(e,largura(e,t)*k.s);const y=lh*i+lh/2+k.s*.33;linhaTexto(c,e,k.s,t,x,y);if(e.repete&&!e.fantasma){const w=largura(e,t)*k.s+k.s*.28;if(w>1)for(x=w;x<b.w;x+=w)linhaTexto(c,e,k.s,t,x,y)}});
  }else if(e.t==='img'){
    const a=amb.pecas.get(e.peca);if(a&&a.img)c.drawImage(a.img,0,0,b.w,b.h);
  }else if(e.t==='forma'){
    const p=caminhoForma(e.k,b.w,b.h,e.r||0,e);if(e.so){c.shadowColor='rgba(8,12,10,.42)';c.shadowBlur=4*amb.U;c.shadowOffsetY=1.6*amb.U}if(e.l&&e.k!=='janela'){c.strokeStyle=e.c;c.lineWidth=e.l;c.lineJoin=e.r?'round':'miter';c.stroke(p)}else{c.fillStyle=e.c;c.fill(p,e.k==='janela'?'evenodd':'nonzero')}
  }else if(e.t==='quadro')molduraTexto(c,e,b);
  else if(e.t==='fita')desenharFita(c,e,b,amb.U);else if(e.t==='des')desenharRisco(c,e,b);
  else if(e.t==='trac'){
    c.strokeStyle=e.c;c.lineWidth=2.6;c.lineCap=c.lineJoin='round';c.scale(b.w/100,b.h/100);c.stroke(new Path2D(TRACOS[e.k]));
  }
  c.restore();
}
function toca(e,x0,x1){const b=caixa(e),g=(e.rot?Math.max(b.w,b.h)*.25:0)+6;return b.x-g<x1&&b.x+b.w+g>x0}
// desenha um pedaço da tira, a partir de x0
function desenhar(ctx,pj,o){
  const{U,x0=0,y0=0,w}=o;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=pj.fundo;ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.setTransform(U,0,0,U,-x0*U,-y0*U);ctx.imageSmoothingQuality='high';
  if(pj.textura)cobrir(ctx,papel(),0,0,pj.n?pj.n*100:100,180,88/768,.7);
  for(const e of pj.els)if(toca(e,x0,x0+w))desenharEl(ctx,e,pj,o);
  ctx.restore();
}
const apelido=n=>(n||'nosso encontro').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'').slice(0,26)||'nosso.encontro';
const TRACOS=(()=>{let sol='';for(let i=0;i<20;i++){const a=i*Math.PI/10;sol+=`M${(50+12*Math.cos(a)).toFixed(1)} ${(50+12*Math.sin(a)).toFixed(1)}L${(50+44*Math.cos(a)).toFixed(1)} ${(50+44*Math.sin(a)).toFixed(1)}`}
  return{sol,serra:'M4 80 32 34l16 24 14-20 34 42M24 47l8 6 7-7M82 22a8 8 0 1 1-16 0a8 8 0 1 1 16 0',seta:'M10 62C28 20 48 26 46 48S26 66 34 44 66 26 88 42M76 32l13 10-12 12',barraca:'M8 82 50 18l42 64ZM50 18v64M50 40 36 82M50 40l14 42',lua:'M66 14a38 38 0 1 0 20 52A32 32 0 0 1 66 14Z',onda:'M4 50q11.500-22 23 0t23 0 23 0 23 0',coracao:'M50 84S14 62 14 37A18.500 18.500 0 0 1 50 30a18.500 18.500 0 0 1 36 7C86 62 50 84 50 84Z'}})();
