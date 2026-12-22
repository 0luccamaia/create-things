// Efeitos de foto, formas, textura de papel e destaques de texto. Só desenho: a tela fica em ferramentas.js.
'use strict';
// ---------- formas (preenchidas, ou como recorte da foto) ----------
// polígono com os cantos arredondados, para fora ou para dentro
function arredondar(p,pts,r){
  const n=pts.length;if(!(r>0)){pts.forEach((q,i)=>p[i?'lineTo':'moveTo'](q[0],q[1]));p.closePath();return p}
  const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],s=m(pts[n-1],pts[0]);p.moveTo(...s);
  for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u)||1e-6,lv=Math.hypot(...v)||1e-6,g=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/lu/lv))),q=Math.min(r,Math.min(lu,lv)/2*Math.tan(g/2));p.arcTo(b[0],b[1],...m(b,c),Math.max(0,q));p.lineTo(...m(b,c))}
  p.closePath();return p;
}
// formas de cantos retos: os pontos, para arredondar depois
const PONTAS={
  placa:(w,h)=>{const c=Math.min(w,h)*.3;return[[0,0],[w-c,0],[w,c],[w,h],[c,h],[0,h-c]]},
  hexagono:(w,h)=>[[w*.25,0],[w*.75,0],[w,h/2],[w*.75,h],[w*.25,h],[0,h/2]],
  losango:(w,h)=>[[w/2,0],[w,h/2],[w/2,h],[0,h/2]],
  triangulo:(w,h)=>[[w/2,0],[w,h],[0,h]],
  macio:(w,h)=>[[0,h*.2],[w,0],[w,h],[0,h]],
  macioB:(w,h)=>[[0,0],[w,0],[w,h*.8],[0,h]],
  folhaE:(w,h)=>[[0,0],[w,h*.12],[w,h],[0,h*.88]],
  folhaD:(w,h)=>[[0,h*.12],[w,0],[w,h*.88],[0,h]],
  balao:(w,h)=>{const b=h*.8;return[[0,0],[w,0],[w,b],[w*.44,b],[w*.18,h],[w*.22,b],[0,b]]},
  flecha:(w,h)=>{const c=Math.max(w*.2,w-Math.min(w*.55,h*.62));return[[0,h*.31],[c,h*.31],[c,0],[w,h/2],[c,h],[c,h*.69],[0,h*.69]]},
  pasta:(w,h,o)=>{const t=Math.min(h*.24,o.ah||11),a=(o.ax||0)*w,z=Math.min(w,a+(o.aw||.42)*w),e=t*.55,l=[];
    if(a<1)l.push([0,0]);else l.push([0,t],[a-e<1?0:a-e,t],[a,0]);if(z>w-e-1)l.push([w,0]);else l.push([z,0],[z+e,t],[w,t]);l.push([w,h],[0,h]);return l},
  estrela:(w,h)=>Array.from({length:18},(_,i)=>{const a=i*Math.PI/9-Math.PI/2,q=i%2?.25:.5;return[w*(.5+q*Math.cos(a)),h*(.5+q*Math.sin(a))]}),
  seta:(w,h)=>{const b=Math.min(w*.4,h*.5);return[[0,0],[w-b,0],[w,h/2],[w-b,h],[0,h]]}
};
// contorno por dentro da moldura vazada; ab: abas que crescem para dentro [lado, de, até, altura], em frações
function dentroDaJanela(w,h,o){
  const g=Math.min(o.g||5,w*.45,h*.45),pt=[],lado=(cima)=>{const y0=cima?g:h-g,l=(o.ab||[]).filter(a=>a[0]===(cima?'t':'b')).sort((a,b)=>a[1]-b[1]),q=[];let ini=[g,y0],fim=[w-g,y0];
    l.forEach(([,a,z,k])=>{const x0=a*w,x1=z*w,y=cima?y0+k*h:y0-k*h;if(x0<=g+1){ini=[g,y];q.push([x1,y],[x1,y0])}else if(x1>=w-g-1){q.push([x0,y0],[x0,y]);fim=[w-g,y]}else q.push([x0,y0],[x0,y],[x1,y],[x1,y0])});return[ini,...q,fim]};
  pt.push(...lado(true),...lado(false).reverse());return pt;
}
const ARREDONDA=new Set(['caixa','arco','janela',...Object.keys(PONTAS)]); // as que têm cantos para arredondar
function caminhoForma(k,w,h,r=0,o={}){
  if(PONTAS[k])return arredondar(new Path2D(),PONTAS[k](w,h,o),r);
  const p=new Path2D(),X=v=>v*w,Y=v=>v*h,polar=(n,raio)=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI/2,q=raio(a);p[i?'lineTo':'moveTo'](X(.5+q*Math.cos(a)),Y(.5+q*Math.sin(a)))}p.closePath()};
  if(k==='circulo')p.ellipse(w/2,h/2,w/2,h/2,0,0,7);
  else if(k==='pilula')p.roundRect(0,0,w,h,Math.min(w,h)/2);
  else if(k==='arco')p.roundRect(0,0,w,h,[Math.min(w/2,h),Math.min(w/2,h),r,r]);
  else if(k==='flor')polar(180,a=>.42+.08*Math.cos(6*a+Math.PI));
  else if(k==='lacre')polar(240,a=>.472+.028*Math.cos(14*a));
  else if(k==='bolha')polar(140,a=>.425+.045*Math.cos(2*a+.9)+.03*Math.cos(3*a+.4));
  else if(k==='coracao'){p.moveTo(X(.5),h);p.bezierCurveTo(X(.2),Y(.76),0,Y(.56),0,Y(.29));p.bezierCurveTo(0,Y(.1),X(.13),0,X(.27),0);p.bezierCurveTo(X(.38),0,X(.46),Y(.07),X(.5),Y(.17));p.bezierCurveTo(X(.54),Y(.07),X(.62),0,X(.73),0);p.bezierCurveTo(X(.87),0,w,Y(.1),w,Y(.29));p.bezierCurveTo(w,Y(.56),X(.8),Y(.76),X(.5),h);p.closePath()}
  else if(k==='janela'){const e=Math.min(o.re||0,w/2,h/2);p.roundRect(0,0,w,h,e);arredondar(p,dentroDaJanela(w,h,o),r)}
  else if(k==='petala'){for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a),t=(x,y)=>[X(.5+(x*c-y*s)*.5),Y(.5+(x*s+y*c)*.5)];p.moveTo(...t(.12,0));p.bezierCurveTo(...t(.4,.1),...t(.56,.3),...t(.8,.27));p.bezierCurveTo(...t(1.06,.24),...t(1.06,-.24),...t(.8,-.27));p.bezierCurveTo(...t(.56,-.3),...t(.4,-.1),...t(.12,0));p.closePath()}}
  else if(k==='aspas'){for(const d of[0,.545]){p.moveTo(X(d),Y(.55));p.bezierCurveTo(X(d),Y(.2),X(d+.17),Y(.02),X(d+.42),0);p.lineTo(X(d+.455),Y(.17));p.bezierCurveTo(X(d+.33),Y(.23),X(d+.27),Y(.33),X(d+.265),Y(.46));p.lineTo(X(d+.455),Y(.46));p.lineTo(X(d+.455),h);p.lineTo(X(d),h);p.closePath()}}
  else if(k==='selo'){ // borda ondulada, como selo de carta
    const u=Math.min(w,h)/11,a=u*.36,lado=L=>{const n=Math.max(3,Math.round((L-2*a)/u));return n%2?n:n+1},nx=lado(w),ny=lado(h),sx=(w-2*a)/nx,sy=(h-2*a)/ny;p.moveTo(a,a);
    for(let i=0;i<nx;i++)p.quadraticCurveTo(a+sx*(i+.5),a+(i%2?2:-2)*a,a+sx*(i+1),a);for(let i=0;i<ny;i++)p.quadraticCurveTo(w-a+(i%2?-2:2)*a,a+sy*(i+.5),w-a,a+sy*(i+1));
    for(let i=0;i<nx;i++)p.quadraticCurveTo(w-a-sx*(i+.5),h-a+(i%2?-2:2)*a,w-a-sx*(i+1),h-a);for(let i=0;i<ny;i++)p.quadraticCurveTo(a+(i%2?2:-2)*a,h-a-sy*(i+.5),a,h-a-sy*(i+1));p.closePath()}
  else p.roundRect(0,0,w,h,Math.max(0,Math.min(r,w/2,h/2)));
  return p;
}

// ---------- papel e grão: sombras e brilhos transparentes, para pôr por cima de qualquer coisa ----------
let _papel,_grao;
function papel(){ // emenda sem costura: tudo dá a volta na borda
  if(_papel)return _papel;const n=768,r=sorteio(77),v=new Float32Array(n*n),D=[];
  for(let i=0;i<22;i++){const a=r()*Math.PI;D.push([Math.cos(a),Math.sin(a),r()*n,r()*n,90+r()*210,(r()<.5?-1:1)*(.3+r()*.7),12+r()*40,r()*6,3+r()*5])}
  for(const[c,s,cx,cy,L,f,q,fa,am]of D)for(let y=0;y<n;y++){let dy=y-cy;dy-=n*Math.round(dy/n);for(let x=0;x<n;x++){let dx=x-cx;dx-=n*Math.round(dx/n);const t=(dx*c+dy*s)/L;if(t>1||t<-1)continue;const d=-dx*s+dy*c+Math.sin(t*4+fa)*am+Math.sin(t*17+fa)*am*.18,ad=Math.abs(d);if(ad>q*2.6)continue;const m=(1-t*t)**1.6;v[y*n+x]+=m*f*(d/(3+ad)*Math.exp(-ad/q)*.13+(ad<1.3?.13*(1.3-ad):0))}}
  const ru=[24,6].map(p=>{const k=n/p,g=Float32Array.from({length:k*k},()=>r()-.5);return(x,y)=>{const u=x/p,w=y/p,i=u|0,j=w|0,a=u-i,b=w-j,A=a*a*(3-2*a),B=b*b*(3-2*b),q=(i,j)=>g[(j%k)*k+i%k];return(q(i,j)*(1-A)+q(i+1,j)*A)*(1-B)+(q(i,j+1)*(1-A)+q(i+1,j+1)*A)*B}});
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)v[y*n+x]+=ru[0](x,y)*.12+ru[1](x,y)*.13+(r()-.5)*.17;
  for(let i=0;i<1500;i++){let x=r()*n,y=r()*n,a=r()*7;const f=(r()-.5)*.26,L=6+r()*20;for(let k=0;k<L;k++){v[((y|0)+n)%n*n+((x|0)+n)%n]+=f;x+=Math.cos(a);y+=Math.sin(a);a+=(r()-.5)*.3}}
  const c=_papel=tela(n,n),x=c.getContext('2d'),d=x.createImageData(n,n);for(let i=0;i<v.length;i++){const k=Math.max(-1,Math.min(1,v[i])),b=k>0?255:0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=b;d.data[i*4+3]=Math.abs(k)*(k>0?200:170)}x.putImageData(d,0,0);return c;
}
function grao(){if(_grao)return _grao;const n=256,c=tela(n,n),x=c.getContext('2d'),d=x.createImageData(n,n),r=sorteio(5);for(let i=0;i<n*n;i++){const k=r()+r()-1;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=k>0?255:0;d.data[i*4+3]=Math.abs(k)*120}x.putImageData(d,0,0);return _grao=c}
function cobrir(c,tex,x,y,w,h,k,a){c.save();c.globalAlpha=a;c.translate(x,y);c.scale(k,k);c.fillStyle=c.createPattern(tex,'repeat');c.fillRect(0,0,w/k,h/k);c.restore()}

// ---------- tratamento da foto ----------
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const PADRAO={luz:0,contraste:0,cor:0,calor:0,desbota:0,grao:0,papel:0,ret:0,desf:0,so:0,duo:null,fundo:0};
function ajustes(e,f){
  const a={...PADRAO},g=e.fil,ef=e.ef;if(g)for(const k in PADRAO)if(g[k])a[k]=g[k];
  if(ef){if(ef.pb){a.cor=-1;a.contraste+=.14;a.duo=null}if(ef.papel){a.papel=Math.max(a.papel,1);a.desbota+=.28;a.cor=Math.max(-1,a.cor-.14)}if(ef.ret)a.ret=1;if(ef.desf&&(!ef.desfF||f.recM)){a.desf=ef.desf;if(ef.desfF)a.so=1}if(ef.duo)a.duo=ef.duo;if(ef.fundo&&f.recM)a.fundo=1}
  return a;
}
const temAjuste=a=>Object.keys(PADRAO).some(k=>a[k]);
function graduar(d,a){
  const sat=1+a.cor,ct=1+a.contraste*1.1,gm=1/(1+a.luz*.75),T=[0,1,2].map(c=>{const t=new Uint8ClampedArray(256);for(let i=0;i<256;i++){let v=i/255;v=Math.pow(v,gm);v+=a.calor*(c===0?.1:c===1?.015:-.12);v=(v-.5)*ct+.5;v=v*(1-.3*a.desbota)+.17*a.desbota;t[i]=v*255}return t}),[R,G,B]=T,duo=a.duo&&a.duo.map(rgb);
  for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];if(sat!==1||duo){const l=r*.3+g*.59+b*.11,s=duo?0:sat;r=l+(r-l)*s;g=l+(g-l)*s;b=l+(b-l)*s;r=r<0?0:r>255?255:r;g=g<0?0:g>255?255:g;b=b<0?0:b>255?255:b}
    r=R[r|0];g=G[g|0];b=B[b|0];if(duo){const t=g/255;r=duo[0][0]+(duo[1][0]-duo[0][0])*t;g=duo[0][1]+(duo[1][1]-duo[0][1])*t;b=duo[0][2]+(duo[1][2]-duo[0][2])*t}d[i]=r;d[i+1]=g;d[i+2]=b}
}
const tratadas=new Map();
function tratada(e,f,b,j,r,fina){
  if(!e.ef&&!e.fil)return b;const a=ajustes(e,f);if(!temAjuste(a))return b;
  const m=Math.min(1,1800/Math.max(b.width,b.height)),W=Math.round(b.width*m),H=Math.round(b.height*m);
  let esc=r.w*W/j.w;esc=(a.ret||a.papel||a.grao)?2**(Math.round(Math.log2(Math.max(.5,esc))*3)/3):1; // px por unidade
  const chave=f.id+(fina?'g':'p')+JSON.stringify(a)+esc.toFixed(2)+(a.fundo||a.so?f.rec.v:''),ja=tratadas.get(chave);if(ja){tratadas.delete(chave);tratadas.set(chave,ja);return ja}
  const c=tela(W,H),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
  if(a.desf){ // reduz e amplia aos poucos: desfoca igual em qualquer navegador
    const copia=(o,w)=>{const q=tela(w,w*H/W),y=q.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(o,0,0,q.width,q.height);return q};let k=b,w=W;const N=30*9**(1-a.desf);while(w/2>N){w/=2;k=copia(k,w)}k=copia(k,N);for(w=N*2;w<Math.min(W,700);w*=2)k=copia(k,w);x.drawImage(k,0,0,W,H);
    if(a.so){const q=tela(W,H),y=q.getContext('2d');y.drawImage(b,0,0,W,H);y.globalCompositeOperation='destination-in';y.drawImage(f.recM,0,0,W,H);x.drawImage(q,0,0)}}else x.drawImage(b,0,0,W,H);
  if(a.luz||a.contraste||a.cor||a.calor||a.desbota||a.duo){const d=x.getImageData(0,0,W,H);graduar(d.data,a);x.putImageData(d,0,0)}
  if(a.ret){ // pontos de impressão, em grade inclinada
    const d=x.getImageData(0,0,W,H).data,q=Math.max(3.2,esc*1.15),cs=Math.cos(.5),sn=Math.sin(.5),R=Math.hypot(W,H)/q/2+2;x.fillStyle=a.duo?a.duo[1]:'#f4f1ea';x.fillRect(0,0,W,H);x.fillStyle=a.duo?a.duo[0]:'#171c18';x.beginPath();
    for(let v=-R;v<R;v++)for(let u=-R;u<R;u++){const px=W/2+(u*cs-v*sn)*q,py=H/2+(u*sn+v*cs)*q;if(px<-q||py<-q||px>W+q||py>H+q)continue;const i=(Math.min(H-1,Math.max(0,py|0))*W+Math.min(W-1,Math.max(0,px|0)))*4,l=Math.pow((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,.72),s=q*.74*Math.sqrt(Math.max(0,1.04-l*1.12));if(s>.3){x.moveTo(px+s,py);x.arc(px,py,s,0,7)}}x.fill()}
  if(a.papel)cobrir(x,papel(),0,0,W,H,esc*76/768,Math.min(1,a.papel));
  if(a.grao)cobrir(x,grao(),0,0,W,H,Math.max(.5,esc*.13),Math.min(1,a.grao*.62));
  if(a.fundo){x.globalCompositeOperation='destination-in';x.drawImage(f.recM,0,0,W,H);x.globalCompositeOperation='source-over'}
  tratadas.set(chave,c);let gr=0;for(const k of[...tratadas.keys()].reverse()){const g=tratadas.get(k).width>900;if((g&&++gr>14)||tratadas.size>70)tratadas.delete(k)}
  return c;
}
// silhueta de uma cor só, para o contorno do recorte
const silhuetas=new Map();
function silhueta(f,cor){const k=f.id+cor+f.rec.v;let c=silhuetas.get(k);if(!c){const m=640/Math.max(f.w,f.h);c=tela(f.w*m,f.h*m);const x=c.getContext('2d');x.fillStyle=cor;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(f.recM,0,0,c.width,c.height);silhuetas.set(k,c);if(silhuetas.size>30)silhuetas.delete(silhuetas.keys().next().value)}return c}
// leva a pessoa recortada para o meio e para a base da moldura
function mirar(e,f){
  if(!f.rec||!f.rec.cx)return e;const[x0,y0,x1,y1]=f.rec.cx,b=recorte({...e,z:1},f),bw=x1-x0,bh=y1-y0;
  e.z=Math.max(.3,Math.min(3,Math.max(Math.min(b.w/(bw*1.05),b.h/(bh*1.04)),Math.min(3,.66*b.h/bh))));const r=recorte(e,f),q=(v,l)=>Math.abs(l)<.002?.5:v/l;
  e.ox=q((x0+x1)/2-r.w/2,1-r.w);e.oy=q(y1-r.h+.004,1-r.h);return e;
}

// ---------- foto com efeitos ----------
const SAI=.2; // quanto a pessoa sai para fora, no alto da moldura
const imagem=(c,b,r,x,y,w,h)=>c.drawImage(b,r.x*b.width,r.y*b.height,Math.max(1,r.w*b.width),Math.max(1,r.h*b.height),x,y,w,h);
function desenharFoto(c,e,f,j,b,pj,amb){
  const ef=e.ef||{},U=amb.U,fonte=(amb.fino&&cheia(f,amb.refazer))||f.mapa,r=recorte(e,f),im=tratada(e,f,fonte,j,r,fonte!==f.mapa),sombra=()=>{c.shadowColor='rgba(12,16,14,.42)';c.shadowBlur=6*U;c.shadowOffsetY=2.4*U},
    mistura=()=>{if(ef.mescla)c.globalCompositeOperation=lumi(pj.fundo)>.18?'multiply':'screen'},corte=!e.m&&ef.fundo,L=ef.l||1.5;
  if(e.per)return emPerspectiva(c,e,f,im,r,b,U);
  if(corte){
    const cartao=!!e.forma,y0=cartao?b.h*SAI:0,p=cartao&&new Path2D();
    if(cartao){p.addPath(caminhoForma(e.forma,b.w,b.h-y0,e.r||0,e),new DOMMatrix([1,0,0,1,0,y0]));c.save();if(ef.sombra)sombra();c.fillStyle=e.cf||'#ff5a24';if(f.recM||f.rec)c.fill(p);else{c.clip(p);imagem(c,im,{x:Math.max(0,r.x),y:r.y+r.h*SAI,w:Math.min(1,r.w),h:r.h*(1-SAI)},0,y0,b.w,b.h-y0)}c.restore()}
    if(!f.recM){if(!cartao)imagem(c,im,r,0,0,b.w,b.h);else if(f.rec){c.save();c.clip(p);imagem(c,im,{...r,y:r.y+r.h*SAI,h:r.h*(1-SAI)},0,y0,b.w,b.h-y0);c.restore()}return}
    c.save();if(cartao){const q=new Path2D();q.rect(0,-2,b.w,y0+(b.h-y0)*.5+2);q.addPath(p);c.clip(q)}
    if(ef.linha){const s=silhueta(f,ef.linha);for(let i=0;i<24;i++){const a=i*Math.PI/12;imagem(c,s,r,L*Math.cos(a),L*Math.sin(a),b.w,b.h)}}
    c.save();if(ef.sombra&&!cartao&&!ef.linha)sombra();mistura();imagem(c,im,r,0,0,b.w,b.h);c.restore();c.restore();return;
  }
  const p=e.m?new Path2D():caminhoForma(e.forma||'caixa',b.w,b.h,e.r||0,e);if(e.m)p.rect(j.x,j.y,j.w,j.h);
  if(!e.m&&(ef.sombra||ef.linha)){c.save();if(ef.sombra&&!ef.mescla)sombra();if(ef.linha){c.strokeStyle=c.fillStyle=ef.linha;c.lineWidth=L*2;c.lineJoin=e.r||e.forma?'round':'miter';c.stroke(p)}else c.fillStyle='#8a9088';if(!ef.mescla)c.fill(p);c.restore()}
  c.save();c.clip(p);c.save();mistura();imagem(c,im,r,j.x,j.y,j.w,j.h);c.restore();if(e.veu)veu(c,e,f,j);c.restore();
}
// cartão tombado: 1 inclina para trás no pé, -1 no alto
function emPerspectiva(c,e,f,im,r,b,U){
  const f1=e.per>0?0:.07,f2=e.per>0?.07:0,x=t=>b.w*(f1+(f2-f1)*t),R=Math.min(e.r||4,b.h/3),p=new Path2D(),P=[[x(0),0],[b.w-x(0),0],[b.w-x(1),b.h],[x(1),b.h]];
  p.moveTo((P[0][0]+P[1][0])/2,0);for(let i=1;i<=4;i++){const a=P[i%4],n=P[(i+1)%4];p.arcTo(a[0],a[1],(a[0]+n[0])/2,(a[1]+n[1])/2,R)}p.closePath();
  c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=5*U;c.shadowOffsetY=2*U;c.fillStyle='#555';c.fill(p);c.restore();
  c.save();c.clip(p);const n=Math.max(12,Math.min(90,Math.ceil(b.h*U/3)));for(let i=0;i<n;i++){const t=i/n,q=x(t+.5/n);imagem(c,im,{x:r.x,y:r.y+r.h*t,w:r.w,h:r.h/n},q,b.h*t,b.w-2*q,b.h/n+.6/U)}
  const g=c.createLinearGradient(0,0,0,b.h);g.addColorStop(e.per>0?0:1,'rgba(0,0,0,.05)');g.addColorStop(e.per>0?1:0,'rgba(0,0,0,.46)');c.fillStyle=g;c.fillRect(0,0,b.w,b.h);c.restore();
}

// ---------- texto destacado e moldura de texto ----------
const LETRA=(fundo)=>contraste(lumi('#1a211b'),lumi(fundo))>=contraste(1,lumi(fundo))?'#1a211b':'#ffffff';
function destacar(c,e,k,lh,U){
  const d=e.d,s=k.s,H=Math.max(lh,s*1.2),pd=s*(d.k==='pilula'?.52:.26);
  if(d.k==='sombra'){c.shadowColor='rgba(8,12,10,.6)';c.shadowBlur=s*.16*U;c.shadowOffsetY=s*.05*U;return}
  if(d.k==='contorno'){c.save();c.strokeStyle=d.c;c.lineJoin='round';k.l.forEach((t,i)=>linhaTexto(c,e,s,t,recuo(e,largura(e,t)*s),lh*i+lh/2+s*.33,24));c.restore();return}
  k.l.forEach((t,i)=>{if(!t.trim())return;const w=largura(e,t)*s,y=lh*i+lh/2-H/2;c.fillStyle=d.c2&&i%2?d.c2:d.c;c.save();c.translate(recuo(e,w)-pd,y-(d.k==='tarja'&&i?.1:0));c.fill(d.k==='seta'?caminhoForma('seta',w+pd*2+H*.45,H):caminhoForma('caixa',w+pd*2,H+.1,d.k==='pilula'?H/2:s*.03));c.restore()});c.fillStyle=e.c;
}
function molduraTexto(c,e,b){
  if(e.k==='circulo')return rodaTexto(c,e,b);
  const s=e.s,T=s*1.75,txt=(e.txt.trim()||'até o próximo encontro').toUpperCase(),tw=Math.max(.1,largura(e,txt)*s);c.fillStyle=e.c;const p=new Path2D();p.rect(0,0,b.w,b.h);p.rect(T,T,b.w-2*T,b.h-2*T);c.fill(p,'evenodd');c.fillStyle=e.ct||LETRA(e.c);c.textBaseline='alphabetic';
  [[0,0,0,b.w],[b.w,0,1,b.h],[0,b.h-T,0,b.w],[0,b.h,3,b.h]].forEach(([x,y,g,Lt])=>{const L=Lt-T*2,n=Math.max(1,Math.floor(L/(tw+s*1.1))),q=L/n;c.save();c.translate(x,y);c.rotate(g*Math.PI/2);c.beginPath();c.rect(T*.5,0,Lt-T,T);c.clip();for(let i=0;i<n;i++)linhaTexto(c,e,s,txt,T+q*(i+.5)-tw/2,T/2+s*.35);c.restore()});
}
// o mesmo texto dando a volta num anel
function rodaTexto(c,e,b){
  const s=e.s,T=s*1.9,R=Math.min(b.w,b.h)/2,txt=(e.txt.trim()||'até o próximo encontro').toUpperCase()+'  ',C=2*Math.PI*(R-T/2),tw=Math.max(.1,largura(e,txt)*s),n=Math.max(1,Math.floor(C/tw)),k=C/(n*tw);
  c.translate(b.w/2,b.h/2);c.fillStyle=e.c;const p=new Path2D();p.arc(0,0,R,0,7);p.moveTo(R-T,0);p.arc(0,0,Math.max(.1,R-T),0,7,true);c.fill(p,'evenodd');c.fillStyle=e.ct||LETRA(e.c);c.textBaseline='alphabetic';
  let a=-Math.PI/2;for(let v=0;v<n;v++)for(const l of txt){const w=largura(e,l)*s*k;c.save();c.rotate(a+w/2/(R-T/2)+Math.PI/2);linhaTexto(c,e,s,l,-w/2+(w-w/k)/2,-(R-T/2)+s*.35);c.restore();a+=w/(R-T/2)}
}

// ---------- fita dobrada, com o texto repetido ----------
// g: pontos do caminho em frações da caixa. Em cada curva a fita dobra e mostra o verso, um pouco mais escuro.
const pontosFita=(e,b)=>e.g.map(([x,y])=>[x*b.w,y*b.h]);
function desenharFita(c,e,b,U){
  const H=e.s*2,P=pontosFita(e,b),D=[],cor=e.ct||LETRA(e.c),txt=(e.txt.trim()||'até o próximo encontro').toLocaleUpperCase('pt-BR'),v=e.s*1.1,tw=largura(e,txt)*e.s+v;c.textBaseline='alphabetic';
  for(let i=0;i<P.length-1;i++){const x=P[i+1][0]-P[i][0],y=P[i+1][1]-P[i][1],L=Math.hypot(x,y)||1;D.push([x/L,y/L,L])}
  const corte=(d,f,s)=>{const k=d[0]*f[1]-d[1]*f[0];return Math.abs(k)<.08?0:-s*(-d[1]*f[1]-d[0]*f[0])/k}; // onde a borda encontra a dobra
  D.forEach((d,i)=>{const a=D[i-1],z=D[i+1],fa=a&&[a[0]+d[0],a[1]+d[1]],fz=z&&[z[0]+d[0],z[1]+d[1]],h=H/2,q=s=>fa?corte(d,fa,s):0,u=s=>d[2]+(fz?corte(d,fz,s):0),p=new Path2D();
    c.save();c.translate(P[i][0],P[i][1]);c.rotate(Math.atan2(d[1],d[0]));p.moveTo(q(-h),-h);p.lineTo(u(-h),-h);p.lineTo(u(h),h);p.lineTo(q(h),h);p.closePath();
    c.save();if(i){c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=2.2*U}c.fillStyle=e.c;c.fill(p);c.restore();c.clip(p);
    if(i%2){c.fillStyle='rgba(0,0,0,.13)';c.fill(p)}c.fillStyle=cor;const x0=Math.min(q(-h),q(h)),x1=Math.max(u(-h),u(h)),vira=d[0]<-.05;if(vira)c.rotate(Math.PI);
    const A=vira?-x1:x0,B=vira?-x0:x1;for(let x=A+(fa&&!vira?0:v/2);x<B;x+=tw)linhaTexto(c,e,e.s,txt,x,e.s*.35);c.restore()});
}

// ---------- desenho à mão ----------
// g: riscos em décimos de milésimo da caixa, x e y alternados
function linhaRisco(g,w,h){const p=new Path2D(),X=(l,i)=>l[i]/1e4*w,Y=(l,i)=>l[i+1]/1e4*h;
  for(const l of g){const n=l.length;p.moveTo(X(l,0),Y(l,0));if(n<5){p.lineTo(X(l,n-2)+.01,Y(l,n-2));continue}for(let i=2;i<n-2;i+=2)p.quadraticCurveTo(X(l,i),Y(l,i),(X(l,i)+X(l,i+2))/2,(Y(l,i)+Y(l,i+2))/2);p.lineTo(X(l,n-2),Y(l,n-2))}return p}
function pontaRisco(p,l,w,h,t){ // ponta da seta no fim do risco
  const n=l.length,x=l[n-2]/1e4*w,y=l[n-1]/1e4*h,R=Math.max(3.4,t*3.4);let i=n-4;while(i>0&&Math.hypot(l[i]/1e4*w-x,l[i+1]/1e4*h-y)<R)i-=2;i=Math.max(0,i);const a=Math.atan2(y-l[i+1]/1e4*h,x-l[i]/1e4*w);
  p.moveTo(x+R*Math.cos(a+2.5),y+R*Math.sin(a+2.5));p.lineTo(x,y);p.lineTo(x+R*Math.cos(a-2.5),y+R*Math.sin(a-2.5));
}
function desenharRisco(c,e,b){const p=linhaRisco(e.g,b.w,b.h);if(e.k==='seta')e.g.forEach(l=>l.length>3&&pontaRisco(p,l,b.w,b.h,e.l));if(e.k==='marca')c.globalAlpha*=.5;c.strokeStyle=e.c;c.lineWidth=e.l;c.lineCap=c.lineJoin='round';c.stroke(p)}
