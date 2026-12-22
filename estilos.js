// Cada estilo recebe as fotos já em ordem e devolve a tira pronta.
'use strict';
const sorteio=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const maiuscula=s=>s.charAt(0).toUpperCase()+s.slice(1);
const horaTxt=t=>{const d=new Date(t);return`${d.getHours()}h${String(d.getMinutes()).padStart(2,'0')}`};
const diaTxt=t=>new Date(t).toLocaleDateString('pt-BR',{weekday:'long'}).replace('-feira','');
const momento=f=>f&&f.hora?`${maiuscula(diaTxt(f.hora))}, ${horaTxt(f.hora)}`:'';
function palavraDoDia(fs){const h=fs.filter(f=>f.hora).map(f=>f.hora);if(!h.length)return'';const d=new Set(h.map(t=>new Date(t).toDateString()));return d.size===1?diaTxt(h[0]):new Date(h[0]).toLocaleDateString('pt-BR',{month:'long'})}

function oficina(pj,fotos){
  const els=[];
  return{els,
    foto(f,x,y,w,h,o={}){if(!f)return;const e={id:uid(),t:'foto',foto:f.id,x,y,w,h,...o};if(o.m==='post')e.h=alturaPost(w,h);if(o.m==='polaroid')e.h=alturaPola(w,h);if(o.m)e.leg=pj.legendas[f.id]??momento(f);focar(e,f);els.push(e);return e},
    txt(chave,padrao,x,y,w,s,o={}){els.push({id:uid(),t:'txt',chave,txt:chave==='titulo'?(pj.nome||'Nosso encontro'):pj.textos[chave]??padrao,x,y,w,s,...o})}
  };
}
const BOSKA={f:'Boska',p:400,c:'#ffffff',ls:-.035,lh:.94}, FRASE={f:'Boska',p:400,c:'#eef0e8',ls:-.01,lh:1.14}, TIT={auto:{linhas:3}};

// foto de capa com o título no lado mais livre
function capa(o,f,w,T,pref){
  const e=o.foto(f,0,0,w,125),l=ladoCalmo(e,f,pref);e.veu=l;
  o.txt('titulo','',8,l==='alto'?9:118,84,21,l==='alto'?T:{...T,anc:'b'});return e;
}
const ESTILOS={
 serra:{nome:'Serra',cores:['#3b4637','#2c3b45','#54443a'],montar(fs,pj,o,r){
  const k=fs.length;let x=0,i=0,q=0;const frase=(f,a,b,w=37)=>o.txt('frase'+(++q),momento(f).replace(', ',',\n'),a,b,w,6,{...FRASE,de:(o.els.find(e=>e.foto===f.id)||{}).id});
  const veuT={veu:'alto'};
  if(k===1){const e=capa(o,fs[0],200,{...BOSKA,...TIT},'alto'),alto=e.veu==='alto';o.txt('fim','Até o próximo',108,alto?11:117,84,15,{...BOSKA,...TIT,...(alto?{}:{anc:'b'})});return 2}
  capa(o,fs[i++],150,{...BOSKA,...TIT},'alto');o.foto(fs[i],158,10,34,44);frase(fs[i++],158,92);x=200;
  if(k===2)return 2;
  const m1=()=>{o.foto(fs[i++],x+12,12,76,101);x+=100};
  const m2=()=>{const f=[fs[i++],fs[i++]].sort((a,b)=>b.w/b.h-a.w/a.h);if(r()<.5){o.foto(f[0],x+50,0,150,125);o.foto(f[1],x+8,71,34,44);frase(f[1],x+8,10)}else{o.foto(f[0],x,0,150,125);o.foto(f[1],x+158,71,34,44);frase(f[1],x+158,10)}x+=200};
  const m3=()=>{const f=[fs[i++],fs[i++],fs[i++]].sort((a,b)=>b.w/b.h-a.w/a.h);const b=r()<.5;o.foto(f[1],x+8,b?10:31,40,84);o.foto(f[0],x+56,b?10:47,90,68);o.foto(f[2],x+154,b?43:10,38,72);frase(f[0],x+56,b?92:10);x+=200};
  const f1=()=>{o.foto(fs[i++],x,0,100,80);o.txt('fim','Até o próximo',x+8,88,84,15,{...BOSKA,auto:{linhas:2}});x+=100};
  const f3=()=>{const f=[fs[i++],fs[i++],fs[i++]].sort((a,b)=>b.w/b.h-a.w/a.h);o.foto(f[0],x,0,150,125,veuT);o.txt('palavra',palavraDoDia(fs),x+9,4,134,44,{...BOSKA,lh:1,auto:{linhas:1},dica:'uma palavra'});o.foto(f[1],x+158,10,88,64);o.foto(f[2],x+256,10,36,46);frase(f[1],x+158,92);o.txt('fim','Até o próximo',x+208,88,84,15,{...BOSKA,auto:{linhas:2}});x+=300};
  if(k===3)f1();else if(k===4){m1();f1()}
  else{let m=k-5;while(m>0){if(m===1){m1();m=0}else if(m===2||m===4){m2();m-=2}else{m3();m-=3}}f3()}
  return x/100}},

 post:{nome:'Post',cores:['#bccbec','#e8dcc9','#c9d6c3','#d9c6e6'],montar(fs,pj,o,r){
  const tinta='#1a211b';o.txt('titulo','',7,8,86,18.5,{f:'Zodiak',p:800,c:tinta,ls:-.03,lh:.96,auto:{linhas:2}});
  const mod=[[88,80,9,2],[56,58,27,-3],[84,80,8,1.5],[62,60,24,-2.5]],g=Math.floor(r()*2)*2;
  const it=fs.map((f,i)=>i===0?{f,w:74,h:44,y:50,rot:-4,x:57}:(([w,h,y,rot])=>({f,w,h,y,rot:rot*(r()<.5?1:-1)}))(mod[(i-1+g)%4]));
  let x=it[0].x+it[0].w;for(let i=1;i<it.length;i++){it[i].x=x+13;x=it[i].x+it[i].w}
  const n=Math.max(2,Math.ceil((x+9)/100)),folga=(n*100-9-x)/Math.max(1,it.length-1);it.forEach((p,i)=>{if(it.length>1)p.x+=Math.min(folga,26)*i;o.foto(p.f,p.x,p.y,p.w,p.h,{m:'post',rot:p.rot})});
  return n}},

 cartaz:{nome:'Cartaz',cores:['#f7f7f5','#1a211b','#e8dcc9'],montar(fs,pj,o,r){
  const claro=pj.fundo!=='#1a211b',g=3,ar=fs.map(f=>Math.min(1.75,Math.max(.72,f.w/f.h))),hs=fs.map((f,i)=>i%3===2?40:48),nat=ar.reduce((s,a,i)=>s+a*hs[i],0)+g*(fs.length-1);
  const n=Math.max(2,Math.round((nat+14)/100)),k=(n*100-14-g*(fs.length-1))/(nat-g*(fs.length-1));
  const alto=k>1.6;let x=7;fs.forEach((f,i)=>{const w=ar[i]*hs[i]*k;o.foto(f,x,70,w,alto?48:hs[i],{r:1.8});x+=w+g});
  o.txt('titulo','',5,66,n*100-10,64,{f:'Switzer',p:600,c:claro?'#1a211b':'#f5f6f2',ls:-.06,lh:1,linha:true,cabe:n*100-14,anc:'b',repete:true});
  return n}},

 fogueira:{nome:'Fogueira',cores:['#6b4426','#46302b','#33403a'],montar(fs,pj,o,r){
  const T={...BOSKA,c:'#fff7ec'},k=fs.length;let x=200,i=1;const baixo={veu:'baixo'};
  if(k===1){capa(o,fs[0],200,{...T,...TIT},'baixo');return 2}
  capa(o,fs[0],130,{...T,...TIT},'baixo');o.txt('frase1','',140,12,52,10,{...T,lh:1.06});
  let ult=null;
  while(k-i>0){
    const s=k-i;
    if(s===1){ult=o.foto(fs[i++],x,0,100,125,baixo);x+=100}
    else if(s===2){const f=[fs[i++],fs[i++]].sort((a,b)=>a.w/a.h-b.w/b.h);o.foto(f[0],x+8,18,84,89);ult=o.foto(f[1],x+110,0,190,125,baixo);x+=300}
    else if(s===3||s===5||r()<.5){const f=[fs[i++],fs[i++],fs[i++]].sort((a,b)=>b.w/b.h-a.w/a.h),m=r()<.5;o.foto(f[0],m?x:x+86,0,114,125);[f[1],f[2]].forEach((g,n)=>o.foto(g,m?x+122:x+8,n?66:12,70,47));x+=200;ult=null}
    else{const f=[fs[i++],fs[i++]].sort((a,b)=>a.w/a.h-b.w/b.h);o.foto(f[0],x,0,76,125);o.foto(f[1],x+86,28,106,70);x+=200;ult=null}}
  if(ult)o.txt('fim','Até o próximo',x-92,118,84,15,{...T,auto:{linhas:2},anc:'b'});
  return x/100}},

 polaroid:{nome:'Polaroid',cores:['#e8dcc9','#bfcdb9','#3b4637'],montar(fs,pj,o,r){
  const esc=pj.fundo==='#3b4637';o.txt('titulo','',8,8,84,25,{f:'Caveat',p:700,c:esc?'#fff':'#1a211b',ls:-.03,lh:.82,auto:{linhas:2}});
  const W=[56,62,52,60],it=fs.map((f,i)=>({f,w:W[i%4],rot:[-5,3,-2,5][i%4]+(r()*2-1)}));
  let x=18;it.forEach((p,i)=>{p.h=p.w*(p.f.w/p.f.h<.9?1.02:.86);p.x=x;const H=alturaPola(p.w,p.h);p.y=i===0?118-H:i%2?7:119-H;if(i>0&&p.x<96&&i%2)p.x=Math.max(p.x,98);x=p.x+p.w*(i%2?.78:.94)});
  const f=Math.max(...it.map(p=>p.x+p.w)),n=Math.max(1,Math.ceil((f+8)/100)),d=(n*100-8-f)/Math.max(1,it.length-1);it.forEach((p,i)=>{p.x+=Math.min(d,20)*i;o.foto(p.f,p.x,p.y,p.w,p.h,{m:'polaroid',rot:p.rot})});
  return n}}
};
// tema e data, numa linha só perto do título
const diaLocal=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
function periodo(i,f){
  if(!i)return'';const a=diaLocal(i),b=f&&f!==i?diaLocal(f):null,mes=d=>d.toLocaleDateString('pt-BR',{month:'long'}),ano=d=>d.getFullYear(),fim=` de ${ano(b||a)}`;
  if(!b)return`${a.getDate()} de ${mes(a)}${fim}`;if(ano(a)!==ano(b))return`${a.getDate()} de ${mes(a)} de ${ano(a)} a ${b.getDate()} de ${mes(b)}${fim}`;
  return a.getMonth()===b.getMonth()?`${a.getDate()} ${(b-a)/864e5<1.5?'e':'a'} ${b.getDate()} de ${mes(a)}${fim}`:`${a.getDate()} de ${mes(a)} a ${b.getDate()} de ${mes(b)}${fim}`;
}
const fichaTxt=pj=>[pj.tema,periodo(pj.ini,pj.fim)].filter(Boolean).join(', ');
function porFicha(pj){
  const txt=pj.naCapa===false?'':fichaTxt(pj),i=pj.els.findIndex(e=>e.chave==='ficha');if(!txt){if(i>=0)pj.els.splice(i,1);return}
  if(i>=0){pj.els[i].txt=txt;return}
  const t=pj.els.find(e=>e.chave==='titulo'),e={id:uid(),t:'txt',chave:'ficha',txt:(pj.textos&&pj.textos.ficha)||txt,x:8.5,y:9,w:raiz(pj)==='post'?47:82,s:4.8,f:'Switzer',p:500,c:t?t.c:'#ffffff',ls:-.01,lh:1.25,auto:{linhas:raiz(pj)==='post'?3:2}};
  if(t){const b=caixa(t);e.x=t.x+.5;if(t.repete){e.y=3.2;e.s=4.2}else if(t.anc==='b'){e.y=b.y-2;e.anc='b'}else if(raiz(pj)==='post')e.y=b.y+b.h+2;else{e.y=3.6;e.s=4.1}if(t.d&&noFundo(t.d.k)){e.d={k:'tarja',c:t.d.c2||t.d.c};e.c=LETRA(e.d.c);if(t.anc==='b')e.y-=4;else{e.y=4.6;e.s=3.9}}if(t.d&&t.d.k==='sombra')e.d={...t.d};if(raiz(pj)==='moldura')e.y=b.y-1;if(t.fi)Object.assign(e,{anc:undefined,d:undefined},t.fi)}
  pj.els.push(e);
}
const raiz=pj=>(ESTILOS[pj.estilo]||{}).raiz||pj.estilo; // estilo próprio herda o jeito do estilo de onde saiu
const ORDEM_ESTILOS=['tarja','recorte','moldura','colagem','selo','pilha','serra','post','cartaz','fogueira','polaroid'];

function montar(base,estilo,semente,sel){
  if(estilo==='mistura'&&base.mistura)return montarMistura(base,semente,sel);
  if(!ESTILOS[estilo])estilo='serra';const E=ESTILOS[estilo];if(E.meu&&base.estilo!==estilo)semente=0;const mesma=base.estilo===estilo&&base.fundoMeu,r=sorteio(semente*7919+estilo.length*31+3);r();
  const pj={nome:'',perfil:'',textos:{},legendas:{},...base,estilo,semente,fundo:E.cores[semente%E.cores.length],capa:sel[0]&&sel[0].id},pal=pj.paleta;delete pj.paleta;delete pj.cor0;
  const tons=E.tons?E.tons[semente%E.cores.length]:null;if(tons)pj.tons=tons;else delete pj.tons;if(E.papel)pj.textura='papel';else delete pj.textura;if(mesma){pj.fundo=mesma;if(base.textura)pj.textura=base.textura;else delete pj.textura}else delete pj.fundoMeu;
  const o=oficina(pj);pj.n=Math.max(1,Math.ceil(E.montar(sel,pj,o,r,tons)));
  o.els.forEach(e=>{const f=e.ef&&e.ef.fundo&&S.fotos.get(e.foto);if(f&&f.rec&&f.rec.cob<.025){e.ef={...e.ef};delete e.ef.fundo;focar(e,f)}}); // pessoa longe demais: a foto entra inteira na forma
  const meus=(base.els||[]).filter(e=>e.meu&&!(E.meu&&E.ids.has(e.o||e.id))).map(e=>({...e,x:Math.min(e.x,pj.n*100-Math.min(e.w,60))}));
  pj.els=[...o.els,...meus];if(base.estilo===estilo&&pj.fontes)pj.els.forEach(e=>{if(e.chave&&pj.fontes[e.chave])Object.assign(e,pj.fontes[e.chave])});porFicha(pj);if(!E.meu)lerBem(pj);if(mesma)acertarLetras(pj);if(pal){pj.cor0={fundo:E.cores[semente%E.cores.length],tons:tons||null};pintarPaleta(pj,pal);if(mesma){pj.fundo=pj.fundoMeu=mesma;acertarLetras(pj)}}if(E.meu)pj.visto=assinatura(pj);return pj;
}
