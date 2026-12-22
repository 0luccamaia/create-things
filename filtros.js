// Filtros do story: prontos e criados pela pessoa. Um filtro muda a cor da foto e pode levar uma moldura de texto.
'use strict';
S.filtros=[];
const PRONTOS=[{nome:'Original'},{nome:'Preto e branco',cor:-1,contraste:.18},{nome:'Papel',papel:1,desbota:.4,cor:-.2,calor:.12},{nome:'Sol',calor:.75,luz:.12,cor:.12,contraste:.05},{nome:'Frio',calor:-.6,luz:.04,cor:-.12,contraste:.1},{nome:'Filme',desbota:.6,grao:.75,calor:.3,cor:-.14,contraste:.12},{nome:'Pontos',ret:1},{nome:'Duas cores',duo:['#2a1a5e','#ffd3b8'],contraste:.15}].map((f,i)=>({id:'p'+i,...f}));
const mesmoFiltro=f=>(S.pj.filtro?S.pj.filtro.id:'p0')===f.id;
const fotoDoStory=()=>{const e=S.folhas&&S.folhas.map(f=>f.pj.els.find(e=>e.t==='foto')).find(Boolean);return e?S.fotos.get(e.foto):listaFotos()[0]};
function miniFiltro(c,f,fil){const x=c.getContext('2d'),e={t:'foto',id:'m',foto:f.id,x:0,y:0,w:100,h:c.height/c.width*100,fil};focar(e,f);const U=c.width/100;x.setTransform(U,0,0,U,0,0);desenharEl(x,e,S.pj,{...amb(),U});if(fil&&fil.moldura){desenharEl(x,{t:'quadro',id:'q',txt:fil.moldura.txt,c:fil.moldura.c,f:'Switzer',p:600,ls:.06,s:7,x:9,y:9,w:82,h:e.h-18},S.pj,{...amb(),U})}}
function pintarFiltros(){
  const b=$('#s-filtros'),f=fotoDoStory(),rol=b.scrollLeft;b.textContent='';if(!f)return;
  const n=document.createElement('button');n.className='fil novo';n.innerHTML=`<i>${IC.mais}</i><span>Criar filtro</span>`;n.onclick=()=>abrirFiltro();b.append(n);
  [...S.filtros].reverse().concat(PRONTOS).forEach(x=>{const d=document.createElement('button'),on=mesmoFiltro(x),meu=x.id[0]!=='p';d.className='fil';d.setAttribute('aria-pressed',on);const c=tela(112,144);miniFiltro(c,f,x.id==='p0'?null:x);const s=document.createElement('span');s.textContent=on&&meu?'Editar':x.nome;d.append(c,s);d.setAttribute('aria-label',on&&meu?'Editar '+x.nome:'Filtro '+x.nome);d.onclick=()=>on&&meu?abrirFiltro(x):usarFiltro(x);b.append(d)});b.scrollLeft=rol;
}
function usarFiltro(x){marcar();lembrar();if(x.id==='p0')delete S.pj.filtro;else S.pj.filtro=clone(x);marcar();S.folhas=folhas();pintarFiltros();pintarStory()}

// ---------- criar ou editar ----------
const REGUAS=[['luz','Luz',-1,1],['contraste','Contraste',-1,1],['cor','Cor',-1,1],['calor','Calor',-1,1],['desbota','Desbotado',0,1],['grao','Grão',0,1],['papel','Papel',0,1]];
let fil=null,_fq=0;
function abrirFiltro(x){
  fil={f:x?clone(x):{id:'m'+uid(),nome:'',...(S.pj.filtro&&S.pj.filtro.id[0]==='p'?{...clone(S.pj.filtro),id:'m'+uid(),nome:''}:{})},novo:!x,foto:fotoDoStory()};const f=fil.f,r=$('#fl-r');r.textContent='';$('#fl-h').textContent=x?'Editar filtro':'Criar filtro';$('#fl-apaga').hidden=!x;
  REGUAS.forEach(([k,n,a,b])=>{const l=document.createElement('label'),i=document.createElement('input');l.textContent=n;Object.assign(i,{type:'range',min:a,max:b,step:.02});i.value=f[k]||0;i.oninput=()=>{const v=+i.value;f[k]=Math.abs(v)<.04?0:v;verFiltro()};i.ondblclick=()=>{i.value=0;f[k]=0;verFiltro()};l.append(i);r.append(l)});
  const cs=(S.pj.tons||[]).filter(c=>c!=='#ffffff');$('#fl-duo').checked=!!f.duo;$('#fl-d1').value=f.duo?f.duo[0]:'#1f2a5c';$('#fl-d2').value=f.duo?f.duo[1]:'#ffd3b8';$('#fl-ret').checked=!!f.ret;$('#fl-txt').value=f.moldura?f.moldura.txt:'';$('#fl-mc').value=f.moldura?f.moldura.c:cs[0]||'#2f6bff';$('#fl-nome').value=f.nome;
  const c=$('#fl-fotos');c.textContent='';molduras().map(e=>S.fotos.get(e.foto)).filter((v,i,l)=>v&&l.indexOf(v)===i).slice(0,5).forEach(v=>{const b=document.createElement('button'),im=new Image();b.type='button';im.src=v.url;im.alt='';b.append(im);b.setAttribute('aria-label','Testar com outra foto');b.setAttribute('aria-pressed',v===fil.foto);b.onclick=()=>{fil.foto=v;[...c.children].forEach(q=>q.setAttribute('aria-pressed',q===b));verFiltro()};c.append(b)});
  $('#filtro').showModal();verFiltro();
}
function lerFiltro(){const f=fil.f;if($('#fl-duo').checked)f.duo=[$('#fl-d1').value,$('#fl-d2').value];else delete f.duo;f.ret=$('#fl-ret').checked?1:0;const t=$('#fl-txt').value.trim();if(t)f.moldura={txt:t,c:$('#fl-mc').value};else delete f.moldura;$('#fl-dc').hidden=!f.duo;$('[data-a="fl-png"]').hidden=!t;return f}
function verFiltro(){lerFiltro();if(_fq)return;_fq=requestAnimationFrame(()=>{_fq=0;const c=$('#fl-c');if(!c.clientHeight)return;c.width=Math.round(c.clientWidth*dpr());c.height=Math.round(c.clientHeight*dpr());folhaFiltro(c,fil.foto,fil.f)})}
function folhaFiltro(c,f,fl){const U=c.width/100,x=c.getContext('2d'),els=[];if(f){const e={id:'a',t:'foto',foto:f.id,x:0,y:0,w:100,h:SA,fil:fl};focar(e,f);els.push(e)}if(fl.moldura)els.push(quadroStory(fl.moldura));
  if(f)desenhar(x,{fundo:'#1a211b',els},{...amb(),U,x0:0,w:100});else{x.setTransform(U,0,0,U,0,0);els.forEach(e=>desenharEl(x,e,S.pj,{...amb(),U}))}}
const quadroStory=m=>({id:'b',t:'quadro',f:'Switzer',p:600,ls:.06,s:3.3,txt:m.txt,c:m.c,x:4,y:S_ALTO-3,w:92,h:S_BAIXO-S_ALTO+6,rot:0});
$('#fl-f').addEventListener('input',verFiltro);
$('#fl-f').addEventListener('submit',async ev=>{ev.preventDefault();const f=lerFiltro();f.nome=$('#fl-nome').value.trim()||'Meu filtro';const i=S.filtros.findIndex(x=>x.id===f.id);i<0?S.filtros.push(f):S.filtros[i]=f;await banco.por('pecas',[{id:f.id,tipo:'filtro',f}]).catch(()=>{});$('#filtro').close();usarFiltro(f);$('#s-filtros').scrollLeft=0;avisar(`${f.nome} aplicado nos stories`)});
Object.assign(ACOES,{
  async 'fl-apaga'(){const id=fil.f.id;S.filtros=S.filtros.filter(x=>x.id!==id);await banco.tirar('pecas',id).catch(()=>{});$('#filtro').close();if(S.pj.filtro&&S.pj.filtro.id===id)usarFiltro(PRONTOS[0]);else pintarFiltros();avisar('Filtro apagado')},
  async 'fl-png'(){await letras;const c=tela(1080,1920);folhaFiltro(c,null,lerFiltro());entregar(await paraBlob(c,'image/png'),'moldura-story.png');avisar('Moldura baixada, com o meio transparente. No Instagram, ponha por cima da foto como figurinha.',7000)}
});
