// Salvar: JPG, PNG ou PDF, com todos os quadros, só alguns ou a tira inteira numa imagem.
'use strict';
const TIPOS_S={
  jpg:{h:'JPG',p:'Para postar',mime:'image/jpeg'},
  png:{h:'PNG',p:'Sem perder qualidade',mime:'image/png'},
  pdf:{h:'PDF',p:'Um arquivo só, para enviar ou imprimir',mime:'application/pdf'}
};
let _sv={tipo:'jpg',tira:false,q:new Set()},baixando=false;
try{const t=localStorage.getItem('ct-salvar');if(TIPOS_S[t])_sv.tipo=t}catch(e){}

// ---------- PDF: uma página por quadro, a imagem em JPEG dentro dela ----------
function fazerPdf(pags,titulo){
  const enc=new TextEncoder(),partes=[],pos=[];let n=0;const poe=x=>{const b=typeof x==='string'?enc.encode(x):x;partes.push(b);n+=b.length},obj=(i,f)=>{pos[i]=n;poe(i+' 0 obj\n');f();poe('\nendobj\n')};
  const num=v=>String(Math.round(v*100)/100),hex='FEFF'+[...Array(titulo.length).keys()].map(i=>titulo.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase();
  poe('%PDF-1.4\n');poe(new Uint8Array([37,226,227,207,211,10]));
  obj(1,()=>poe('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>poe(`<< /Type /Pages /Count ${pags.length} /Kids [${pags.map((_,i)=>4+i*3+' 0 R').join(' ')}] >>`));obj(3,()=>poe(`<< /Title <${hex}> /Producer (Create Things) >>`));
  pags.forEach((p,i)=>{const a=4+i*3,c=`q ${num(p.w)} 0 0 ${num(p.h)} 0 0 cm /Im0 Do Q`;
    obj(a,()=>poe(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(p.w)} ${num(p.h)}] /Resources << /XObject << /Im0 ${a+2} 0 R >> >> /Contents ${a+1} 0 R >>`));
    obj(a+1,()=>poe(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`));
    obj(a+2,()=>{poe(`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`);poe(p.bytes);poe('\nendstream')})});
  const x=n,t=pos.length;poe(`xref\n0 ${t}\n0000000000 65535 f \n${pos.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size ${t} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(partes,{type:'application/pdf'});
}

// ---------- gerar ----------
async function pintarFolha(f,larg,w=100){ // larg: pixels de largura; w: unidades de largura
  for(const e of f.pj.els)if(e.t==='foto'&&S.fotos.has(e.foto)&&toca(e,f.x0,f.x0+w))await garantirCheia(S.fotos.get(e.foto));
  const c=tela(larg,Math.round(larg*f.h/w));desenhar(c.getContext('2d'),f.pj,{...amb({fino:true}),U:c.width/w,x0:f.x0,w});return c;
}
async function gerarArquivos({tipo,tira,idx},aviso){
  await letras;await carregarFontes(S.pj);S.folhas=folhas();const base=apelido(S.pj.nome).replace(/\./g,'-')+(ehStory()?'-story':''),mime=tipo==='png'?'image/png':'image/jpeg',W=S.pj.n*100;
  const fs=tira?[{pj:S.pj,x0:0,h:QA}]:idx.map(i=>S.folhas[i]),w=tira?W:100;
  // o celular não abre telas gigantes: a tira longa diminui só o necessário
  const max=matchMedia('(pointer:coarse)').matches?Math.min(16384,Math.floor(Math.sqrt(16e6*W/QA))):32000,larg=tira?Math.min(S.pj.n*1080,max):tipo==='pdf'?2160:1080;
  const arqs=[],pags=[];for(let i=0;i<fs.length;i++){if(aviso&&fs.length>1)aviso(i+1,fs.length);const c=await pintarFolha(fs[i],larg,w),b=await paraBlob(c,mime,.93);
    if(tipo==='pdf'){const h=c.height,l=c.width;pags.push({w:w*8.1,h:fs[i].h*8.1,pw:l,ph:h,bytes:new Uint8Array(await b.arrayBuffer())})}
    else arqs.push({nome:tira?`${base}-tira.${tipo}`:`${base}-${String(idx[i]+1).padStart(2,'0')}.${tipo}`,blob:b});c.width=1}
  if(tipo==='pdf')arqs.push({nome:`${base}${tira?'-tira':''}.pdf`,blob:fazerPdf(pags,S.pj.nome||'Nosso encontro')});
  return{arqs,base,mime:TIPOS_S[tipo].mime};
}

// ---------- janela ----------
function baixar(so){
  if(baixando)return;if(S.modo==='escrever')fecharTexto();S.folhas=folhas();const n=S.folhas.length;_sv.tira=false;_sv.q=new Set(so!=null?[so]:S.folhas.map((_,i)=>i));
  $('#sv-tipos').innerHTML=Object.entries(TIPOS_S).map(([k,t])=>`<button type="button" data-sv="${k}"><b>${t.h}</b><span>${t.p}</span></button>`).join('');
  $('#sv-modo').hidden=ehStory()||n<2;$('#sv-qs').innerHTML=S.folhas.map((_,i)=>`<button type="button" data-sq="${i}" aria-label="Quadro ${i+1}"><canvas></canvas><i>${IC.certo}</i><u>${i+1}</u></button>`).join('');$('#sv-tira').innerHTML='<canvas></canvas>';
  $('#salvar').showModal();const w=pequena()?54:64;$$('#sv-qs canvas').forEach((c,i)=>folhaEm(c,S.folhas[i],w));if(!ehStory())tiraEm($('#sv-tira canvas'),S.pj,Math.min($('#sv-tira').clientWidth||$('#sv-tipos').clientWidth,n*64));pintarSalvar();
}
function pintarSalvar(){
  const n=_sv.q.size,t=_sv.tira;$$('[data-sv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sv===_sv.tipo));$$('[data-sq]').forEach(b=>b.setAttribute('aria-pressed',_sv.q.has(+b.dataset.sq)));
  $$('#sv-modo button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='tira')===t));$('#sv-qs').hidden=t;$('#sv-tira').hidden=!t;const ok=$('#sv-ok');ok.disabled=!t&&!n;
  const px=ehStory()?'1080 × 1920':'1080 × 1350';$('#sv-p').textContent=t?'O carrossel inteiro, lado a lado, sem cortes.':n?`${n>1?n+' quadros':'1 quadro'} de ${px}. Toque para tirar ou pôr.`:'Escolha pelo menos um quadro.';
  ok.textContent=_sv.tipo==='pdf'?(t||n<2?'Baixar PDF':`Baixar PDF de ${n} páginas`):t?`Baixar a tira em ${_sv.tipo.toUpperCase()}`:n>1?`Baixar ${n} imagens`:'Baixar a imagem';
}
$('#salvar').addEventListener('click',e=>{const a=e.target.closest('[data-sv]'),q=e.target.closest('[data-sq]'),m=e.target.closest('#sv-modo button');
  if(a){_sv.tipo=a.dataset.sv;try{localStorage.setItem('ct-salvar',_sv.tipo)}catch(x){}}else if(q){const i=+q.dataset.sq;_sv.q.has(i)?_sv.q.delete(i):_sv.q.add(i)}else if(m)_sv.tira=m.dataset.m==='tira';else return;pintarSalvar()});
$('#salvar form').addEventListener('submit',async ev=>{
  ev.preventDefault();if(baixando)return;baixando=true;const{tipo,tira}=_sv,idx=[..._sv.q].sort((a,b)=>a-b),tudo=tira||idx.length===S.folhas.length;$('#salvar').close();avisar(tipo==='pdf'?'Preparando o PDF':'Preparando as imagens',60000);
  try{const{arqs,base,mime}=await gerarArquivos({tipo,tira,idx},(i,n)=>avisar(`Preparando ${i} de ${n}`,60000)),files=arqs.map(a=>new File([a.blob],a.nome,{type:mime}));
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files});$('#aviso').hidden=true;if(tudo)convidarEstilo();return}catch(e){if(e.name==='AbortError'){$('#aviso').hidden=true;return}}}
    if(arqs.length===1)entregar(arqs[0].blob,arqs[0].nome);else entregar(await zipar(arqs),base+'.zip');avisar(arqs.length>1?`${arqs.length} imagens baixadas em um arquivo ZIP`:tipo==='pdf'?'PDF baixado':'Imagem baixada');if(tudo)convidarEstilo();
  }catch(e){console.error(e);avisar('Não consegui gerar o arquivo. Tente de novo.')}finally{baixando=false}
});
