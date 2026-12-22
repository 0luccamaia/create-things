// Unir estilos: a pessoa toca nos quadros de que gostou, em qualquer estilo, e eles viram uma tira só.
'use strict';
// pj.mistura={partes:[{k:estilo,q:quadro,u:é o último}],cores:'uma'|'cada'}
ESTILOS.mistura={nome:'Minha mistura',cores:['#1a211b'],mix:true};
S.unindo=null;
Object.assign(IC,{unir:traco('<rect x="3.500" y="6" width="8" height="12" rx="2"/><rect x="12.500" y="6" width="8" height="12" rx="2"/><path d="M8 3v0M16 21v0"/>')});
const temMistura=()=>!!(S.pj&&S.pj.mistura&&!S.pj.mistura.fora&&S.pj.mistura.partes.length);
const fonteDe=(base,k,sem,sel)=>{const b={...base,els:[],estilo:k};['paleta','cor0','fundoMeu','fontes','mistura','filtro','tons','textura'].forEach(x=>delete b[x]);return montar(b,k,sem,fotosPara(k,sel))};

// ---------- tirar um trecho de uma tira pronta ----------
// linha quebrada, só a parte entre A e B
function podar(P,A,B){
  const out=[],em=(p,q,X)=>[X,p[1]+(q[1]-p[1])*(X-p[0])/(q[0]-p[0])],dentro=p=>p[0]>=A&&p[0]<=B;
  P.forEach((p,i)=>{const a=P[i-1];if(a){const c=[A,B].filter(X=>(a[0]-X)*(p[0]-X)<0).sort((x,y)=>(x-y)*(p[0]>a[0]?1:-1));c.forEach(X=>out.push(em(a,p,X)))}if(dentro(p))out.push(p)});return out;
}
function extrair(src,a,b){
  const A=a*100,B=b*100+100,L=B-A,out=[],foi={},margem=e=>e.r||e.k==='placa'?4:0;
  // reta e sem giro pode ser cortada na borda; o resto entra inteiro quando o meio está no trecho
  const cortar=e=>{const x0=e.x<A-.5?A+margem(e):e.x,x1=e.x+e.w>B+.5?B-margem(e):e.x+e.w;if(x1-x0<Math.min(12,e.w*.9))return false;e.x=x0;e.w=x1-x0;return true};
  for(const o of src.els){
    const e=clone(o),c=caixa(e),m=c.x+c.w/2;if(e.meu)continue;
    if(e.t==='fita'){const P=podar(e.g.map(p=>[e.x+p[0]*e.w,e.y+p[1]*e.h]),A,B);if(P.length<2)continue;const k=e.s*1.4,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);e.x=Math.min(...xs)-k;e.y=Math.min(...ys)-k;e.w=Math.max(...xs)+k-e.x;e.h=Math.max(...ys)+k-e.y;e.g=P.map(p=>[(p[0]-e.x)/e.w,(p[1]-e.y)/e.h])}
    else if(e.t==='txt'){
      const lg=Math.max(1,...linhasDe(e)),x=c.x+recuo(e,lg);
      if(e.repete||(e.linha&&lg>130)){if(x+lg<A+8||x>B-8)continue;delete e.repete;e.x=A+5;e.w=L-10;e.cabe=L-14}
      else{const meio=x+lg/2;if(meio<A||meio>=B)continue;
        if(!e.rot){if(lg>L-8){e.s*=(L-8)/lg;if(e.cabe)e.cabe=L-8}const l2=Math.min(lg,L-8),x2=preso(x,A+4,B-4-l2);if(e.al)e.x+=x2-x;else{e.x=x2;e.w=Math.max(l2+.5,Math.min(e.w,B-3-x2));if(!e.linha&&!e.auto)e.auto={linhas:compor(o).l.length}}}}}
    else if(e.t==='forma'&&e.k==='janela'&&c.w>L+1){if(!cortar(e))continue;e.x=Math.max(A,e.x);e.ab=(e.ab||[]).map(([s,de,ate,h])=>[s,(preso(c.x+de*c.w,A,B)-e.x)/e.w,(preso(c.x+ate*c.w,A,B)-e.x)/e.w,h]).filter(q=>(q[2]-q[1])*e.w>12)}
    else{const reta=!e.rot&&((e.t==='foto'&&!e.m&&!e.forma&&!e.per&&!(e.ef&&e.ef.fundo))||(e.t==='forma'&&['caixa','placa'].includes(e.k)))||(e.t==='quadro'&&e.k!=='circulo');
      if(reta){if(c.x+c.w<=A+.5||c.x>=B-.5||!cortar(e))continue;if(e.t==='foto'&&S.fotos.has(e.foto)&&Math.abs(e.w-c.w)>1)focar(e,S.fotos.get(e.foto))}
      else{if(m<A||m>=B)continue;if(c.w>L+14){if(e.t==='trac'||e.t==='forma'){e.x=A;e.w=L}}else e.x+=Math.max(0,A-10-c.x)-Math.max(0,c.x+c.w-B-10)}}
    foi[o.id]=e.id=uid();e.x-=A;out.push(e)}
  out.forEach(e=>{if(e.de)foi[e.de]?e.de=foi[e.de]:delete e.de});return out;
}

// ---------- montar ----------
function montarMistura(base,semente,sel,feitas={}){
  const M=base.mistura,pj={nome:'',perfil:'',textos:{},legendas:{},...base,estilo:'mistura',semente,capa:sel[0]&&sel[0].id},pal=base.paleta,meuFundo=base.estilo==='mistura'&&base.fundoMeu,r=sorteio(semente*7919+M.partes.length*31+5);
  delete pj.paleta;delete pj.cor0;delete pj.tons;delete pj.textura;if(!meuFundo)delete pj.fundoMeu;
  const de=k=>feitas[k]||(feitas[k]=fonteDe(base,k,semente,sel)),partes=M.partes.filter(p=>ESTILOS[p.k]&&!ESTILOS[p.k].mix).slice(0,20);
  // quadros seguidos do mesmo estilo entram juntos, para a foto que passa de um para o outro não ser cortada
  const tr=[];partes.forEach(p=>{const n=de(p.k).n,q=p.u?n-1:Math.min(p.q,Math.max(0,n-(p.q?2:1))),u=tr[tr.length-1];if(u&&u.k===p.k&&u.b+1===q)u.b=q;else tr.push({k:p.k,a:q,b:q})});
  const srcs=tr.map(t=>clone(de(t.k))),prim=srcs[0],comTons=srcs.find(s=>s.tons),bons=[...new Set([...(prim.tons||[]),...((comTons||{}).tons||[]),...TONS0])].filter(c=>contr(c,prim.fundo)>1.3).slice(0,3);
  pj.fundo=prim.fundo;pj.tons=prim.tons&&(M.cores==='cada'||prim.tons.every(c=>contr(c,prim.fundo)>1.3))?prim.tons:bons;if(prim.textura)pj.textura=prim.textura;
  const uma=M.cores!=='cada',cinco={id:'mist',nome:'',c:[pj.fundo,...pj.tons,LETRA(pj.fundo)]};
  let x=0;const els=[];tr.forEach((t,i)=>{const s=srcs[i];
    if(uma){if(t.k!==tr[0].k)pintarPaleta(s,cinco);fixarPaleta(s)}
    else s.els.forEach(e=>camposCor(e).forEach(k=>{const v=lerCor(e,k),g=e.co&&e.co[k];if(g){e.co={...e.co,[k]:[g[0],v,v]};return}const j=[s.fundo,...(s.tons||[])].findIndex(c=>c.toLowerCase()===v.toLowerCase());if(j>=0)e.co={...e.co,[k]:['@'+j,v,v]}}));
    const p=extrair(s,t.a,t.b),n=t.b-t.a+1;
    if(!uma&&s.fundo!==pj.fundo)for(let q=0;q<n;q++)els.push({id:uid(),t:'forma',k:'caixa',x:x+q*100,y:0,w:100+(q<n-1?.4:0),h:125,c:s.fundo,rot:0,r:0,fd:1,co:{c:['@0',s.fundo,s.fundo]}});
    p.forEach(e=>{e.x+=x;if(e.gr)e.gr+='_'+i;if(e.chave)e.ch0=e.chave,e.chave+='_u'+i;els.push(e)});x+=n*100});
  pj.n=Math.max(1,Math.round(x/100));
  // um título e um fim que valem para a tira inteira; os outros viram texto comum
  const um=(c,l)=>{if(l[0]){l[0].chave=c;if(c!=='titulo'&&pj.textos[c]!=null)l[0].txt=pj.textos[c]}},com=c=>els.filter(e=>e.ch0===c);um('titulo',com('titulo'));um('fim',com('fim').reverse());um('ficha',com('ficha'));
  const tira=new Set(com('ficha').slice(1));let o=els.filter(e=>!tira.has(e));if(!com('titulo').length)o=o.filter(e=>e.ch0!=='ficha');
  // cada foto uma vez só: a repetida dá lugar à mais parecida em formato entre as que sobraram
  const mold=o.filter(e=>e.t==='foto').sort((a,b)=>meioX(a)-meioX(b)),uso=new Set(),falta=[];mold.forEach(e=>uso.has(e.foto)?falta.push(e):uso.add(e.foto));
  const livres=[...sel,...listaFotos().filter(f=>!sel.includes(f))].filter(f=>!uso.has(f.id));
  falta.forEach(e=>{const j=janela(e),ar=j.w/j.h,no=livres.slice(0,Math.max(4,falta.length)),f=no.sort((a,b)=>Math.abs(Math.log(a.w/a.h/ar))-Math.abs(Math.log(b.w/b.h/ar)))[0];if(!f)return;livres.splice(livres.indexOf(f),1);const antes=momento(S.fotos.get(e.foto));e.foto=f.id;if(e.ef&&e.ef.fundo&&f.rec&&f.rec.cob<.025){e.ef={...e.ef};delete e.ef.fundo}focar(e,f);if(e.m)e.leg=pj.legendas[f.id]??momento(f);
    o.forEach(t=>{if(t.t==='txt'&&t.de===e.id&&antes&&plano(t.txt)===antes)t.txt=momento(f)?(/\n/.test(t.txt)?momento(f).replace(', ',',\n'):momento(f)):FALAS[Math.floor(r()*FALAS.length)]})});
  // frase solta também não se repete
  const ditas=new Set(),chaveF=t=>FALAS.find(f=>f.toLowerCase()===plano(t.txt).toLowerCase());o.forEach(t=>{if(t.t!=='txt')return;const f=chaveF(t);if(!f)return;if(ditas.has(f)){const n=FALAS.find(g=>!ditas.has(g)&&Math.abs(g.length-f.length)<5)||FALAS.find(g=>!ditas.has(g));if(n){t.txt=n;ditas.add(n);if(!t.auto&&!t.cabe&&t.linha){const l=largura(t,letrasDe(t))*t.s;if(l>t.w)t.s*=t.w/l}}}else ditas.add(f)});
  o.forEach(e=>{if(e.chave&&e.chave!=='titulo'&&e.chave!=='ficha'&&pj.textos[e.chave]!=null)e.txt=pj.textos[e.chave];delete e.ch0;if(base.estilo==='mistura'&&pj.fontes&&e.chave&&pj.fontes[e.chave])Object.assign(e,pj.fontes[e.chave])});
  const meus=(base.els||[]).filter(e=>e.meu).map(e=>({...e,x:Math.min(e.x,pj.n*100-Math.min(e.w,60))}));pj.els=[...o,...meus];
  lerBem(pj);
  if(pj.els.some(e=>e.chave==='titulo'))porFicha(pj);
  ESTILOS.mistura.cores=[pj.fundo];const f0=pj.fundo,t0=pj.tons;
  if(meuFundo){pj.fundo=meuFundo;acertarLetras(pj)}
  if(pal){pj.cor0={fundo:f0,tons:t0};pintarPaleta(pj,pal);if(meuFundo){pj.fundo=pj.fundoMeu=meuFundo;acertarLetras(pj)}}
  return pj;
}

// ---------- mistura sorteada ----------
// onde a tira pode ser separada sem cortar foto nem texto
function pedacos(pj){const c=[0];for(let i=1;i<pj.n;i++)if(!pj.els.some(e=>!e.repete&&cruza(e,i*100)&&caixa(e).w<200))c.push(i);c.push(pj.n);return c.slice(0,-1).map((a,i)=>[a,c[i+1]-1])}
function sortearMistura(feitas,alvo){
  const l=estilosVisiveis().filter(k=>!ESTILOS[k].mix).sort(()=>Math.random()-.5),ped=k=>pedacos(feitas(k)),partes=[],junta=(k,[a,b])=>{for(let q=a;q<=b;q++)partes.push({k,q,...(q===feitas(k).n-1?{u:1}:{})})},curto=(p,m)=>p.filter(([a,b])=>b-a<m);
  const i=l.findIndex(k=>curto(ped(k).slice(0,1),2).length),A=l.splice(Math.max(0,i),1)[0];junta(A,ped(A)[0]);
  const j=l.findIndex(k=>{const p=ped(k);return p.length>1&&curto(p.slice(-1),2).length}),Z=j<0?null:l.splice(j,1)[0],pz=Z&&ped(Z).pop(),fimN=pz?pz[1]-pz[0]+1:0;
  let v=0;while(partes.length+fimN<alvo&&v++<30&&l.length){const k=l[v%l.length],p=curto(ped(k).slice(1,-1),Math.min(3,alvo-partes.length-fimN+1)).filter(([a])=>!partes.some(x=>x.k===k&&x.q===a));if(p.length)junta(k,p[Math.floor(Math.random()*p.length)])}
  if(Z)junta(Z,pz);return partes;
}

// ---------- tela ----------
let _feitas={},_mx=null;
const feita=k=>_feitas[k]||(_feitas[k]=fonteDe(S.pj,k,S.unindo.s,S.unindo.sel));
function abrirUnir(){
  const m=temMistura()?S.pj.mistura:null,vis=estilosVisiveis();S.unindo={partes:m?m.partes.filter(p=>vis.includes(p.k)).map(p=>({...p})):[],cores:m?m.cores:'uma',s:S.pj.semente||0,sel:fotosEmUso()};_feitas={};
  // o último quadro pode ter mudado de número, se a quantidade de fotos mudou
  S.unindo.partes.forEach(p=>{const n=feita(p.k).n;p.q=p.u?n-1:Math.min(p.q,n-1)});modoExcluir(false);$('#editor').classList.add('unindo');pintarUnir()
}
function fecharUnir(){S.unindo=null;_feitas={};_mx=null;$('#editor').classList.remove('unindo')}
function pintarUnir(){
  const c=$('#corpo'),L=estilosVisiveis().filter(k=>!ESTILOS[k].mix);
  c.innerHTML=`<div class="unir"><div class="un-topo"><div class="un-cab"><h2 id="un-h"></h2><div class="chave" role="group" aria-label="Cores"><button data-a="un-cor" data-m="uma">Mesmas cores</button><button data-a="un-cor" data-m="cada">Cores de cada estilo</button></div><button class="pil li" data-a="un-sorte">${IC.troca||''}Montar por mim</button><button class="pil li" data-a="un-sair">Cancelar</button><button class="duo" data-a="un-usar"><b>Usar mistura</b><i>${IC.certo}</i></button></div><div id="un-tira"></div></div><div class="un-lista">${L.map(k=>`<section><h3>${esc(ESTILOS[k].nome)}</h3><div class="un-f" data-k="${k}"><div><canvas></canvas></div></div></section>`).join('')}</div></div>`;
  const alt=pequena()?118:152;c.querySelectorAll('.un-f').forEach(d=>{const k=d.dataset.k,pj=feita(k),b=d.firstChild,W=pj.n*100*alt/125;tiraEm(b.firstChild,pj,W);b.style.width=W+'px';b.insertAdjacentHTML('beforeend',cortesEm(pj.n,alt/125,0)+Array.from({length:pj.n},(_,q)=>`<button data-un="${k}" data-q="${q}" style="left:${q/pj.n*100}%;width:${100/pj.n}%"><u></u></button>`).join(''))});
  marcarUnir();
}
function marcarUnir(){
  const U=S.unindo,n=U.partes.length;$$('#corpo [data-un]').forEach(b=>{const i=U.partes.findIndex(p=>p.k===b.dataset.un&&p.q===+b.dataset.q);b.setAttribute('aria-pressed',i>=0);b.setAttribute('aria-label',`Quadro ${+b.dataset.q+1} de ${ESTILOS[b.dataset.un].nome}`);b.firstChild.textContent=i>=0?i+1:''});
  $$('#corpo [data-a="un-cor"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===U.cores));$('#corpo [data-a="un-usar"]').disabled=!n;$('#un-h').textContent=n?`${n} ${n>1?'quadros':'quadro'} na mistura`:'Toque nos quadros de que você gosta';
  const t=$('#un-tira');t.classList.toggle('vazia',!n);if(!n){_mx=null;t.innerHTML='<p>Eles entram aqui, na ordem em que você tocar. Pode juntar quantos estilos quiser.</p>';return}
  _mx=montarMistura({...S.pj,mistura:{partes:U.partes,cores:U.cores}},U.s,U.sel,_feitas);if(!t.querySelector('canvas'))t.innerHTML='<div><canvas></canvas><span></span></div>';
  const m=pequena()?84:118,cs=getComputedStyle(t),W=Math.min(t.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),n*m*.8);tiraEm(t.querySelector('canvas'),_mx,W);t.firstChild.style.width=W+'px';
  t.querySelector('span').innerHTML=cortesEm(n,W/n/100,0)+U.partes.map((p,i)=>`<button data-ui="${i}" style="left:${i/n*100}%;width:${100/n}%" aria-label="Quadro ${i+1}, ${esc(ESTILOS[p.k].nome)}. Toque para tirar, arraste para mudar de lugar"><i>${IC.x}</i></button>`).join('');
}
$('#corpo').addEventListener('click',e=>{const b=e.target.closest('[data-un]');if(!b||!S.unindo)return;const l=S.unindo.partes,k=b.dataset.un,q=+b.dataset.q,i=l.findIndex(p=>p.k===k&&p.q===q);if(i>=0)l.splice(i,1);else{if(l.length>=20)return avisar('O Instagram aceita até 20 quadros.');l.push({k,q,...(q===feita(k).n-1?{u:1}:{})})}marcarUnir();if(i<0)$('#un-tira').scrollLeft=1e5});
$('#corpo').addEventListener('pointerdown',ev=>{const b=ev.target.closest('[data-ui]');if(!b||!S.unindo||ev.button)return;const l=S.unindo.partes;let i=+b.dataset.ui;
  arrasto(ev,{limiar:ev.pointerType==='touch'?10:6,mover(dx,dy,p){const r=$('#un-tira span').getBoundingClientRect(),q=preso(Math.floor((p.clientX-r.left)/r.width*l.length),0,l.length-1);if(q!==i){l.splice(q,0,...l.splice(i,1));i=q;marcarUnir()}const o=$(`#un-tira [data-ui="${i}"]`);$$('#un-tira [data-ui]').forEach(x=>x.classList.toggle('indo',x===o))},soltar(m){if(!m){l.splice(i,1);marcarUnir()}else $$('#un-tira .indo').forEach(x=>x.classList.remove('indo'))},cancelar(){}})});
$('#corpo').addEventListener('keydown',e=>{const b=e.target.closest('[data-ui]'),d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!b||!S.unindo)return;const l=S.unindo.partes,i=+b.dataset.ui;if(d&&l[i+d]){e.preventDefault();e.stopPropagation();l.splice(i+d,0,...l.splice(i,1));marcarUnir();$(`#un-tira [data-ui="${i+d}"]`).focus()}else if(['Enter',' ','Delete','Backspace'].includes(e.key)){e.preventDefault();e.stopPropagation();l.splice(i,1);marcarUnir()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.unindo&&!document.querySelector('dialog[open]'))ACOES['un-sair']()});
Object.assign(ACOES,{
  unir(){abrirUnir()},'un-sair'(){fecharUnir();pintarPasta()},'un-cor'(b){S.unindo.cores=b.dataset.m;marcarUnir()},
  'un-sorte'(){S.unindo.partes=sortearMistura(feita,preso(S.unindo.sel.length,4,8));marcarUnir()},
  'un-usar'(){if(!_mx)return;const pj=_mx;fecharUnir();marcar();lembrar();S.pj=pj;marcar();S.zoom=1;porAba('fotos');medir();pintarTudo();avisar('Mistura pronta. Tudo nela pode ser mexido.')}
});
