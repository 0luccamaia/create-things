// Abertura: as fotos soltas viram um carrossel de verdade, montado pelo mesmo motor do site.
'use strict';
const abertura=(()=>{
  const palco=$('#palco');if(!palco)return null;
  const FOTOS=['1508672019048-805c876b67e2','1551632811-561732d1e306','1539635278303-d4002c07eae3','1478131143081-80f7f84ca84d','1501555088652-021faa106b9b'];
  const ESTI=['placas','adesivos','pasta','macio','recorte','contorno'],N=FOTOS.length;
  const CORES=[['#bccbec','#6f8567','#3b4637'],['#c9d6e6','#7c93a8','#4c6b4a'],['#e2b39b','#a8674f','#3b4637'],['#2f3e5c','#b65a3a','#1d241f'],['#dfe6c8','#8fa56f','#4f6a43']];
  const giro=palco.querySelector('.giro'),tv=palco.querySelector('.viva'),cv=tv.querySelector('canvas'),cts=tv.querySelector('.cts'),fio=palco.querySelector('.fio'),mira=palco.querySelector('.mira'),bot=$('#palco-b');
  const FECHADA='inset(-70px calc(100% + 70px) -70px -70px)',calmo=matchMedia('(prefers-reduced-motion:reduce)'),fino=matchMedia('(hover:hover)');
  const espera=ms=>new Promise(r=>setTimeout(r,calmo.matches?0:ms));
  let ordem=[],mapa=new Map(),pj=null,k=0,volta=0,estado='solto',quer='montado',prox=false,rodando=false,pronto=false,mexeu=false,dentro=false,mao=null,G={};

  const cartas=FOTOS.map((_,i)=>{const d=document.createElement('div');d.className='ft';d.style.background=`linear-gradient(${CORES[i][0]} 58%,${CORES[i][2]} 58%)`;giro.append(d);return d});
  const cartaDe=id=>cartas[ordem.findIndex(f=>f.id===id)];

  // sem internet, paisagens desenhadas aqui fazem o papel das fotos
  async function paisagem(i){
    const c=document.createElement('canvas'),[a,b,d]=CORES[i],w=c.width=i%2?720:600,h=c.height=i%2?540:750,x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);
    g.addColorStop(0,a);g.addColorStop(1,'#f3e6d6');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff3dc';x.beginPath();x.arc(w*(.25+i*.12),h*.3,h*.09,0,7);x.fill();
    [[b,.52,.13],[d,.7,.08]].forEach(([cor,y,alt],j)=>{x.fillStyle=cor;x.beginPath();x.moveTo(0,h);for(let q=0;q<=w;q+=8)x.lineTo(q,h*(y+alt*Math.sin(q/w*(5+j*2)+i*1.7+j)));x.lineTo(w,h);x.fill()});
    return new Promise(r=>c.toBlob(r,'image/jpeg',.9));
  }
  async function pegar(i){
    let b;try{const r=await fetch(`https://images.unsplash.com/photo-${FOTOS[i]}?w=720&q=72&fm=jpg&fit=max`,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw 0;b=await r.blob()}catch(e){b=await paisagem(i)}
    const hora=(EXEMPLO[[2,3,4,7,11][i]]||{}).hora;let f;try{f=await lerFoto(b,hora)}catch(e){f=await lerFoto(await paisagem(i),hora)}
    const im=new Image();im.alt='';im.draggable=false;im.src=f.url;await im.decode().catch(()=>{});cartas[i].append(im);return f;
  }

  // ---------- medidas ----------
  const montado=()=>{pj=montar({nome:'',perfil:'',textos:{},legendas:{},els:[]},ESTI[k%ESTI.length],0,[...ordem].sort((a,b)=>a.lugar-b.lugar));pj.els=pj.els.filter(e=>e.t!=='foto'||mapa.has(e.foto))};
  function medidas(){const W=palco.clientWidth,H=palco.clientHeight,n=pj?pj.n:N,h=Math.min(H-20,W/(n*.8)),w=Math.round(h*.8*n);return G={W,H,w,h:w/n*1.25,U:w/(n*100),x:(W-w)/2,y:(H-w/n*1.25)/2}}
  function pintar(){
    if(!pj)return;medidas();Object.assign(tv.style,{left:G.x+'px',top:G.y+'px',width:G.w+'px',height:G.h+'px'});
    tiraEm(cv,pj,G.w,{fotos:mapa,pecas:new Map(),refazer:()=>pintar()});cts.innerHTML=cortesEm(pj.n,G.U,9);
    bot.querySelector('b').textContent=ESTILOS[pj.estilo].nome;
  }
  const caixas=()=>pj.els.filter(e=>e.t==='foto').map(e=>({e,id:e.foto,x:G.x+e.x*G.U,y:G.y+e.y*G.U,w:e.w*G.U,h:e.h*G.U,r:e.rot||0}));
  function lugares(){const m=new Map();caixas().forEach(c=>{const a=m.get(c.id);if(!a||a.w*a.h<c.w*c.h)m.set(c.id,c)});return m}
  function solta(i){const{W,H}=G,h=Math.min(H*.8,W/2.9),w=h*.8,v=(i*37+volta*53)%7-3,passo=Math.min(w*.92,(W-w-24)/(N-1));return{x:W/2+(i-(N-1)/2)*passo-w/2,y:(H-h)/2+(i%2?-1:1)*H*.035+v*1.4,w,h,r:(i%2?1:-1)*(4+Math.abs(v)*1.7)}}
  function por(d,c,anda=true){d.classList.toggle('ja',!anda);d.style.width=c.w+'px';d.style.height=c.h+'px';d.style.transform=`translate(${c.x}px,${c.y}px) rotate(${c.r||0}deg)`;if(!anda)void d.offsetWidth}
  const naOrdem=()=>[...ordem].sort((a,b)=>a.lugar-b.lugar);
  function espalhar(anda){naOrdem().forEach((f,i)=>{const d=cartaDe(f.id);d.classList.remove('fora','chapa');d.style.zIndex=i%2?3:2;d.style.transitionDelay=anda?i*35+'ms':'';por(d,solta(i),anda)})}

  // ---------- montar e soltar ----------
  async function cortina(abre){
    const de=FECHADA,ate='inset(-70px -70px -70px -70px)',o={duration:calmo.matches?1:abre?760:460,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'};
    fio.style.cssText=`top:${G.y-12}px;height:${G.h+24}px;left:${G.x}px`;const vai=[{transform:'translateX(-70px)',opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{transform:`translateX(${G.w+70}px)`,opacity:0}];
    fio.animate(vai,{...o,fill:'none',direction:abre?'normal':'reverse'});
    tv.getAnimations().forEach(a=>a.cancel());tv.style.clipPath=abre?ate:de;await tv.animate([{clipPath:de},{clipPath:ate}],{...o,fill:'none',direction:abre?'normal':'reverse'}).finished.catch(()=>{});
  }
  async function juntar(){
    const L=lugares();naOrdem().forEach((f,i)=>{const d=cartaDe(f.id),c=L.get(f.id);d.style.transitionDelay=i*55+'ms';d.classList.add('chapa');if(c)por(d,c);else d.classList.add('fora')});
    await espera(720);await cortina(true);cartas.forEach(d=>d.classList.add('fora'));estado='montado';palco.classList.add('ok');
  }
  async function recolher(){
    palco.classList.remove('ok');mira.hidden=true;const L=lugares();ordem.forEach(f=>{const d=cartaDe(f.id),c=L.get(f.id);if(c){d.style.transitionDelay='';por(d,c,false);d.classList.add('chapa');d.classList.remove('fora')}});
    await cortina(false);volta++;espalhar(true);await espera(620);estado='solto';
  }
  async function correr(){
    if(rodando||!pronto)return;rodando=true;
    try{for(;;){
      if(prox&&estado==='solto'){prox=false;k++;montado();pintar();tv.style.clipPath=FECHADA;espalhar(true);await espera(160)}
      else if(prox)await recolher();
      else if(quer==='montado'&&estado==='solto')await juntar();
      else if(quer==='solto'&&estado==='montado')await recolher();
      else break;
    }}finally{rodando=false}
  }
  const outro=()=>{if(!pronto||rodando)return;prox=true;correr()};

  // ---------- dedo e mouse ----------
  const ponto=ev=>{const r=palco.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top}};
  const sobre=(p,fora)=>{const l=caixas().filter(c=>c.id!==fora&&p.x>=Math.max(c.x,G.x)&&p.x<=Math.min(c.x+c.w,G.x+G.w)&&p.y>=c.y&&p.y<=c.y+c.h);return l[l.length-1]};
  const mirar=c=>{mira.hidden=!c;if(c)mira.style.cssText=`left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;transform:rotate(${c.r}deg)`};
  const inclinar=p=>{giro.style.transform=p&&!calmo.matches&&fino.matches?`rotateX(${((.5-p.y/G.H)*9).toFixed(2)}deg) rotateY(${((p.x/G.W-.5)*11).toFixed(2)}deg)`:''};
  palco.addEventListener('pointerdown',ev=>{if(ev.button||!pronto)return;mexeu=true;const p=ponto(ev),c=estado==='montado'&&!rodando&&sobre(p);mao={p,c,id:ev.pointerId,anda:false}});
  palco.addEventListener('pointermove',ev=>{
    if(!pronto)return;const p=ponto(ev);
    if(!mao){if(ev.pointerType==='mouse'){inclinar(p);const c=estado==='montado'&&!rodando&&sobre(p);mirar(c);palco.style.cursor=c?'grab':'pointer'}return}
    if(ev.pointerId!==mao.id)return;const dx=p.x-mao.p.x,dy=p.y-mao.p.y;
    if(!mao.anda){if(!mao.c||Math.hypot(dx,dy)<7)return;mao.anda=true;try{palco.setPointerCapture(ev.pointerId)}catch(e){}inclinar();palco.style.cursor='grabbing';const d=mao.d=cartaDe(mao.c.id);d.style.transitionDelay='';por(d,mao.c,false);d.classList.remove('fora','chapa');d.classList.add('mao');const l=Math.min(mao.c.w,G.h*.62),a=mao.c.h/mao.c.w*l;mao.t={w:l,h:Math.min(a,G.h*.8)}}
    const t=mao.t;mao.d.classList.add('ja');mao.d.style.width=t.w+'px';mao.d.style.height=t.h+'px';mao.d.style.transform=`translate(${p.x-t.w/2}px,${p.y-t.h/2}px) rotate(${Math.max(-9,Math.min(9,dx/22))}deg)`;
    mao.q=sobre(p,mao.c.id);mirar(mao.q);
  });
  async function largar(ev,vale){
    const m=mao;if(!m||ev.pointerId!==m.id)return;mao=null;palco.style.cursor='';if(!m.anda){if(vale)outro();return}
    const d=m.d,q=vale&&m.q;mirar();d.classList.remove('mao');rodando=true;
    try{if(q){
      const A=mapa.get(m.c.id),B=mapa.get(q.id),o=cartaDe(B.id);[A.lugar,B.lugar]=[B.lugar,A.lugar];
      por(o,q,false);o.classList.add('chapa');o.classList.remove('fora');o.style.transitionDelay='';
      const trocar={[A.id]:B,[B.id]:A};pj.els.forEach(e=>{const f=e.t==='foto'&&trocar[e.foto];if(f){e.foto=f.id;focar(e,f)}});
      d.classList.add('chapa');por(d,q);por(o,m.c);await espera(560);pintar();o.classList.add('fora');
    }else{d.classList.add('chapa');por(d,m.c);await espera(520)}d.classList.add('fora')}finally{rodando=false;correr()}
  }
  palco.addEventListener('pointerup',ev=>largar(ev,true));palco.addEventListener('pointercancel',ev=>largar(ev,false));
  palco.addEventListener('pointerenter',()=>dentro=true);palco.addEventListener('pointerleave',()=>{dentro=false;if(!mao||!mao.anda){mao=null;inclinar();mirar()}});
  bot.addEventListener('click',()=>{mexeu=true;outro()});

  // arquivos chegando por cima da página: a tira se solta para receber
  new MutationObserver(()=>{const q=$('#solte').classList.contains('sobre')?'solto':'montado';if(q!==quer){quer=q;correr()}}).observe($('#solte'),{attributes:true,attributeFilter:['class']});
  setInterval(()=>{if(mexeu||dentro||calmo.matches||document.hidden||volta>=ESTI.length||document.body.dataset.tela!=='inicio'||$('#convite').hidden)return;outro()},5600);

  let comecou=false;
  async function comecar(){
    comecou=true;medidas();cartas.forEach((d,i)=>por(d,solta(i),false));
    ordem=await Promise.all(FOTOS.map((_,i)=>pegar(i)));ordem.forEach((f,i)=>{f.lugar=i;mapa.set(f.id,f)});await letras;
    montado();pintar();tv.style.clipPath=FECHADA;espalhar(false);pronto=true;bot.hidden=false;await espera(500);correr();
  }
  new ResizeObserver(()=>{if(!palco.clientWidth)return;if(!comecou)return comecar();if(!pronto){medidas();cartas.forEach((d,i)=>por(d,solta(i),false));return}pintar();if(estado==='solto'&&!rodando)espalhar(false)}).observe(palco);
  return{outro};
})();
