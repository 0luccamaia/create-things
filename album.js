// Álbum ao vivo, lado da equipe: abrir, convidar, aprovar. As aprovadas entram na aba Fotos.
'use strict';
Object.assign(IC,{album:traco('<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><path d="M14 14h2.500v2.500M20 14v6h-6M17 20v-1"/>')});
const AL={al:null,fs:[],sel:null,url:new Map(),para:null,puxando:new Set(),pj:null};
const novas=()=>AL.fs.filter(f=>f.estado==='nova'),quemE=f=>f.nome||'Convidado';
const semRede=e=>{console.warn(e);avisar(navigator.onLine===false?'Sem internet. O álbum volta quando a conexão voltar.':'Não consegui falar com o álbum. Tente de novo.',5000)};
const haQuanto=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<1?'Enviou agora':m<60?`Enviou há ${m} min`:m<1440?`Enviou há ${Math.floor(m/60)} h`:'Enviou em '+new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'long'})};
function largarAlbum(){AL.para&&AL.para();Object.assign(AL,{al:null,fs:[],sel:null,para:null,pj:null})}

async function mostrarAlbum(){
  $('#a-nome').textContent=S.pj.nome||'Nosso encontro';$('#a-n').textContent=S.fotos.size;if(AL.pj!==S.pj.id)largarAlbum();
  if(AL.al)return pintarAlbum();
  const pj=S.pj.id;pintarEspera();
  try{if(!await nuvem.usuario())return pintarEntrar();const al=await nuvem.album(pj);if(S.pj.id!==pj)return;if(!al)return pintarConvite();await ligar(al)}catch(e){semRede(e);pintarFalha()}
}
async function ligar(al){AL.para&&AL.para();AL.al=al;AL.pj=S.pj.id;S.pj.album=true;salvar();AL.para=nuvem.ouvir(al.id,atualizarAlbum);await atualizarAlbum(true)}
let _at=0;
async function atualizarAlbum(forca){
  const al=AL.al,n=++_at;if(!al)return;
  try{const fs=await nuvem.fotos(al.id),us=await nuvem.links(fs);if(AL.al!==al||n!==_at)return;const antes=JSON.stringify(AL.fs.map(f=>[f.id,f.estado]));AL.fs=fs;fs.forEach((f,i)=>AL.url.set(f.id,us[i]));
    if(!fs.some(f=>f.id===AL.sel))AL.sel=(novas()[0]||fs[0]||{}).id||null;
    if(forca===true||antes!==JSON.stringify(fs.map(f=>[f.id,f.estado]))){if(document.body.dataset.tela==='album')pintarAlbum();else if(document.body.dataset.tela==='editor'&&S.aba==='fotos')pintarPasta()}
    puxarAprovadas()}
  catch(e){if(forca===true)throw e;console.warn(e)}
}
// traz para o carrossel o que foi aprovado aqui ou em outro aparelho
async function puxarAprovadas(){
  const pj=S.pj.id,l=AL.fs.filter(f=>f.estado==='aprovada'&&!S.fotos.has('a_'+f.id)&&!(S.pj.tiradas||[]).includes('a_'+f.id)&&!AL.puxando.has(f.id));if(!l.length)return;l.forEach(f=>AL.puxando.add(f.id));let i=0;const ok=[];
  await Promise.all([0,1,2].map(async()=>{while(i<l.length){const e=l[i++];try{const f=await lerFoto(await nuvem.arquivo(e),e.tirada?new Date(e.tirada).getTime():null);if(!f.hora)f.ordem=new Date(e.criado).getTime();f.id='a_'+e.id;f.nome=quemE(e);ok.push(f)}catch(x){console.warn(x)}AL.puxando.delete(e.id)}}));
  if(S.pj.id!==pj)return;const vale=ok.filter(f=>AL.fs.some(e=>'a_'+e.id===f.id&&e.estado==='aprovada'));if(!vale.length)return;vale.forEach(f=>S.fotos.set(f.id,f));await gravarFotos(vale);$('#a-n').textContent=S.fotos.size;if(document.body.dataset.tela==='editor')pintarPasta();
}
async function decidir(ids,estado){
  if(!ids.length)return;const ant=AL.fs.map(f=>f.estado),um=ids.length===1&&AL.fs.findIndex(f=>f.id===ids[0]);
  AL.fs.forEach(f=>{if(ids.includes(f.id))f.estado=estado});
  if(um!==false){const l=[...AL.fs.slice(um+1),...AL.fs.slice(0,um)].find(f=>f.estado==='nova');if(l)AL.sel=l.id}pintarAlbum();
  try{await nuvem.decidir(ids,estado)}catch(e){AL.fs.forEach((f,i)=>f.estado=ant[i]);pintarAlbum();return semRede(e)}
  if(estado==='aprovada')return puxarAprovadas();
  const uso=new Set(S.pj.els.map(e=>e.foto));let presa=false;for(const i of ids){const k='a_'+i;if(!S.fotos.has(k))continue;if(uso.has(k)){presa=true;continue}S.fotos.delete(k);banco.tirar('fotos',k).catch(()=>{})}
  $('#a-n').textContent=S.fotos.size;if(presa)avisar('Ela já está no carrossel. Troque a foto por lá para tirar.',5000);
}

// ---------- telas ----------
const corpoA=h=>{$('#a-corpo').innerHTML=h};
const pintarEspera=()=>{$('#a-cab').innerHTML='<h1>Abrindo o álbum</h1>';corpoA('')};
const pintarFalha=()=>{$('#a-cab').innerHTML='<h1>O álbum não abriu</h1>';corpoA('<div class="a-so"><p>Confira a internet deste aparelho. Se for a primeira vez, confira também o arquivo config.js.</p><button class="pil es" data-a="album-de-novo">Tentar de novo</button></div>')};
function pintarEntrar(){
  $('#a-cab').innerHTML='<h1>Entre para cuidar do álbum</h1>';
  corpoA('<form class="a-so" id="a-entrar"><p>Só a equipe precisa de conta. Os convidados entram direto pelo QR code.</p><label>E-mail<input name="email" type="email" autocomplete="username" required></label><label>Senha<input name="senha" type="password" autocomplete="current-password" required></label><button class="pil es">Entrar</button></form>');
  $('#a-entrar').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;try{await nuvem.entrar(f.email.value.trim(),f.senha.value);mostrarAlbum()}catch(x){b.disabled=false;/invalid|credential/i.test(x.message)?avisar('E-mail ou senha não conferem.',5000):semRede(x)}};
}
function pintarConvite(){
  $('#a-cab').innerHTML='<h1>Receba as fotos dos convidados</h1>';
  corpoA('<div class="a-so"><p>Eles apontam a câmera para um QR code e mandam as fotos, sem baixar nada. Você escolhe quais entram no carrossel.</p><button class="duo g" data-a="album-criar"><b>Abrir o álbum</b><i>'+IC.mais+'</i></button></div>');
}
const avisoDemo=()=>nuvem.demo?'<div class="a-demo"><span>Demonstração: só funciona neste navegador, até ligar o Supabase.</span><button data-a="album-simular">Simular convidados</button></div>':nuvem.soAqui()?'<div class="a-demo"><span>Publique o site antes do evento: este endereço só abre neste computador.</span></div>':'';
function pintarAlbum(){
  const n=novas().length,al=AL.al;
  $('#a-cab').innerHTML=`<h1 role="status">${!al.aberto?'O álbum está fechado':n?`${n} ${n>1?'fotos novas':'foto nova'} dos convidados`:AL.fs.length?'Tudo escolhido por aqui':'Mostre o código para os convidados'}</h1><div class="dir">${AL.fs.length?'<button class="pil li" data-a="album-convidar">'+IC.album+'Convidar</button>':''}${n>1?'<button class="pil li" data-a="album-todas">Aprovar todas</button>':''}</div>`;
  if(!AL.fs.length){corpoA(`<div class="a-qr">${cartaoQr()}</div>${avisoDemo()}`);return}
  const g=$('#a-grade'),rol=g?g.scrollTop:0,f=AL.fs.find(x=>x.id===AL.sel)||AL.fs[0],i=AL.fs.indexOf(f),atras=[1,2].map(k=>AL.fs[(i+k)%AL.fs.length]).filter(x=>x!==f);AL.sel=f.id;
  corpoA(`<div class="a-dois"><section class="a-uma"><div class="a-pilha" style="--r:${f.largura/f.altura}">${atras.map(x=>`<i style="background-image:url('${AL.url.get(x.id)}')"></i>`).join('')}<img alt="" src="${AL.url.get(f.id)}"></div>
    <div class="a-pe"><div><b></b><small>${haQuanto(f.criado)}</small></div><button class="pil li" data-a="album-fora" ${f.estado==='fora'?'disabled':''}>${f.estado==='fora'?'Ficou fora':'Deixar fora'}</button><button class="duo" data-a="album-aprovar" ${f.estado==='aprovada'?'disabled':''}><b>${f.estado==='aprovada'?'Aprovada':'Aprovar'}</b><i>${IC.certo}</i></button></div></section>
    <div id="a-grade">${AL.fs.map(x=>`<button class="a-mini ${x.estado}" data-foto="${x.id}" aria-pressed="${x===f}"><span style="background-image:url('${AL.url.get(x.id)}')">${x.estado==='aprovada'?'<u>'+IC.certo+'</u>':''}</span><small></small></button>`).join('')}</div></div>${avisoDemo()}`);
  $('.a-pe b').textContent=quemE(f);$$('#a-grade small').forEach((s,k)=>{const x=AL.fs[k];s.textContent=quemE(x)+(x.estado==='aprovada'?', aprovada':x.estado==='fora'?', fora':'')});
  $('#a-grade').scrollTop=rol;const m=$('#a-grade [aria-pressed=true]'),r=$('#a-grade');if(m&&r.scrollHeight>r.clientHeight){if(m.offsetTop<r.scrollTop)r.scrollTop=m.offsetTop-10;else if(m.offsetTop+m.offsetHeight>r.scrollTop+r.clientHeight)r.scrollTop=m.offsetTop+m.offsetHeight-r.clientHeight+10}
  const a=new Image();const prox=novas().find(x=>x!==f);if(prox)a.src=AL.url.get(prox.id);
}
const cartaoQr=()=>{const l=nuvem.link(AL.al.codigo);return`<a class="a-cod" href="${l}" target="_blank" rel="noopener" title="Abrir a página do convidado">${qrSvg(l)}</a><div><p>${AL.al.aberto?nuvem.demo?'É assim que o convite vai ficar. O código passa a abrir no celular dos convidados quando o Supabase estiver ligado e o site publicado.':'Quem aponta a câmera do celular já pode mandar as fotos. As que você aprovar vão para a aba Fotos.':'Ninguém consegue mandar fotos agora. As que já chegaram continuam aqui.'}</p><div class="linha"><button class="pil es" data-a="album-telao">Abrir no telão</button><button class="pil li" data-a="album-copiar">Copiar link</button><button class="pil li" data-a="album-baixar-qr">Baixar para imprimir</button></div><div class="a-fim"><button data-a="album-abrir-fechar">${AL.al.aberto?'Fechar o álbum':'Abrir de novo'}</button><button data-a="album-apagar">Apagar o álbum</button>${nuvem.demo?'':'<button data-a="album-sair">Sair da conta</button>'}</div></div>`};
function abrirConvite(){$('#convite-c').innerHTML=cartaoQr();$('#convidar').showModal()}
const refazConvite=()=>{if($('#convidar').open)$('#convite-c').innerHTML=cartaoQr();pintarAlbum()};

// folha para imprimir e pôr na mesa
async function folhaQr(){
  await letras;const c=tela(1240,1748),x=c.getContext('2d'),m=qr(nuvem.link(AL.al.codigo)),q=Math.floor(860/m.length),l=q*m.length,ox=(1240-l)/2,oy=560;
  x.fillStyle='#f5f6f2';x.fillRect(0,0,1240,1748);x.fillStyle='#1a211b';x.textAlign='center';x.letterSpacing='-7px';x.font='600 150px Switzer';x.fillText('Mande sua',620,240);x.fillText('foto daqui',620,390);
  m.forEach((r,j)=>r.forEach((b,i)=>{if(b)x.fillRect(ox+i*q,oy+j*q,q,q)}));x.letterSpacing='-1px';x.font='400 46px Switzer';x.fillText('Aponte a câmera do celular. Não precisa baixar nada.',620,oy+l+110,1100);x.font='600 46px Switzer';x.fillText(S.pj.nome||'Nosso encontro',620,oy+l+190,1100);return paraBlob(c,'image/png');
}
// convidados de mentira, só na demonstração
async function simular(b){
  b.disabled=true;b.textContent='Chegando';const n=['Marina Alves','Téo','Célia','Rafa','João','Bia','Caio','Lívia','Marina Alves'];
  try{await Promise.all(n.map(async(q,i)=>{const e=EXEMPLO[(i*3+AL.fs.length)%EXEMPLO.length];await nuvem.mandar(AL.al.codigo,q,await nuvem.reduzir(await e.pega()),e.hora)}))}catch(e){/album_fechado/.test(e.message)?avisar('Abra o álbum para receber fotos.'):semRede(e)}
  if(b.isConnected){b.disabled=false;b.textContent='Simular convidados'}
}
let _certo=0;
Object.assign(ACOES,{album(){ir('album')},'album-de-novo':mostrarAlbum,
  async 'album-criar'(b){b.disabled=true;try{await ligar(await nuvem.criar(S.pj.id,S.pj.nome||'Nosso encontro'))}catch(e){b.disabled=false;semRede(e)}},
  'album-convidar':abrirConvite,'album-todas'(){decidir(novas().map(f=>f.id),'aprovada')},'album-aprovar'(){decidir([AL.sel],'aprovada')},'album-fora'(){decidir([AL.sel],'fora')},
  'album-telao'(){window.open('telao.html#'+AL.al.id,'telao')},async 'album-copiar'(){const l=nuvem.link(AL.al.codigo);try{await navigator.clipboard.writeText(l);avisar('Link copiado')}catch(e){prompt('Copie o link do álbum',l)}},
  async 'album-baixar-qr'(){entregar(await folhaQr(),apelido(S.pj.nome||'album').replace(/\./g,'-')+'-qr.png')},'album-simular':simular,
  async 'album-abrir-fechar'(){const v=!AL.al.aberto;try{await nuvem.mudar(AL.al.id,{aberto:v});AL.al.aberto=v;refazConvite()}catch(e){semRede(e)}},
  async 'album-apagar'(b){if(Date.now()-_certo>4000){_certo=Date.now();b.textContent='Apagar as fotos dos convidados? Toque de novo';return}_certo=0;b.disabled=true;b.textContent='Apagando';try{await nuvem.apagar(AL.al.id);delete S.pj.album;salvar();largarAlbum();$('#convidar').close();mostrarAlbum();avisar('Álbum apagado. As fotos que você aprovou continuam no carrossel.',5000)}catch(e){b.disabled=false;b.textContent='Apagar o álbum';semRede(e)}},
  async 'album-sair'(){await nuvem.sair();largarAlbum();$('#convidar').close();mostrarAlbum()}});
$('#a-corpo').addEventListener('click',e=>{const m=e.target.closest('[data-foto]');if(m){AL.sel=m.dataset.foto;pintarAlbum();if(pequena())$('#a-corpo').scrollTo({top:0,behavior:'smooth'})}});
$('#a-abas').addEventListener('click',e=>{const b=e.target.closest('[data-aba]');if(b&&b.dataset.aba!=='fotos'){S.aba=b.dataset.aba;ir('editor')}});
addEventListener('keydown',e=>{
  if(document.body.dataset.tela!=='album'||!AL.fs.length||e.ctrlKey||e.metaKey||e.altKey||e.repeat||/INPUT/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase(),i=AL.fs.findIndex(f=>f.id===AL.sel),v={arrowright:1,arrowleft:-1,arrowdown:3,arrowup:-3}[k];
  if(v){e.preventDefault();AL.sel=AL.fs[Math.max(0,Math.min(AL.fs.length-1,i+v))].id;pintarAlbum()}else if(k==='a'){if(AL.fs[i].estado!=='aprovada')ACOES['album-aprovar']()}else if(k==='x'){if(AL.fs[i].estado!=='fora')ACOES['album-fora']()}else if(k==='escape')ir('editor');
});
