// Estilos de letra grande sem serifa: tarja, recorte, moldura, pilha, colagem e selo.
'use strict';
const SW={f:'Switzer',p:700,ls:-.05,lh:1.17},CG={f:'Cabinet Grotesk',p:800,ls:-.045,lh:.9},CL={f:'Clash Display',p:600,ls:-.018,lh:.9},TK={f:'Tanker',p:400,ls:-.005,lh:.94};
const FALAS=['Estivemos aqui','Juntos','Dia bom','Foi assim','Sem pressa','Todo mundo','Mais um pouco','Vale lembrar'];
const linhasNome=(pj,min)=>{const n=(pj.nome||'').length;return{linhas:Math.max(min,n>30?4:n>18?3:2)}};
const arDe=f=>f.w/f.h,preso=(v,a,b)=>Math.max(a,Math.min(b,v));
// longe do corte: empurra um texto de largura w para dentro de um quadro
const foraDoCorte=(x,w,n)=>{if(w>86)return Math.floor((x+w/2)/100)*100+7;const q=preso(Math.floor((x+w/2)/100),0,n-1);return preso(x,q*100+7,q*100+93-w)};
function ajudantes(pj,o,fs,r){
  let q=0;const falas=[...FALAS];for(let i=falas.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[falas[i],falas[k]]=[falas[k],falas[i]]}
  return{
    forma(k,x,y,w,h,c,op={}){o.els.push({id:uid(),t:'forma',k,x,y,w,h,c,rot:0,...op})},
    quadro(chave,x,y,w,h,c,op={}){o.els.push({id:uid(),t:'quadro',chave,txt:pj.textos[chave]??(pj.tema||'Até o próximo encontro'),x,y,w,h,c,f:'Switzer',p:600,ls:.06,s:3.3,rot:0,...op})},
    // etiqueta de uma linha, com largura certa, longe do corte
    etiq(f,x,y,s,d,op={}){const chave='frase'+(++q),txt=pj.textos[chave]??(momento(f)||falas[q%falas.length]),e={id:uid(),t:'txt',chave,txt,x,y,s,f:'Switzer',p:600,ls:-.035,lh:1.2,linha:true,c:d?LETRA(d.c):'#ffffff',...(d?{d}:{}),...op};e.w=largura(e,txt)*s+.5;if(e.w>76){e.s*=76/e.w;e.w=76}const m=d?e.s*.55:0;e.x=op.livre?x:foraDoCorte(x-m,e.w+2*m,op.n||99)+m;delete e.livre;delete e.n;if(f)e.de=(o.els.find(z=>z.foto===f.id)||{}).id;o.els.push(e);return e},
    palavra(i){return falas[(q+i+3)%falas.length]}
  };
}
Object.assign(ESTILOS,{
 // foto inteira e frases em blocos de cor, linha por linha
 tarja:{nome:'Tarja',cores:['#1a211b','#20306b','#4a1f16'],tons:[['#e9ff5c','#dccbff','#ff5a24'],['#ffd84a','#ffffff','#ff7fb5'],['#ffb8e0','#fff1d6','#ffcf3a']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),col=[];let i=1;col.push({f:[fs[0]],w:preso(125*arDe(fs[0]),118,150)});
  while(i<fs.length){const f=fs[i],g=fs[i+1];if(g&&arDe(f)>1.2&&arDe(g)>1.2&&col.length%2===0){col.push({f:[f,g],w:84});i+=2}else{col.push({f:[f],w:preso(125*arDe(f),82,142)});i++}}
  const nat=col.reduce((s,c)=>s+c.w,0),n=Math.max(2,Math.round(nat/100)),k=n*100/nat;let x=0;col.forEach((c,j)=>{c.x=x;c.w*=k;const u=c.f.length;c.f.forEach((f,m)=>{const e=o.foto(f,x,m*62.5,c.w,125/u);if(!j&&!m)c.e=e});x+=c.w});
  const alto=ladoCalmo(col[0].e,fs[0],'baixo')==='alto';o.txt('titulo','',11,alto?14:114,80,18.5,{...SW,c:LETRA(a),d:{k:'tarja',c:a,c2:b},auto:linhasNome(pj,3),...(alto?{}:{anc:'b'})});
  const t=caixa(o.els[o.els.length-1]);A.forma('estrela',76,alto?t.y+t.h+3:t.y-21,17,17,z,{rot:14});
  col.slice(1).forEach((c,j)=>{const f=c.f[0],s=[8.4,7,9.6][j%3];if(j===col.length-2&&c.x+c.w/2>n*100-100)A.etiq(f,c.x+9,12,s,{k:'tarja',c:j%2?a:b},{rot:-3,n});else A.etiq(f,c.x+c.w*(j%2?.2:.12),[96,20,78,34][j%4],s,{k:j%3===1?'seta':'tarja',c:[b,a,'#ffffff'][j%3]},{rot:[-4,3,-2.5,4][j%4],n})});
  o.txt('fim','Até o próximo',(n-1)*100+11,114,80,17,{...SW,c:LETRA(b),d:{k:'tarja',c:b,c2:a},auto:{linhas:2},anc:'b'});return n}},

 // pessoas recortadas saltando para fora de blocos de cor
 recorte:{nome:'Recorte',cores:['#f3f1ec','#cfe0ff','#1d3a2b'],tons:[['#ff4b33','#cdb4ff','#1a211b'],['#1f3fd6','#ff8a3d','#1a211b'],['#cdb4ff','#ffd84a','#f3f1ec']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),tinta=LETRA(pj.fundo),k=fs.length,FM=['caixa','circulo','arco','flor'];let i=0,x=0,v=Math.floor(r()*2),n=0;const fio=o.els.length;
  const sai=(f,X,Y,W,H,c)=>{const fm=FM[v++%4];if((fm==='circulo'||fm==='flor')&&H>W*1.25){Y+=(H-W*1.25)/2;H=W*1.25}return o.foto(f,X,Y,W,H,{forma:fm,r:fm==='caixa'?9:fm==='arco'?4:0,cf:c,ef:{fundo:1}})},pil=(f,X,Y,c,rot,s=6.4)=>A.etiq(f,X,Y,s,{k:'pilula',c},{rot});
  o.txt('titulo','',7,9.5,87,25,{...CG,c:tinta,auto:linhasNome(pj,2)});const t=caixa(o.els[o.els.length-1]),y0=preso(t.y+t.h-3,24,52);v=0;sai(fs[i],13,y0,74,119-y0,a);pil(fs[i++],9,103,b,-6,7);x=100;
  while(i<k-1){const s=k-1-i;
   if(s===2||s>=4||(s===3&&r()<.5)){const f=[fs[i++],fs[i++]].sort((p,q)=>arDe(p)-arDe(q)),d=i%4<2;
     if(d){sai(f[0],x+9,8,72,108,b);o.foto(f[1],x+90,8,102,80,{r:7});A.etiq(f[1],x+107,95,14.5,null,{f:'Cabinet Grotesk',p:800,ls:-.04,c:tinta});A.forma('estrela',x+174,76,24,24,a,{rot:10})}
     else{o.foto(f[1],x+9,8,102,80,{r:7});A.etiq(f[1],x+9,95,14.5,null,{f:'Cabinet Grotesk',p:800,ls:-.04,c:tinta});A.forma('lacre',x+2,72,24,24,b);sai(f[0],x+119,8,72,108,a)}x+=200}
   else{const f=fs[i++];sai(f,x+10,10,80,106,i%2?a:b);pil(f,x+14,98,i%2?b:a,5,7);x+=100}}
  if(i<k){const f=fs[i];o.txt('fim','Até o próximo',x+7,9,87,23,{...CG,c:tinta,auto:{linhas:2}});const q=caixa(o.els[o.els.length-1]),y=preso(q.y+q.h-3,24,52);sai(f,x+12,y,76,119-y,b);x+=100}
  n=Math.max(1,x/100);o.els.splice(fio,0,{id:uid(),t:'forma',k:'caixa',x:-2,y:91,w:n*100+4,h:.55,c:tinta,rot:0});return n}},

 // foto inteira dentro de uma moldura de texto repetido
 moldura:{nome:'Moldura',cores:['#16202b','#2a1710','#1f2a17'],tons:[['#2f6bff','#ffffff','#e9ff5c'],['#ff5a24','#fff1dc','#ffd84a'],['#e9ff5c','#1a211b','#ffffff']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),k=fs.length;let x=0,dup=0;const it=fs.map((f,i)=>{const d=i>0&&arDe(f)>1.3&&dup<2&&i%2===1;if(d)dup++;return{f,w:d?200:100}});
  it.forEach((p,i)=>{p.x=x;o.foto(p.f,x,0,p.w,125,i===0?{veu:'baixo'}:{});x+=p.w});
  it.forEach((p,i)=>{if(i===0)A.quadro('moldura',8,10,84,105,a);else if(p.w>100)A.quadro('moldura',p.x+16,26,168,73,i%2?a:b,{s:3.8});else{const g=i%3;g===2||i===k-1?A.quadro('moldura',p.x+8,10,84,105,a):A.quadro('moldura',p.x+17,g?24:18,66,g?66:88,g?b:a)}});
  o.txt('titulo','',18.5,103,64,20,{f:'Switzer',p:700,ls:-.05,lh:.98,c:'#ffffff',d:{k:'sombra',c:'#1a211b'},auto:linhasNome(pj,3),anc:'b'});
  if(k>1){const u=it[k-1],gr=u.w===100;o.txt('fim','Até o próximo',gr?x-81.5:x-92,gr?103:96,gr?64:74,20,{f:'Switzer',p:700,ls:-.05,lh:.98,c:'#ffffff',auto:{linhas:2},anc:'b',d:{k:'sombra',c:'#1a211b'}})}
  return x/100}},

 // cartões que giram: o do meio nítido, os outros tombados e fora de foco
 pilha:{nome:'Pilha',cores:['#262726','#e4e3de','#1b2740'],tons:[['#ffffff','#9b9c98','#ff5a24'],['#1a211b','#77786f','#ff5a24'],['#ffffff','#8fa3cc','#ffd84a']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),k=fs.length,col=[];let i=0,tr=true;while(i<k){const s=k-i,n=tr&&s>=3?3:1;col.push(fs.slice(i,i+n));i+=n;tr=!tr}
  const n=Math.max(1,col.length);for(let c=0;c<n;c++)[62,63.8].forEach((y,q)=>A.forma('caixa',c*100+(c?0:0),y,100,.35,b));
  col.forEach((g,c)=>{const x=c*100;if(g.length===3){const[m,...p]=[...g].sort((u,v)=>c?arDe(v)-arDe(u):(u===fs[0]?-1:v===fs[0]?1:0));o.foto(p[0],x+13,4,74,24,{r:3.6,per:1,ef:{desf:.8}});o.foto(p[1],x+13,97,74,24,{r:3.6,per:-1,ef:{desf:.8}});o.foto(m,x+9,30.5,82,64,{r:4.6,ef:{sombra:1}})}
    else o.foto(g[0],x+9,c%2?14:9,82,c%2?97:107,{r:4.6,ef:{sombra:1}})});
  const so=col[0].length===1;o.txt('titulo','',14,so?112:91,72,36,{...TK,c:'#ffffff',d:{k:'sombra',c:'#1a211b'},auto:linhasNome(pj,2),anc:'b'});
  col.forEach((g,c)=>{if(!c||c===n-1)return;const e=A.etiq(g.length===3?[...g].sort((u,v)=>arDe(v)-arDe(u))[0]:g[0],c*100+14,g.length===3?82:93,13,{k:'sombra',c:'#1a211b'},{f:'Tanker',p:400,ls:0,c:'#ffffff'});e.x=c*100+14});
  if(n>1){const c=n-1,tr3=col[c].length===3;o.txt('fim','Até o próximo',c*100+14,tr3?91:c%2?107:112,72,30,{...TK,c:'#ffffff',d:{k:'sombra',c:'#1a211b'},auto:{linhas:2},anc:'b'})}
  return n}},

 // fotos com borda de cor, uma por cima da outra, com etiquetas e papel
 colagem:{nome:'Colagem',papel:1,cores:['#ef4a12','#2f5d3a','#fbeedb'],tons:[['#fff1dc','#1f4a32','#ffb02e'],['#fff1dc','#ef4a12','#ffb02e'],['#ef4a12','#1f4a32','#ffb02e']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),claro=lumi(pj.fundo)>.5,k=fs.length,fundos=o.els.length;
  const it=fs.map((f,i)=>{const d=arDe(f)>1.1,p=arDe(f)<.85;return i===0?{f,w:d?84:62,h:d?60:68}:{f,w:d?76:p?46:58,h:d?52:p?64:58}});
  let x=k===1?(100-it[0].w)/2:it[0].w>70?21:19;it.forEach((p,i)=>{p.x=x;p.y=i===0?118-p.h:i%2?8+r()*5:116-p.h-r()*5;if(i===1)p.x=x=Math.max(x,104);x=p.x+p.w*(i===0?.9:p.h+(it[i+1]?it[i+1].h:0)>112?.86:.66)});
  const fimX=Math.max(...it.map(p=>p.x+p.w)),n=k===1?1:Math.ceil((fimX+66)/100),folga=(n*100-(k>1?72:9)-fimX)/Math.max(1,k-1);it.forEach((p,i)=>{p.x+=Math.min(22,Math.max(0,folga))*i});
  for(let c=1;c<n;c++){const X=c===1?96:c*100-34+r()*20;if(c%2)A.forma('caixa',X,-2,64,129,b);else A.forma('petala',X-14,c%4?52:-20,92,92,z,{rot:r()*40})}
  it.forEach((p,i)=>o.foto(p.f,p.x,p.y,p.w,p.h,{rot:(i%2?1:-1)*(1.4+r()*2.6),ef:{linha:[a,z,i%2?a:b][i%3]===pj.fundo?a:[a,z,a][i%3],l:2.1,...(i%4===2?{pb:1}:{}),sombra:1}}));
  A.forma('estrela',72,it[0].y-12,22,22,z,{rot:8});
  it.forEach((p,i)=>{if((i&&i%3===0)||(i===k-1&&k>1))return;A.etiq(p.f,p.x+(i%2?p.w*.42:-5),p.y+(i%2?p.h-7:p.h*.72),5.6,{k:'tarja',c:[b,z,a][i%3]},{rot:i%2?-5:4,n})});
  o.txt('titulo','',7.5,9.5,87,23,{...CG,c:claro?b:a,auto:linhasNome(pj,2)});
  if(k>1)o.txt('fim','Até o próximo',n*100-72,56,66,19,{...CG,c:a===pj.fundo?z:a,d:{k:'contorno',c:claro?'#fff1dc':b},auto:{linhas:3}});return n}},

 // selo de carta, polaroides por cima, linhas finas e pétalas, em papel
 selo:{nome:'Selo',papel:1,cores:['#14251a','#ecebe4','#3c1f18'],tons:[['#ecebe4','#6b7350','#c9d2b4'],['#4c5a3a','#1f2a1c','#c98a5a'],['#f3e4d2','#a8583a','#e9b79a']],montar(fs,pj,o,r,[a,b,z]){
  const A=ajudantes(pj,o,fs,r),k=fs.length,tinta=LETRA(pj.fundo)==='#ffffff'?a:b;let i=1,x=k===1?100:120;const w0=k===1?100:120;
  const f0=o.foto(fs[0],0,0,w0,125),l=ladoCalmo(f0,fs[0],'baixo'),alto=l==='alto';f0.veu=l;o.txt('titulo','',7.5,alto?9:118,85,25,{...CL,c:'#ffffff',auto:linhasNome(pj,3),...(alto?{}:{anc:'b'})});if(k===1)return 1;
  x=100;let v=0;
  while(i<k){const s=k-i;
   if(s>=3){const f=[fs[i++],fs[i++],fs[i++]].sort((p,q)=>arDe(p)-arDe(q)),X=x+(x===100?30:10);
     if(v%2===0)A.forma('petala',X+66,-34,118,118,z,{rot:12});else A.forma('circulo',X+92,28,74,74,tinta,{l:.45});
     o.foto(f[1],X,12,82,101,{forma:'selo',ef:{sombra:1}});o.foto(f[0],X+68,13,40,40,{m:'polaroid',rot:6});o.foto(f[2],X+76,63,46,38,{m:'polaroid',rot:-4});
     const e=A.etiq(f[1],X+8,96,7,{k:'tarja',c:b},{rot:0});if(X+126<x+200-50)o.txt('palavra'+(v?v:''),v?A.palavra(v):(palavraDoDia(fs)||'Juntos'),X+126,48,x+194-X-126,15,{...CL,c:tinta,auto:{linhas:3}});x+=200;v++}
   else{const f=fs[i++],X=x+(x===100?28:8),w=x+92-X;A.forma('caixa',X-3,20,w+6,85,b);o.foto(f,X+4,9,w-8,107,{forma:s===2?'arco':'selo',r:1.5,ef:{sombra:1}});A.etiq(f,X+8,98,6.6,{k:'tarja',c:a});x+=100;v++}}
  A.forma('selo',x+10,14,80,97,b);A.forma('circulo',x+24,36,52,52,LETRA(b)==='#ffffff'?a:b,{l:.4});o.txt('fim','Até o próximo',x+20,45,62,19,{...CL,c:LETRA(b)==='#ffffff'?'#ffffff':'#1a211b',auto:{linhas:3}});x+=100;
  return x/100}}
});
