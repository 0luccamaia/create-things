// QR code feito aqui mesmo (texto até 210 letras, correção média). Devolve a matriz de quadradinhos.
'use strict';
function qr(txt){
  const by=[...new TextEncoder().encode(txt)],EC=[10,16,26,18,24,16,18,22,22,26],NB=[1,1,1,2,2,4,4,4,5,5];
  const crus=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};
  let v=1;for(;;v++){if(v>10)throw new Error('texto longo demais');if(by.length*8+4+(v>9?16:8)<=(crus(v)-EC[v-1]*NB[v-1])*8)break}
  const cap=crus(v)-EC[v-1]*NB[v-1],bits=[],poe=(n,q)=>{for(let i=q-1;i>=0;i--)bits.push(n>>i&1)};
  poe(4,4);poe(by.length,v>9?16:8);by.forEach(b=>poe(b,8));poe(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const dados=[];for(let i=0;i<bits.length;i+=8)dados.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0xEC;dados.length<cap;p^=0xFD)dados.push(p);
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=(y>>>i&1)*x}return z};
  const div=(()=>{const r=Array(EC[v-1]).fill(0);r[r.length-1]=1;let q=1;for(let i=0;i<r.length;i++){for(let j=0;j<r.length;j++){r[j]=mul(r[j],q);if(j+1<r.length)r[j]^=r[j+1]}q=mul(q,2)}return r})();
  const resto=d=>{const r=div.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=mul(c,f))}return r};
  const nb=NB[v-1],ec=EC[v-1],tot=crus(v),curtos=nb-tot%nb,tam=Math.floor(tot/nb),bl=[];
  for(let i=0,k=0;i<nb;i++){const d=dados.slice(k,k+tam-ec+(i<curtos?0:1));k+=d.length;const e=resto(d);if(i<curtos)d.push(null);bl.push(d.concat(e))}
  const cod=[];for(let i=0;i<bl[0].length;i++)bl.forEach(b=>{if(b[i]!==null)cod.push(b[i])});
  const n=v*4+17,m=Array.from({length:n},()=>Array(n).fill(false)),fx=Array.from({length:n},()=>Array(n).fill(false)),F=(x,y,b)=>{m[y][x]=!!b;fx[y][x]=true};
  for(let i=0;i<n;i++){F(6,i,i%2===0);F(i,6,i%2===0)}
  const olho=(cx,cy)=>{for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y)),X=cx+x,Y=cy+y;if(X>=0&&X<n&&Y>=0&&Y<n)F(X,Y,d!==2&&d!==4)}};olho(3,3);olho(n-4,3);olho(3,n-4);
  if(v>1){const q=Math.floor(v/7)+2,ps=v===1?[]:[6];const passo=Math.ceil((v*4+4)/(q*2-2))*2;const l=[];for(let p=n-7;l.length<q-1;p-=passo)l.unshift(p);ps.push(...l);
    ps.forEach((a,i)=>ps.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===ps.length-1)||(i===ps.length-1&&j===0))return;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)F(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}))}
  const formato=k=>{let r=k;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=(k<<10|r)^0x5412,g=i=>b>>>i&1;for(let i=0;i<6;i++)F(8,i,g(i));F(8,7,g(6));F(8,8,g(7));F(7,8,g(8));for(let i=9;i<15;i++)F(14-i,8,g(i));for(let i=0;i<8;i++)F(n-1-i,8,g(i));for(let i=8;i<15;i++)F(8,n-15+i,g(i));F(8,n-8,1)};
  formato(0);
  if(v>6){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);F(a,c,b>>>i&1);F(c,a,b>>>i&1)}}
  let i=0;for(let d=n-1;d>=1;d-=2){if(d===6)d=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=d-j,y=(d+1&2)===0?n-1-k:k;if(!fx[y][x]&&i<cod.length*8){m[y][x]=!!(cod[i>>3]>>>(7-(i&7))&1);i++}}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const vira=k=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fx[y][x]&&MK[k](x,y)===0)m[y][x]=!m[y][x]};
  const pena=()=>{let p=0,esc=0;const linha=g=>{let c=1;for(let a=1;a<=n;a++){if(a<n&&g(a)===g(a-1))c++;else{if(c>=5)p+=c-2;c=1}}let s='';for(let a=0;a<n;a++)s+=g(a)?1:0;for(const t of['10111010000','00001011101'])for(let q=s.indexOf(t);q>=0;q=s.indexOf(t,q+1))p+=40};
    for(let a=0;a<n;a++){linha(b=>m[a][b]);linha(b=>m[b][a])}for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(m[y][x])esc++;if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])p+=3}return p+Math.floor(Math.abs(esc*20-n*n*10)/(n*n))*10};
  let mk=0,mn=1/0;for(let k=0;k<8;k++){vira(k);formato(k);const p=pena();if(p<mn){mn=p;mk=k}vira(k)}vira(mk);formato(mk);return m;
}
const qrSvg=t=>{const m=qr(t),n=m.length;let d='';m.forEach((l,y)=>l.forEach((b,x)=>{if(b)d+=`M${x} ${y}h1v1h-1z`}));return`<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code do álbum"><path fill="#1a211b" d="${d}"/></svg>`};
