// Fotos: leitura, análise, escolha automática. Gravação no aparelho. ZIP.
'use strict';
const uid=()=>Math.random().toString(36).slice(2,10);
const LADO=2400, MINI=520, GR=40;

// data em que a foto foi tirada (EXIF), ou null
async function dataExif(file){
  try{
    const v=new DataView(await file.slice(0,262144).arrayBuffer());
    if(v.getUint16(0)!==0xFFD8)return null;
    let p=2;
    while(p<v.byteLength-10){
      const m=v.getUint16(p),tam=v.getUint16(p+2);
      if(m===0xFFE1&&v.getUint32(p+4)===0x45786966){
        const b=p+10,le=v.getUint16(b)===0x4949,u16=o=>v.getUint16(b+o,le),u32=o=>v.getUint32(b+o,le);
        const achar=(ifd,tag)=>{const n=u16(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(u16(e)===tag)return e}return 0};
        const ler=e=>{if(!e)return null;let s='';const o=u32(e+8);for(let i=0;i<19;i++)s+=String.fromCharCode(v.getUint8(b+o+i));const r=s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);return r&&+r[1]>1990?new Date(+r[1],r[2]-1,+r[3],+r[4],+r[5],+r[6]).getTime():null};
        const i0=u32(4),sub=achar(i0,0x8769);
        return (sub&&ler(achar(u32(sub+8),0x9003)))||ler(achar(i0,0x0132));
      }
      if((m&0xFF00)!==0xFF00)return null;
      p+=2+tam;
    }
  }catch(e){}
  return null;
}
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const paraBlob=(c,tipo='image/jpeg',q=.9)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('blob')),tipo,q));

// mapa de detalhes, nitidez e "impressão digital" da foto
function analisar(fonte,w,h){
  const e=Math.min(1,256/Math.max(w,h)),W=Math.max(8,Math.round(w*e)),H=Math.max(8,Math.round(h*e));
  const c=tela(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(fonte,0,0,W,H);
  const d=x.getImageData(0,0,W,H).data,g=new Float32Array(W*H);
  let soma=0;for(let i=0;i<g.length;i++){g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;soma+=g[i]}
  const det=new Array(GR*GR).fill(0);let s=0,s2=0,n=0;
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
    const k=j*W+i,l=4*g[k]-g[k-1]-g[k+1]-g[k-W]-g[k+W];s+=l;s2+=l*l;n++;
    det[Math.floor(j/H*GR)*GR+Math.floor(i/W*GR)]+=Math.abs(g[k+1]-g[k-1])+Math.abs(g[k+W]-g[k-W]);
  }
  const mx=Math.max(...det)||1;
  const luz=[];const c2=tela(8,8),y=c2.getContext('2d',{willReadFrequently:true});y.drawImage(c,0,0,8,8);
  const q=y.getImageData(0,0,8,8).data;for(let i=0;i<64;i++)luz.push(Math.round(q[i*4]*.3+q[i*4+1]*.59+q[i*4+2]*.11));
  const c3=tela(9,8),z=c3.getContext('2d',{willReadFrequently:true});z.drawImage(c,0,0,9,8);
  const r=z.getImageData(0,0,9,8).data;let hash='';for(let j=0;j<8;j++)for(let i=0;i<8;i++){const a=(j*9+i)*4;hash+=r[a]+r[a+1]+r[a+2]>r[a+4]+r[a+5]+r[a+6]?'1':'0'}
  return {forca:mx/(W*H/GR/GR),det:det.map(v=>+(v/mx).toFixed(2)),nitidez:s2/n-(s/n)**2,media:soma/g.length,luz,hash};
}
async function lerFoto(file,hora){
  const quando=hora??await dataExif(file);
  const b=await createImageBitmap(file);
  const e=Math.min(1,LADO/Math.max(b.width,b.height)),c=tela(b.width*e,b.height*e),x=c.getContext('2d');
  x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);b.close();
  const m=Math.min(1,MINI/Math.max(c.width,c.height)),t=tela(c.width*m,c.height*m),y=t.getContext('2d');
  y.imageSmoothingQuality='high';y.drawImage(c,0,0,t.width,t.height);
  const [blob,mini]=await Promise.all([paraBlob(c),paraBlob(t,'image/jpeg',.82)]);
  const f={id:uid(),nome:file.name||'foto',w:c.width,h:c.height,hora:quando,ordem:quando||file.lastModified||0,blob,mini,...analisar(t,t.width,t.height)};
  c.width=1;return vestir(f,t);
}
// recursos que não vão para o banco
async function reviver(f){if(f.rec&&f.rec.blob)f.recM=await createImageBitmap(f.rec.blob).catch(()=>null);return vestir(f,await createImageBitmap(f.mini))}
function vestir(f,mapa){f.mapa=mapa;f.url=URL.createObjectURL(f.mini);return f}
const gravavel=f=>{const{mapa,url,recM,...r}=f;return r};

// foto em tamanho cheio, só para as que estão em uso
const cheias=new Map();
function cheia(f,aoChegar){
  const c=cheias.get(f.id);
  if(c&&c.b){cheias.delete(f.id);cheias.set(f.id,c);return c.b}
  if(!c){const o={b:null};cheias.set(f.id,o);o.p=createImageBitmap(f.blob).then(b=>{o.b=b;while(cheias.size>26){const[k,v]=cheias.entries().next().value;if(k===f.id)break;cheias.delete(k);if(v.b&&v.b.close)v.b.close()}aoChegar&&aoChegar()}).catch(()=>{cheias.delete(f.id)})}
  return null;
}
async function garantirCheia(f){if(!cheia(f)){const c=cheias.get(f.id);if(c)await c.p}return cheia(f)}

const distancia=(a,b)=>{let n=0;for(let i=0;i<64;i++)if(a[i]!==b[i])n++;return n};
const deitada=f=>f.w/f.h>=1.15;
// tira repetidas e tremidas, espalha pelo dia e põe uma boa capa na frente
const USAR=8;
function escolher(fotos,max=USAR,giro=0){
  const nit=fotos.map(f=>f.nitidez).sort((a,b)=>a-b),meio=nit[nit.length>>1]||1;
  const nota=f=>Math.min(2,f.nitidez/meio)+(f.media>45&&f.media<215?.6:0);
  let boas=[];const sobra=[]; // sobra: parecidas, mas não a mesma foto
  for(const f of [...fotos].sort((a,b)=>nota(b)-nota(a))){
    const luz=g=>Math.abs(f.media-g.media),mesma=g=>distancia(f.hash,g.hash)<=2&&luz(g)<5&&Math.abs(f.w/f.h-g.w/g.h)<.03,perto=g=>mesma(g)||(f.hora&&g.hora?Math.abs(f.hora-g.hora)<180000&&distancia(f.hash,g.hash)<=5&&luz(g)<22:distancia(f.hash,g.hash)<=3&&luz(g)<12);
    if(!boas.some(perto))boas.push(f);else if(!boas.some(g=>distancia(f.hash,g.hash)<=1&&luz(g)<2))sobra.push(f);
  }
  while(boas.length<Math.min(max,5)&&sobra.length)boas.push(sobra.shift());
  const nitidas=boas.filter(f=>f.nitidez>meio*.18);if(nitidas.length>=Math.min(max,5))boas=nitidas;
  boas.sort((a,b)=>a.ordem-b.ordem||a.nome.localeCompare(b.nome,'pt',{numeric:true}));
  let sel=boas;
  if(boas.length>max){sel=[];for(let i=0;i<max;i++){const g=boas.slice(Math.floor(i*boas.length/max),Math.floor((i+1)*boas.length/max)).sort((a,b)=>nota(b)-nota(a));sel.push(g[giro%g.length])}}
  if(sel.length>2){ // capa: deitada e com o alto da foto calmo, onde entra o título
    const calma=f=>{let s=0;for(let j=2;j<GR*.4;j++)for(let i=0;i<GR*.7;i++)s+=f.det[j*GR+i];return s/(GR*GR*.28)*f.forca/60};
    const ord=[...sel].sort((a,b)=>(calma(a)+(deitada(a)?0:.4))-(calma(b)+(deitada(b)?0:.4)));
    const capa=ord[giro%Math.min(3,ord.length)];sel=[capa,...sel.filter(f=>f!==capa)];
  }
  return sel;
}

// ---------- banco no aparelho ----------
let _bd;
const bd=()=>_bd||(_bd=new Promise((ok,no)=>{const r=indexedDB.open('varal-app',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projetos',{keyPath:'id'});d.createObjectStore('fotos',{keyPath:'id'}).createIndex('proj','proj');d.createObjectStore('pecas',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const pede=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const fim=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)});
const banco={
  async todos(l){return pede((await bd()).transaction(l).objectStore(l).getAll())},
  async fotosDe(p){return pede((await bd()).transaction('fotos').objectStore('fotos').index('proj').getAll(p))},
  async por(l,itens){const t=(await bd()).transaction(l,'readwrite');for(const i of itens)t.objectStore(l).put(i);return fim(t)},
  async tirar(l,id){const t=(await bd()).transaction(l,'readwrite');t.objectStore(l).delete(id);return fim(t)},
  async apagarProjeto(id){const d=await bd(),ks=await pede(d.transaction('fotos').objectStore('fotos').index('proj').getAllKeys(id));const t=d.transaction(['projetos','fotos'],'readwrite');t.objectStore('projetos').delete(id);ks.forEach(k=>t.objectStore('fotos').delete(k));return fim(t)}
};

// ---------- ZIP sem compressão (JPEG já é comprimido) ----------
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return b=>{let c=~0;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return ~c>>>0}})();
async function zipar(arqs){
  const enc=new TextEncoder(),partes=[],dir=[];let pos=0;const a=new Date(),hora=a.getHours()<<11|a.getMinutes()<<5|a.getSeconds()>>1,dia=(a.getFullYear()-1980)<<9|(a.getMonth()+1)<<5|a.getDate();
  for(const{nome,blob}of arqs){
    const n=enc.encode(nome),d=new Uint8Array(await blob.arrayBuffer()),crc=CRC(d);
    const cab=(sig,extra)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let o=0;const s=x=>{v.setUint16(o,x,true);o+=2},l=x=>{v.setUint32(o,x,true);o+=4};l(sig);if(extra)s(20);s(20);s(0x800);s(0);s(hora);s(dia);l(crc);l(d.length);l(d.length);s(n.length);s(0);if(extra){s(0);s(0);s(0);l(0);l(pos)}return new Uint8Array(v.buffer)};
    dir.push(cab(0x02014b50,true),n);const c=cab(0x04034b50,false);partes.push(c,n,d);pos+=c.length+n.length+d.length;
  }
  const t=dir.reduce((s,x)=>s+x.length,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,arqs.length,true);v.setUint16(10,arqs.length,true);v.setUint32(12,t,true);v.setUint32(16,pos,true);
  return new Blob([...partes,...dir,v.buffer],{type:'application/zip'});
}
