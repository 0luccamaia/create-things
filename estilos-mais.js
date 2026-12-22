// Mais estilos: cartões, pasta, fita, contorno, macio, placas, adesivos e dobra. E as peças prontas tiradas de todos eles.
'use strict';
const TKA={f:'Tanker',p:400,ls:-.012,lh:.9,alta:1},SWL={f:'Switzer',p:300,ls:-.07,lh:.96,alta:1},SWB={f:'Switzer',p:700,ls:-.05,lh:1};
const sombrear=(c,k)=>'#'+rgb(c).map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('');
// tamanho da letra para tantas linhas caberem numa altura
const letraPara=(H,l,max,lh=.92)=>Math.min(max,H/(l*lh));
function mais(pj,o,fs,r){
  const A=ajudantes(pj,o,fs,r);let n=0,v=Math.floor(r()*FALAS.length);
  A.linha=(padrao,x,y,w,s,op={})=>{const chave='linha'+(++n),e={id:uid(),t:'txt',chave,txt:pj.textos[chave]??padrao,x,y,w,s,rot:0,f:'Switzer',p:600,ls:-.035,lh:1.12,c:'#1a211b',...op};o.els.push(e);return e};
  A.fala=()=>FALAS[v++%FALAS.length];
  A.quando=f=>momento(f)||A.fala();
  A.fita=(chave,g,s,c,op={})=>{const m=s*1.4,xs=g.map(p=>p[0]),ys=g.map(p=>p[1]),x=Math.min(...xs)-m,y=Math.min(...ys)-m,w=Math.max(...xs)+m-x,h=Math.max(...ys)+m-y;o.els.push({id:uid(),t:'fita',chave,txt:pj.textos[chave]??(pj.nome||'Nosso encontro'),x,y,w,h,s,c,f:'Switzer',p:700,ls:-.03,rot:0,g:g.map(p=>[(p[0]-x)/w,(p[1]-y)/h]),...op})};
  return A;
}
// gira várias peças em volta de um ponto, como uma folha só
const girar=(l,g,cx,cy)=>{const a=g*Math.PI/180;l.forEach(e=>{const b=caixa(e),X=b.x+b.w/2-cx,Y=b.y+b.h/2-cy,dx=X*Math.cos(a)-Y*Math.sin(a)-X,dy=X*Math.sin(a)+Y*Math.cos(a)-Y;e.x+=dx;e.y+=dy;e.rot=(e.rot||0)+g})};

Object.assign(ESTILOS,{
 // cartões arredondados em duas colunas desencontradas, com frases no meio das fotos
 cartoes:{nome:'Cartões',papel:1,cores:['#c4262b','#2b4fd1','#1f5a43'],tons:[['#eceadd','#921d22','#ffc7a6'],['#f1efe2','#1d389c','#ffd45c'],['#f0ecdc','#143f2f','#ffb38a']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,R=6.5,W=44.6,X=c=>c*50+2.7,D=94.6,tinta=lumi(pj.fundo)<.3?sombrear(pj.fundo,.5):'#1a211b';let col=2,v=0;
  const carta=(x,y,w,h,c)=>A.forma('caixa',x,y,w,h,c,{r:R}),coracao=(x,y,w=6)=>A.forma('coracao',x,y,w,w*.92,pj.fundo);
  const L=linhasNome(pj,2).linhas;o.foto(fs[0],2.7,-6,D,77,{r:R});carta(2.7,76.5,D,60,a);o.txt('titulo','',9.5,83,75,letraPara(33,L,18.5,.9),{...CG,c:tinta,auto:{linhas:L},fi:{x:10,y:115.6,s:4.4,c:tinta}});coracao(86,82);
  const recado=(x,y,f,c)=>{const t=A.quando(f).replace(', ',',\n');A.linha(t,x+5,y+5.5,W-9,7.2,{f:'Switzer',p:v++%2?700:500,ls:-.045,lh:1.02,c:c===a?tinta:LETRA(c),auto:{linhas:3},de:(o.els.find(e=>e.foto===f.id)||{}).id})};
  for(let i=1;i<k;i++){const f=fs[i],p=col%2;
    if(arDe(f)>1.2){const c=i%2?a:z,q=i%2;const y=q?37:26.5,cima=[-40,y+34.5],baixo=[y+66.5,60],B=[q?cima:baixo,q?baixo:cima];carta(X(col),B[0][0],W,B[0][1],b);carta(X(col+1),B[0][0],W,B[0][1],c);carta(X(col),B[1][0],W,B[1][1],b);carta(X(col+1),B[1][0],W,B[1][1],b);o.foto(f,X(col),y,D,61,{r:R});recado(X(col+1),q?6:y+66.5,f,c);col+=2}
    else if(p){const c=i%2?a:z;o.foto(f,X(col),4,W,79,{r:R});carta(X(col),88.5,W,60,c);recado(X(col),88.5,f,c);col++}
    else{carta(X(col),-40,W,60,b);o.foto(f,X(col),25.5,W,74,{r:R});carta(X(col),105,W,60,b);col++}}
  if(col%2){carta(X(col),4,W,48,z);A.linha(A.fala(),X(col)+5,10,W-10,11,{...CG,lh:.94,c:LETRA(z),auto:{linhas:3}});carta(X(col),57.5,W,80,b);col++}
  if(k>1){const x=X(col);carta(x,-34,W,52,b);carta(x+50,-34,W,64,b);carta(x,23.5+12,D,60,a);o.txt('fim','Até o próximo',x+7,42,80,20,{...CG,c:tinta,auto:{linhas:2}});coracao(x+7.4,84);A.forma('balao',x+17,84,6,6,pj.fundo,{r:1.6});A.forma('flecha',x+27,84,6.4,5.4,pj.fundo,{r:.4});carta(x,101,W,60,b);carta(x+50,101,W,60,b);col+=2}
  return col/2}},

 // a foto sai de dentro de uma pasta com aba; as pastas se cobrem de um quadro para o outro
 pasta:{nome:'Pasta',cores:['#c5e6ff','#222322','#f0e9da'],tons:[['#4767f7','#d2ff35','#ffb3e3'],['#4a73fa','#d2ff35','#ffb8ea'],['#ff5a24','#2f5d3a','#ffc83d']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,C=[a,b,z],AX=[.05,.36,.6],T={...SWB,lh:.98};
  fs.forEach((f,i)=>{const c=C[i%3],x=i*100,capa_=!i,fim=i===k-1&&k>1,y=capa_?66:80;A.forma('caixa',x+2,30,96,100,sombrear(c,.78),{r:6,co:{c:[`@${i%3+1}s`,sombrear(c,.78)]}});
    const e=o.foto(f,x+9,7,82,capa_?80:92,{r:2.5,rot:capa_?-2:[2.2,-1.6,1.4][i%3],ef:{sombra:1}});if(!capa_)e.y+=1;
    A.forma('pasta',x-3,y,106,62,c,{r:4.5,ax:AX[i%3],aw:.36,ah:10.5,so:1});const tx=x-3+AX[i%3]*106;A.linha(A.quando(f),tx+4.5,y+3,33,4.7,{c:LETRA(c),de:e.id,auto:{linhas:1},lh:1.2});
    if(capa_){const L=linhasNome(pj,2).linhas;o.txt('titulo','',8,y+15,84,letraPara(35,L,19,.98),{...T,c:LETRA(c),auto:{linhas:L},fi:{x:8.5,y:118.4,s:4.2,c:LETRA(c)}})}
    else if(fim)o.txt('fim','Até o próximo',x+8,y+14.5,84,14,{...T,c:LETRA(c),auto:{linhas:2}});
    else A.linha(A.fala(),x+8,y+16,84,18,{...T,c:LETRA(c),auto:{linhas:1}})});
  return k}},

 // letras finas e enormes, e uma fita com o nome do evento que dobra e atravessa a tira
 fita:{nome:'Fita',cores:['#d4d6d7','#ff4b00','#1d3bd8'],tons:[['#ff4b00','#1a211b','#ffffff'],['#1a211b','#ffe3d3','#ffffff'],['#ff5a24','#ffd84a','#ffffff']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,tinta=LETRA(pj.fundo),L=linhasNome(pj,2).linhas;o.txt('titulo','',7,10.5,88,letraPara(46,L,25,.96),{...SWL,c:tinta,auto:{linhas:L},fi:{x:7.5,y:4.4,s:3.9,c:tinta}});
  if(k===1){o.foto(fs[0],0,60,200,65);A.fita('fita',[[-6,66],[70,58],[78,96],[206,84]],4.6,a);o.txt('fim','Até o próximo',107,8,86,24,{...SWL,c:tinta,auto:{linhas:2}});return 2}
  const it=fs.map((f,i)=>{const d=arDe(f)>1.12;return i?{f,d,w:d?preso(68*arDe(f),82,112):64,h:d?68:109,y:d?(i%2?8:49):8}:{f,w:preso(65*arDe(f),96,128),h:65,y:60}});
  let x=0;it.forEach((p,i)=>{p.x=x;x+=p.w+(i?9:11)});const n=Math.max(2,Math.ceil((x+88)/100)),sobra=(n-1)*100-x,g=it.length>1?sobra/(it.length):0;
  it.forEach((p,i)=>{if(i)p.x+=g*i;p.e=o.foto(p.f,p.x,p.y,p.w,p.h);if(i&&p.d){let c=p.x,w=Math.min(60,p.w);const q=Math.ceil((c+1)/100)*100;if(c+w>q-4){if(p.x+p.w-q-5>=44){c=q+5;w=Math.min(60,p.x+p.w-c)}else if(q-5-c>=36)w=q-5-c;else{c=q+5;w=48}}const y=p.y>20?8:89;A.linha(A.quando(p.f),c,y,w,5.4,{p:500,c:tinta,de:p.e.id,auto:{linhas:1}});A.linha(A.fala(),c,y+6.5,w,16,{...SWL,c:tinta,auto:{linhas:1}})}});
  // caminho da fita: anda para a direita e dobra para cima ou para baixo entre as fotos
  const P=[[-8,64]];let X=-8,Y=64;const u=(n-1)*100;while(X<u-150){const nx=X+92+r()*34,ny=Y+(r()-.5)*5;P.push([nx,ny]);X=nx+3;Y=ny>54?36+r()*3:67+r()*5;P.push([X,Y])}
  if(Y<54){P.push([u-14,Y]);P.push([u-11,72])}P.push([n*100+8,76]);A.fita('fita',P,4.6,a);
  o.txt('fim','Até o próximo',u+8,8,86,26,{...SWL,c:tinta,auto:{linhas:2}});A.forma('caixa',u+8,96,84,21,b,{r:0});A.linha(pj.perfil||apelido(pj.nome),u+13,102.500,74,8,{f:'Switzer',p:600,c:LETRA(b),auto:{linhas:1}});
  return n}},

 // foto inteira com uma borda grossa que cresce para dentro e vira etiqueta
 contorno:{nome:'Contorno',cores:['#ffe800','#ff5a24','#cfe3ff'],tons:[['#ffe800','#1a211b','#ffffff'],['#ff5a24','#fff1dc','#1a211b'],['#cfe3ff','#1d3fbf','#ffffff']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,G=4,T=LETRA(a);let x=0,dup=0;
  fs.forEach((f,i)=>{const d=i>0&&i<k-1&&arDe(f)>1.3&&dup<2&&i%2===0,w=d?200:100;if(d)dup++;const e=o.foto(f,x+1.5,1.5,w-3,122),ab=[],fr=v=>v/w,capa_=!i,fim=i===k-1&&k>1;
    const t=A.quando(f),lt=Math.min(56,largura({f:'Switzer',p:600,ls:-.035},t)*5.2+7),q=[];
    if(capa_){const L=linhasNome(pj,2).linhas,s=letraPara(32,L,16,.98),h=L*s*.98+7;ab.push(['b',.24,1,h/125],['t',0,fr(lt+G),7.5/125]);q.push(()=>o.txt('titulo','',30,125-G-h+1,64,s,{...SWB,c:T,lh:.98,auto:{linhas:L},fi:{x:30.4,y:114.6,s:4.1,c:T,w:62,auto:{linhas:1}}}),()=>A.linha(t,6,5.4,60,5.2,{c:T,lh:1.15,de:e.id,auto:{linhas:1}}))}
    else if(fim){ab.push(['b',0,.8,32/125],['t',1-fr(lt+G),1,7.5/125]);q.push(()=>o.txt('fim','Até o próximo',x+6.5,90,70,16,{...SWB,c:T,lh:.98,auto:{linhas:2}}),()=>A.linha(t,x+w-lt-1,5.4,60,5.2,{c:T,lh:1.15,de:e.id,auto:{linhas:1}}))}
    else{const alto=ladoCalmo(e,f,'baixo')==='alto',fala=A.fala(),lf=largura({...SWB},fala)*13+8,y=alto?['t',0,fr(lf+G),14/125]:['b',1-fr(lf+G),1,14/125];ab.push(y,alto?['b',1-fr(lt+G),1,7.5/125]:['t',0,fr(lt+G),7.5/125]);
      q.push(()=>A.linha(fala,alto?x+6.5:x+w-lf,alto?3.6:107.5,lf+2,13,{...SWB,c:T,auto:{linhas:1}}),()=>A.linha(t,alto?x+w-lt-.5:x+6,alto?113:5.4,60,5.2,{c:T,lh:1.15,de:e.id,auto:{linhas:1}}))}
    A.forma('janela',x,0,w,125,a,{g:G,r:4.6,ab,co:{c:['@1',a]}});q.forEach(g=>g());x+=w});
  return x/100}},

 // blocos de cantos moles que se encostam, com letra alta e pesada
 macio:{nome:'Macio',cores:['#2c6a43','#7a1f38','#ff8a2b'],tons:[['#b9de1e','#ffb3dc','#f3efe0'],['#ffb3dc','#d6ec3f','#ff8a3d'],['#7b1230','#ffe3c0','#2c6a43']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,C=[a,b,z],R=13,TK_={f:'Tanker',p:400,ls:-.005,lh:.92};let x=100;
  const L=linhasNome(pj,2).linhas;o.foto(fs[0],5,5,90,74,{forma:'macioB',r:R});A.forma('macio',5,67.5,90,52.5,a,{r:R});o.txt('titulo','',12,82,76,letraPara(32,L,24,.92),{...TK_,c:LETRA(a),auto:{linhas:L},fi:{x:12.5,y:113.2,s:4.2,c:LETRA(a),w:72}});
  for(let i=1;i<k;i++){const f=fs[i],c=C[i%3],d=C[(i+1)%3],fim=i===k-1,t=A.quando(f),g=i%3,W=90;
    if(fim){A.forma('macioB',x+5,5,W,56,c,{r:R});o.txt('fim','Até o próximo',x+12,11.5,76,20,{...TK_,c:LETRA(c),auto:{linhas:2}});o.foto(f,x+5,51.5,W,68.5,{forma:'macio',r:R})}
    else if(arDe(f)>1.1&&i%2){A.forma('macioB',x+5,5,W,46,c,{r:R});const e=o.foto(f,x+5,42,W,78,{forma:'macio',r:R});A.linha(A.fala(),x+12,12,76,20,{...TK_,c:LETRA(c),auto:{linhas:1}});A.linha(t,x+12.5,33,40,5,{c:LETRA(c),de:e.id,auto:{linhas:1}})}
    else if(arDe(f)>1.1){A.forma('macio',x+5,72,W,48,c,{r:R});const e=o.foto(f,x+5,5,W,77.5,{forma:'macioB',r:R});A.linha(A.fala(),x+12,85.5,76,20,{...TK_,c:LETRA(c),auto:{linhas:1}});A.linha(t,x+12.5,106,70,5,{c:LETRA(c),de:e.id,auto:{linhas:1}})}
    else if(g===1){const e=o.foto(f,x+5,5,59,115,{forma:'macio',r:R});A.forma('caixa',x+65,5,30,57,c,{r:R});A.forma('caixa',x+65,63,30,57,d,{r:R});A.linha(t.replace(', ',',\n'),x+70,90,24,5.4,{c:LETRA(d),lh:1.1,de:e.id,auto:{linhas:3}});A.forma('flor',x+69,22.5,22,22,d)}
    else{const e=o.foto(f,x+36,5,59,115,{forma:'macio',r:R});A.forma('macio',x+5,5,30,72,d,{r:R});A.forma('circulo',x+5,78,30,42,c);A.linha(t.replace(', ',',\n'),x+7,91,26,5.2,{c:LETRA(c),lh:1.1,al:'c',de:e.id,auto:{linhas:3}})}
    x+=100}
  return x/100}},

 // placas de sinalização: cantos cortados, letra alta e setas
 placas:{nome:'Placas',cores:['#0e100e','#f2efe4','#17306b'],tons:[['#ffd21f','#ff9fc6','#12b886'],['#ff4b2b','#2340d9','#ffc72e'],['#ffd21f','#ff7a3d','#cfe3ff']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,C=[a,b,z],cor=c=>c===a&&a==='#ffd21f'?'#b3121a':c==='#ff9fc6'?'#0f3d2c':c==='#12b886'?'#06281d':LETRA(c),placa=(x,y,w,h,c)=>A.forma('placa',x,y,w,h,c,{r:1.2});let x=100,v=0;
  const L=linhasNome(pj,2).linhas;o.foto(fs[0],4,4,92,60,{forma:'placa',r:1.2});placa(4,67,92,54,a);o.txt('titulo','',11,74,78,letraPara(38,L,27,.9),{...TKA,c:cor(a),auto:{linhas:L},fi:{x:21,y:113.8,s:4.2,c:cor(a),w:68}});
  const seta=(X,Y,s,c,g)=>{A.forma('caixa',X,Y,s,s,c,{r:3.5});A.forma('flecha',X+s*.17,Y+s*.2,s*.66,s*.6,cor(c),{rot:g,r:.5})};
  let i=1;while(i<k){const f=fs[i],s=k-i,c=C[(v+1)%3],d=C[(v+2)%3];
    if(s>=3||(s===2&&v%2)){const g=fs[i+1],alto=v%2===0,y=alto?4:91,yf=alto?37:4;placa(x+4,y,138,30,c);seta(x+145,y,30,d,alto?90:-45);A.forma('caixa',x+178,y,18,30,z===d?a:z,{r:3.5});A.linha(A.fala(),x+10,y+5.6,82,20,{...TKA,c:cor(c),auto:{linhas:1}});A.forma('flecha',x+107,y+7,26,16,cor(c),{r:.5});
      const e1=o.foto(f,x+4,yf,arDe(f)>=arDe(g)?106:78,84,{r:3.5}),w=e1.w,e2=o.foto(g,x+7+w,yf,189-w,84,{r:3.5});[[e1,f],[e2,g]].forEach(([e,h])=>A.etiq(h,e.x+5,yf+72,5.4,{k:'tarja',c:c},{c:cor(c)}));i+=2;x+=200}
    else{placa(x+4,4,59,38,c);seta(x+66,4,30,d,45);A.forma('caixa',x+66,37,30,5,z===d?a:z,{r:1.5});const u=i===k-1;if(u)o.txt('fim','Até o próximo',x+10,9.5,48,15.5,{...TKA,c:cor(c),auto:{linhas:2}});else A.linha(A.fala(),x+10,9.5,48,15.5,{...TKA,c:cor(c),auto:{linhas:2}});const e=o.foto(f,x+4,45,92,76,{forma:'placa',r:1.2});A.etiq(f,x+30,111,5.4,{k:'tarja',c},{c:cor(c)});i++;x+=100}v++}
  return x/100}},

 // título gigante coberto de adesivos; as fotos também viram adesivos
 adesivos:{nome:'Adesivos',cores:['#0f0f0f','#f4f0e6','#3a1fb8'],tons:[['#ff6a4d','#2fc27a','#ffd23c'],['#ff5a24','#2f6bff','#ffb8e0'],['#ffd23c','#ff7fb5','#8fe3c0']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,C=[a,b,z],tinta=LETRA(pj.fundo),FM=['circulo','hexagono','flor','bolha','lacre','losango'],T={f:'Cabinet Grotesk',p:800,ls:-.055,lh:.84};
  const cola=(f,x,y,s,g,m)=>o.foto(f,x,y,s,s,{forma:m,rot:g,r:m==='hexagono'||m==='losango'?s*.12:0,ef:{linha:'#ffffff',l:1.7,sombra:1}});
  let na=0;const adesivo=(m,x,y,s,c,t,g,f)=>{const gr='ad'+(++na);A.forma(m,x,y,s,s,c,{rot:g,so:1,gr,...(m==='hexagono'?{r:s*.12}:{})});const e=A.linha(t.replace(', ',',\n').replace(/^(\S+) (?=\S+$)/,'$1\n'),x+s*.13,0,s*.74,s*.2,{f:'Switzer',p:700,ls:-.045,lh:.98,al:'c',c:LETRA(c),auto:{linhas:3},rot:g,gr});if(f)e.de=(o.els.find(q=>q.foto===f.id)||{}).id;e.y=y+s/2-caixa(e).h/2};
  const L=linhasNome(pj,2).linhas;o.txt('titulo','',6,10,90,letraPara(47,L,31,.84),{...T,c:tinta,auto:{linhas:L},fi:{x:7,y:4,s:3.9,c:tinta}});cola(fs[0],24,50,72,-5,'lacre');adesivo('bolha',3,88,33,a,A.quando(fs[0]),-10,fs[0]);A.forma('estrela',79,44,17,17,z,{rot:12,so:1});
  let x=100;const y1=[];for(let i=1;i<k;i++){const S_=i%2?80:72,y=i%2?39:7,cx=x+(i%2?8:18);if(i<k-1&&i%2)y1.push(()=>A.linha(A.fala(),x_(i)+7,i+1===k-1?8:3,i+1===k-1?86:186,46,{...T,c:tinta,auto:{linhas:1}}));x+=100}
  const x_=i=>i*100;y1.forEach(f=>f());
  for(let i=1;i<k;i++){const X=i*100,u=i===k-1,S_=i%2?80:78,y=u?52:i%2?38:42;if(u)o.txt('fim','Até o próximo',X+6,7,88,27,{...T,c:tinta,auto:{linhas:2}});cola(fs[i],X+(i%2?6:15),y,u?70:S_,i%2?5:-6,FM[(i+(pj.semente||0))%6]);const c=C[i%3];adesivo(i%2?'lacre':'hexagono',i%2?X+64:X+2,i%2?88:86,33,c,A.quando(fs[i]),i%2?9:-8,fs[i]);if(!u&&i%2===0)A.forma(i%4?'flor':'estrela',X+88,34,22,22,C[(i+1)%3],{rot:14,so:1})}
  return k}},

 // folhas dobradas ao meio: de um lado a foto, do outro a cor e a frase
 dobra:{nome:'Dobra',cores:['#e6e6e2','#1d2a24','#fff0d9'],tons:[['#ff3b2f','#ffb5d6','#2b3fd0'],['#ffcf3a','#ff7a59','#9fd8c4'],['#1f5c4a','#ff5a24','#ffb3d1']],montar(fs,pj,o,r,[a,b,z]){
  const A=mais(pj,o,fs,r),k=fs.length,C=[a,b,z],tinta=LETRA(pj.fundo),L=linhasNome(pj,2).linhas;let x=0;
  const folha=(f,X,Y,wf,wc,h,c,g,lado,txt)=>{const i0=o.els.length,xf=lado?X+wc:X,xc=lado?X:X+wf,fE=lado?'folhaD':'folhaE',fD=lado?'folhaE':'folhaD';A.forma(fD,xc,Y,wc,h,c,{r:1.2,so:1});const e=o.foto(f,xf,Y,wf,h,{forma:fE,r:1.2,ef:{sombra:1}});
    A.linha(txt||A.fala(),xc+4.5,Y+h*.2,wc-8,wc*.27,{...CG,lh:.92,c:LETRA(c),auto:{linhas:3}});A.linha(A.quando(f).replace(', ',',\n'),xc+4.8,Y+h*.72,wc-8,4.6,{c:LETRA(c),lh:1.12,de:e.id,auto:{linhas:2}});girar(o.els.slice(i0),g,X+(wf+wc)/2,Y+h/2);return e};
  o.txt('titulo','',7,10.5,88,letraPara(39,L,24,.9),{...CG,c:tinta,auto:{linhas:L},fi:{x:7.4,y:4.2,s:3.9,c:tinta}});folha(fs[0],9,52,56,29,66,a,-4,0);x=100;
  for(let i=1;i<k;i++){const f=fs[i],u=i===k-1,d=arDe(f)>1.15,c=C[i%3];if(u){o.txt('fim','Até o próximo',x+7,8,88,23,{...CG,c:tinta,auto:{linhas:2}});folha(f,x+9,52,54,31,66,c,4,1)}else folha(f,x+5,d?20:11,d?62:56,d?30:34,d?86:103,c,i%2?4.5:-4,i%2);x+=100}
  if(k>2)for(let i=1;i<k-1;i++){const c=C[(i+2)%3];if(i%2)A.forma('flecha',i*100+74,i%4===1?4:100,30,20,c,{rot:-24,r:.6})}
  return x/100}}
});
ORDEM_ESTILOS.unshift('placas','pasta','adesivos','contorno','cartoes','macio','fita','dobra');
RODIZIO.splice(0,RODIZIO.length,'placas','serra','pasta','contorno','tarja','adesivos','colagem','cartoes','selo','macio','post','fita','recorte','dobra','moldura','fogueira','pilha','cartaz','polaroid');

// ---------- peças prontas, de todos os estilos ----------
// faz(a,b,z): elementos em volta de 0,0 com as cores da tira
const F_=(k,x,y,w,h,c,o={})=>({t:'forma',k,x,y,w,h,c,rot:0,...o}),T_=(txt,x,y,w,s,o={})=>({t:'txt',txt,x,y,w,s,rot:0,f:'Switzer',p:700,ls:-.045,lh:1,c:'#1a211b',...o});
const PECAS_E=[
  {k:'placa',nome:'Placa com seta',faz:(a)=>[F_('placa',0,0,70,30,a,{r:1.2}),T_('Por aqui',6,7,38,17,{...TKA,c:LETRA(a),auto:{linhas:1}}),F_('flecha',46,8,18,13,LETRA(a),{r:.4})]},
  {k:'pasta',nome:'Pasta com nome',faz:(a,b)=>[F_('pasta',0,0,62,46,b,{r:3.5,aw:.42,ah:9,so:1}),T_('Dia 1',4,2.6,22,4.8,{p:600,c:LETRA(b),lh:1.15}),T_('Foi assim',5,14,52,13,{...SWB,c:LETRA(b),auto:{linhas:2}})]},
  {k:'lacre',nome:'Adesivo redondo',faz:(a,b,z)=>[F_('lacre',0,0,36,36,z,{rot:-8,so:1}),T_('Eu\nestive aqui',4.500,10.6,27,7.4,{al:'c',c:LETRA(z),rot:-8,auto:{linhas:2}})]},
  {k:'bolha',nome:'Adesivo mole',faz:(a)=>[F_('bolha',0,0,38,38,a,{so:1}),T_('Que dia!',6,14.500,26,8.4,{al:'c',c:LETRA(a),rot:-6,auto:{linhas:1}})]},
  {k:'fita',nome:'Fita dobrada',faz:(a)=>[{t:'fita',txt:'',x:0,y:0,w:104,h:52,s:4,c:a,f:'Switzer',p:700,ls:-.03,rot:0,g:[[0,.22],[.62,.16],[.66,.84],[1,.78]]}]},
  {k:'roda',nome:'Texto em volta',faz:(a,b)=>[{t:'quadro',k:'circulo',txt:'',x:0,y:0,w:46,h:46,s:3.6,c:b,f:'Switzer',p:700,ls:.02,rot:0}]},
  {k:'contorno',nome:'Contorno com etiqueta',faz:(a)=>[F_('janela',0,0,92,117,a,{g:4,r:4.6,re:3,ab:[['b',.34,1,.13]]}),T_('Aqui mesmo',36,98.500,52,11.5,{...SWB,c:LETRA(a),auto:{linhas:1}})]},
  {k:'cartao',nome:'Cartão com frase',faz:(a,b,z)=>[F_('caixa',0,0,46,54,'#f3efe2',{r:6.5}),T_('assim começou\no nosso',5.500,7,37,6,{p:400,lh:1.1,auto:{linhas:2}}),T_('fim de\nsemana.',5.500,20.2,37,6,{lh:1.1,auto:{linhas:2}}),F_('coracao',5.500,42.500,6,5.5,a),F_('balao',14.500,42.500,6,6,'#1a211b',{r:1.6})]},
  {k:'aspas',nome:'Frase com aspas',faz:(a)=>[F_('aspas',0,0,18,15,a),T_('Escreva a melhor frase do dia',0,19,66,10.500,{...SWB,c:null,lh:1.02,auto:{linhas:3}})]},
  {k:'balao',nome:'Balão de fala',faz:(a,b)=>[F_('balao',0,0,48,32,b,{r:6}),T_('De novo!',4,8,40,10,{al:'c',c:LETRA(b),auto:{linhas:1}})]},
  {k:'dobra',nome:'Folha dobrada',faz:(a,b)=>[F_('folhaE',0,0,30,56,a,{r:1,so:1}),F_('folhaD',30,0,30,56,b,{r:1,so:1}),T_('Foi',4,18,24,13,{...CG,c:LETRA(a),auto:{linhas:1}}),T_('assim',33.500,18,24,11,{...CG,c:LETRA(b),auto:{linhas:1}})]},
  {k:'seta',nome:'Etiqueta com seta',faz:(a,b)=>[T_('Olha isso',0,0,40,9,{linha:true,lh:1.2,c:LETRA(b),d:{k:'seta',c:b}})]},
  {k:'pilula',nome:'Pílula',faz:(a,b,z)=>[T_('Sábado',0,0,28,8,{linha:true,lh:1.2,p:600,c:LETRA(z),d:{k:'pilula',c:z}})]},
  {k:'numero',nome:'Número com aba',faz:(a,b,z)=>[F_('caixa',0,0,20,14,a,{r:7}),F_('caixa',22,0,20,14,b,{r:7}),F_('caixa',44,0,20,14,z,{r:7}),...['01','02','03'].map((n,i)=>T_(n,i*22,3.6,20,7,{al:'c',c:LETRA([a,b,z][i])}))]}
];
const coresPeca=()=>{const l=(S.pj.tons||[]).filter(c=>contraste(lumi(c),lumi(S.pj.fundo))>1.35),x=['#e9ff5c','#ff5a24','#cdb4ff'];while(l.length<3)l.push(x[l.length]);return l};
const fazPeca=p=>p.faz(...coresPeca()).map(e=>({...e,id:uid(),c:e.c??corTexto()}));
function vestirProntas(){$$('#corpo [data-pe]').forEach(b=>{const l=fazPeca(PECAS_E.find(p=>p.k===b.dataset.pe)),c=b.querySelector('canvas'),bs=l.map(e=>e.d?{...caixa(e),x:-5,w:largura(e,e.txt)*e.s+12}:caixa(e)),x=Math.min(...bs.map(q=>q.x))-2,y=Math.min(...bs.map(q=>q.y))-2,w=Math.max(...bs.map(q=>q.x+q.w))+2-x,h=Math.max(...bs.map(q=>q.y+q.h))+2-y;c.width=264;c.height=208;const U=Math.min(264/w,208/h),g=c.getContext('2d');g.translate(132-w*U/2,104-h*U/2);g.scale(U,U);g.translate(-x,-y);l.forEach(e=>desenharEl(g,e,S.pj,{...amb(),U}))})}
function porPeca(k){
  const l=fazPeca(PECAS_E.find(p=>p.k===k)),bs=l.map(caixa),x0=Math.min(...bs.map(b=>b.x)),x1=Math.max(...bs.map(b=>b.x+b.w)),y0=Math.min(...bs.map(b=>b.y)),y1=Math.max(...bs.map(b=>b.y+b.h)),gr=l.length>1?uid():null,q=Math.floor(meioVisivel()/100)*100+50;
  l.forEach(e=>{if(e.linha)e.w=largura(e,letrasDe(e))*e.s+.5;Object.assign(e,{id:uid(),meu:true,x:e.x+q-(x0+x1)/2,y:e.y+62.5-(y0+y1)/2,...(gr?{gr}:{})})});
  mudar(()=>{S.pj.els.push(...l)});escolherVarios(l.map(e=>e.id));
}
$('#corpo').addEventListener('click',e=>{const p=e.target.closest('[data-pe]');if(p)porPeca(p.dataset.pe)});
