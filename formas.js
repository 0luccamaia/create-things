// Criar formas arrastando, arredondar, desenhar à mão, juntar elementos e o menu "Mais".
'use strict';
Object.assign(IC,{
  ajuste:traco('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  pts:traco('<path stroke-width="3" d="M6 12h.01M12 12h.01M18 12h.01"/>'),
  formas:traco('<rect x="3.500" y="9.500" width="11" height="11" rx="2.500"/><path d="M9.500 6.500a5.500 5.500 0 1 1 8 7.500"/>'),
  caneta:traco('<path d="M4 20l1.200-4.800L16 4.400a2 2 0 0 1 2.800 0l.8.800a2 2 0 0 1 0 2.800L8.800 18.800ZM14 6.500l3.500 3.500"/>'),
  riscoSeta:traco('<path d="M4 18C6 9 12 8 19 9M14.500 4.500 19.500 9l-4.500 5"/>'),
  marcador:traco('<path d="M8 14 15.500 4.500l4.500 3.500L12.500 17.500 8.500 18ZM4 21h9"/>'),
  borracha:traco('<path d="M8.500 19.500 4 15a1.800 1.800 0 0 1 0-2.500L12.500 4a1.800 1.800 0 0 1 2.500 0l5 5a1.800 1.800 0 0 1 0 2.500l-8 8ZM8.500 8l7.500 7.500M8.500 19.500H20"/>'),
  alE:traco('<path d="M4 6h16M4 12h10M4 18h13"/>'),alC:traco('<path d="M4 6h16M7 12h10M5.500 18h13"/>'),alD:traco('<path d="M4 6h16M10 12h10M7 18h13"/>'),
  frente:traco('<rect x="4" y="4" width="11" height="11" rx="2.500" fill="currentColor"/><path d="M18.500 9v7a2.500 2.500 0 0 1-2.500 2.500H9"/>'),
  tras:traco('<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M5.500 15V8A2.500 2.500 0 0 1 8 5.500h7"/>'),
  centro:traco('<path d="M12 3v18M7 8h10v8H7Z"/>'),junta:traco('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9Z"/>')
});
const corViva=()=>(S.pj.tons||[]).find(c=>contraste(lumi(c),lumi(S.pj.fundo))>1.7)||corTexto();
const riscando=()=>S.modo==='desenhar'||S.modo==='criar';

// ---------- onde cada elemento vazado pode ser tocado ----------
// num traço, numa moldura ou numa fita só a parte pintada responde; o miolo deixa passar para o que está atrás
function vazado(e){
  const f=(d,l)=>`<svg viewBox="0 0 ${e.w} ${e.h}" preserveAspectRatio="none"><path d="${d}" stroke-width="${Math.max(l,18/S.U)}"/></svg>`,cx=(l)=>`M${l} ${l}H${e.w-l}V${e.h-l}H${l}Z`;
  if(e.t==='des')return f(e.g.map(l=>{let d='';for(let i=0;i<l.length;i+=2)d+=(i?'L':'M')+(l[i]/1e4*e.w).toFixed(2)+' '+(l[i+1]/1e4*e.h).toFixed(2);return l.length<5?d+'l.01 0':d}).join(''),e.l);
  if(e.t==='fita')return f('M'+e.g.map(p=>(p[0]*e.w).toFixed(2)+' '+(p[1]*e.h).toFixed(2)).join('L'),e.s*2);
  if(e.t==='quadro'&&e.k!=='circulo')return f(cx(e.s*.87),e.s*1.75);
  if(e.t==='quadro'||(e.t==='forma'&&e.l&&e.k==='circulo')){const m=e.t==='quadro'?e.s*.95:0,a=e.w/2-m,b=e.h/2-m;return f(`M${m} ${e.h/2}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,e.t==='quadro'?e.s*1.9:e.l)}
  if(e.t==='forma'&&e.k==='janela'){const g=e.g||5;return f(cx(g/2)+(e.ab||[]).map(([l,a,z,k])=>{const y=l==='t'?g+k*e.h/2:e.h-g-k*e.h/2;return`M${a*e.w+4} ${y}H${z*e.w-4}`}).join(''),g)}
  if(e.t==='forma'&&e.l&&Math.min(e.w,e.h)>8)return f(cx(0),e.l);
  return'';
}

// ---------- formas ----------
// nome, largura, altura e canto (fração do menor lado)
const TIPOS={caixa:['Retângulo',44,30,0],circulo:['Círculo',34,34],pilula:['Pílula',46,16],placa:['Placa',46,28,.05],macio:['Bloco macio',42,40,.2],pasta:['Pasta',52,42,.1],janela:['Moldura',84,105,.08],balao:['Balão',44,34,.16],flecha:['Flecha',40,28,.05],seta:['Etiqueta',46,16,0],triangulo:['Triângulo',36,32,.06],losango:['Losango',34,34,.12],hexagono:['Hexágono',38,34,.12],bolha:['Bolha',38,36],coracao:['Coração',34,32],lacre:['Lacre',32,32],estrela:['Estrela',30,30,0],flor:['Flor',36,36],petala:['Pétalas',44,44],selo:['Selo',44,54],arco:['Arco',36,46,.05],aspas:['Aspas',36,30],folhaE:['Folha',34,46,.03],aro:['Aro',40,40],fio:['Fio',60,.5]};
PECAS_F.splice(0,PECAS_F.length,...Object.entries(TIPOS).map(([k,[n,w,h]])=>[k,n,w,h]));
// as que podem esticar para um lado só; as outras crescem por igual. Shift inverte.
const ESTICA=new Set(['caixa','pilula','placa','macio','macioB','pasta','janela','balao','flecha','seta','triangulo','selo','arco','folhaE','folhaD','losango','hexagono']);
function vestirForma(k,w,h,o={}){
  const T=TIPOS[k]||[],e={t:'forma',k:k==='aro'?'circulo':k==='fio'?'caixa':k,c:o.c||corViva(),w,h,rot:0};if(T[3])e.r=T[3]*Math.min(w,h);if(k==='janela')e.g=Math.max(1.5,Math.min(w,h)*.055);if(k==='aro')e.l=.6;else if(o.vazada&&k!=='janela')e.l=o.l||1.2;return e;
}
novaForma=k=>{const[,w,h]=TIPOS[k],x=meioVisivel();porMeu({...vestirForma(k,w,h,k==='fio'?{c:corTexto()}:{}),x:x-w/2,y:62-h/2})};
S.nova={k:'caixa',c:null,vazada:false};
function criarForma(ev){
  const[x0,y0]=pontoTira(ev),N=S.nova;let e=null;
  const por=(x,y,w,h)=>{const n=vestirForma(N.k,w,h,{c:N.c||corViva(),vazada:N.vazada});if(!e){marcar();lembrar();e={id:uid(),meu:true,...n};S.pj.els.push(e)}Object.assign(e,n,{x,y})};
  arrasto(ev,{limiar:4,mover(dx,dy,p){let[x,y]=pontoTira(p);const f=7/S.U,mx=encaixar([x],alvosX(),f),my=encaixar([y],[0,8,62.5,117,125],f);if(mx)x+=mx.d;if(my)y+=my.d;let w=x-x0,h=y-y0;if(ESTICA.has(N.k)===!!p.shiftKey){const q=Math.max(Math.abs(w),Math.abs(h)),k=TIPOS[N.k];w=(w<0?-1:1)*q;h=(h<0?-1:1)*q*k[2]/k[1]}
      por(w<0?x0+w:x0,h<0?y0+h:y0,Math.max(1,Math.abs(w)),Math.max(.5,Math.abs(h)));guias(mx?[mx.a]:[],my?[my.a]:[]);pedir()},
    soltar(m){guias();if(!m||e.w*e.h<4){const[,w,h]=TIPOS[N.k];por(x0-w/2,y0-h/2,w,h)}S.modo=null;S.sel=e.id;marcar();pintarTudo();pintarPasta()},
    cancelar(){guias();if(e){S.pj.els=S.pj.els.filter(x=>x!==e);marcar();pedir()}}});
}

// ---------- desenho à mão ----------
S.lapis={k:'caneta',c:null,l:1.6};S.risco=null;
const LAPIS=[['caneta','Caneta','caneta'],['seta','Seta','riscoSeta'],['marca','Marca-texto','marcador'],['borracha','Borracha','borracha']];
const pontoTira=p=>{const r=$('#fita').getBoundingClientRect();return[(p.clientX-r.left)/S.U,(p.clientY-r.top)/S.U]};
const riscosDe=e=>e.g.map(l=>l.map((v,i)=>i%2?e.y+v/1e4*e.h:e.x+v/1e4*e.w));
function vestirRisco(e,ls){
  const m=e.l/2+(e.k==='seta'?e.l*1.6+1:0);let a=1e9,b=1e9,c=-1e9,d=-1e9;ls.forEach(l=>l.forEach((v,i)=>{if(i%2){b=Math.min(b,v);d=Math.max(d,v)}else{a=Math.min(a,v);c=Math.max(c,v)}}));
  e.x=a-m;e.y=b-m;e.w=c-a+2*m;e.h=d-b+2*m;e.g=ls.map(l=>l.map((v,i)=>Math.round((i%2?(v-e.y)/e.h:(v-e.x)/e.w)*1e4)));return e;
}
// tira os pontos que não mudam o desenho
function enxugar(p,t){
  if(p.length<3)return p;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);let m=0,k=0;
  for(let i=1;i<p.length-1;i++){const d=L<1e-6?Math.hypot(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((p[i][0]-a[0])*dy-(p[i][1]-a[1])*dx)/L;if(d>m){m=d;k=i}}
  return m<=t?[a,b]:[...enxugar(p.slice(0,k+1),t).slice(0,-1),...enxugar(p.slice(k),t)];
}
function porRisco(pts){
  const L=S.lapis,c=L.c||corViva(),l=L.k==='marca'?L.l*3.4:L.l,q=enxugar(pts,.16),linha=q.length<2?[...q[0],...q[0]]:q.flat();
  marcar();lembrar();const u=S.risco&&pega(S.risco),perto=u&&u.t==='des'&&!u.rot&&u.k===L.k&&u.c===c&&u.l===l&&L.k!=='marca'&&linha.some((v,i)=>i%2===0&&v>u.x-9&&v<u.x+u.w+9&&linha[i+1]>u.y-9&&linha[i+1]<u.y+u.h+9);
  if(perto)vestirRisco(u,[...riscosDe(u),linha]);else{const e=vestirRisco({id:uid(),t:'des',meu:true,k:L.k,c,l,rot:0},[linha]);S.pj.els.push(e);S.risco=e.id}
  marcar();pintarAlcas();pintarBarra();pedir();
}
function riscar(ev){
  const L=S.lapis,pts=[pontoTira(ev)],id=ev.pointerId,U=S.U,s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');
  s.setAttribute('class','rascunho');p.setAttribute('stroke',L.c||corViva());p.setAttribute('stroke-width',(L.k==='marca'?L.l*3.4:L.l)*U);if(L.k==='marca')p.setAttribute('opacity','.5');s.append(p);$('#camada').append(s);
  const ver=()=>p.setAttribute('d','M'+pts.map(q=>(q[0]*U).toFixed(1)+' '+(q[1]*U).toFixed(1)).join('L')+(pts.length<2?'l.01 0':''));ver();
  const mv=e=>{if(e.pointerId!==id)return;e.preventDefault();const l=e.getCoalescedEvents?e.getCoalescedEvents():[];if(e.shiftKey){pts.length=1;pts.push(pontoTira(e))}else(l.length?l:[e]).forEach(o=>{const q=pontoTira(o),u=pts[pts.length-1];if(Math.hypot(q[0]-u[0],q[1]-u[1])*U>1.6)pts.push(q)});ver()},
    fim=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);s.remove();if(e.type==='pointerup'&&S.modo==='desenhar')porRisco(pts)};
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',fim);addEventListener('pointercancel',fim);
}
const longeDoSegmento=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
function borracha(ev){
  const id=ev.pointerId;marcar();lembrar();
  const passa=p=>{const q=pontoTira(p);let foi=false;[...S.pj.els].forEach(e=>{if(e.t!=='des')return;const g=-(e.rot||0)*Math.PI/180,cx=e.x+e.w/2,cy=e.y+e.h/2,X=q[0]-cx,Y=q[1]-cy,k=[cx+X*Math.cos(g)-Y*Math.sin(g),cy+X*Math.sin(g)+Y*Math.cos(g)],ls=riscosDe(e),fica=ls.filter(l=>{for(let i=0;i<l.length-2;i+=2)if(longeDoSegmento(k,[l[i],l[i+1]],[l[i+2],l[i+3]])<e.l/2+9/S.U)return false;return true});
      if(fica.length===ls.length)return;foi=true;if(!fica.length)S.pj.els=S.pj.els.filter(o=>o!==e);else if(e.rot)e.g=e.g.filter((_,i)=>fica.includes(ls[i]));else vestirRisco(e,fica)});if(foi)pedir()},
    mv=e=>{if(e.pointerId===id){e.preventDefault();passa(e)}},fim=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',fim);removeEventListener('pointercancel',fim);marcar();pintarAlcas();pintarBarra()};
  passa(ev);addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',fim);addEventListener('pointercancel',fim);
}
$('#camada').addEventListener('pointerdown',ev=>{if(!riscando())return;ev.stopImmediatePropagation();if(ev.button)return;ev.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();S.modo==='criar'?criarForma(ev):S.lapis.k==='borracha'?borracha(ev):riscar(ev)},true);
$('#pasta').addEventListener('pointerdown',()=>{if(riscando())escolherEl(null)},true);

// ---------- a barra enquanto desenha ou cria ----------
function barraLivre(b){
  const cria=S.modo==='criar',o=cria?S.nova:S.lapis,at=(o.c||corViva()).toLowerCase(),l=paleta().slice(0,cria?5:7),rol=b.dataset.livre===S.modo?b.scrollLeft:0;b.dataset.livre=S.modo;
  const q=(k,n,i)=>`<button class="q" data-lk="${k}" aria-pressed="${o.k===k}" aria-label="${n}" title="${n}">${i}</button>`;
  b.innerHTML=(cria?'<span class="t so-largo">Arraste no carrossel</span>'+Object.entries(TIPOS).filter(([k])=>['caixa','circulo','pilula','placa','macio','janela','balao','flecha','triangulo','bolha','coracao','estrela','lacre'].includes(k)).map(([k,[n]])=>q(k,n,'<canvas></canvas>')).join(''):LAPIS.map(([k,n,i])=>q(k,n,IC[i])).join(''))+'<hr>'
    +(o.k==='borracha'?'<span class="t">Passe por cima do traço</span>':l.map(c=>`<button class="cor" data-lc="${c}" aria-label="Cor ${c}" aria-pressed="${at===c}"><i style="background:${c}"></i></button>`).join('')+`<label class="cor mais-cor" title="Outra cor"><i ${l.includes(at)?'':`style="background:${at};outline:3px solid var(--lilas);outline-offset:2px"`}></i><input type="color" id="cor-risco" value="${at}" aria-label="Outra cor"></label>`)
    +(cria?(o.k==='janela'?'':`<hr><button data-lv aria-pressed="${!!o.vazada}">Só contorno</button>`):o.k==='borracha'?'':`<input type="range" id="grosso" min=".4" max="6" step=".1" value="${o.l}" aria-label="Espessura">`)
    +`<hr><button class="q" data-a="desfazer" aria-label="Desfazer" title="Desfazer" ${S.hist.length?'':'disabled'}>${IC.volta}</button><button class="e" data-a="solta">Pronto</button>`;b.scrollLeft=rol;
  if(cria)b.querySelectorAll('[data-lk] canvas').forEach(c=>{const k=c.parentElement.dataset.lk,[,w,h,r]=TIPOS[k],m=Math.min(48/w,48/h),x=(c.width=c.height=56,c.getContext('2d'));x.translate((56-w*m)/2,(56-h*m)/2);x.fillStyle=getComputedStyle(c.parentElement).color;x.fill(caminhoForma(k,w*m,h*m,(r||0)*Math.min(w,h)*m,k==='janela'?{g:7}:{ah:9}),k==='janela'?'evenodd':'nonzero')});
  const i=$('#cor-risco');if(i)i.onchange=()=>{o.c=i.value;pintarBarra()};const g=$('#grosso');if(g)g.oninput=()=>{o.l=+g.value};
}
$('#barra').addEventListener('click',e=>{const k=e.target.closest('[data-lk]'),c=e.target.closest('[data-lc]'),v=e.target.closest('[data-lv]'),o=S.modo==='criar'?S.nova:S.lapis;if(k)o.k=k.dataset.lk;else if(c)o.c=c.dataset.lc;else if(v)o.vazada=!o.vazada;else return;pintarBarra()});
function modoLivre(m){if(S.aba==='estilo'||S.aba==='cores'&&S.criando){porAba('elementos')}medir();S.risco=null;const v=S.modo===m?null:m;escolherEl(null,v);pintarTudo()}

// ---------- painel Ajustar: forma, cantos, contorno ----------
function regua(nome,min,max,passo,val,muda){const d=document.createElement('div');d.className='regua';d.innerHTML=`<label><span>${nome}</span><input type="range" min="${min}" max="${max}" step="${passo}" value="${val}"></label>`;const i=d.querySelector('input');i.oninput=()=>{lembrar();muda(+i.value);pedir()};i.onchange=()=>{marcar();pintarAlcas()};return d}
const ligarPop=(nome,on,muda)=>{const p=document.createElement('label');p.className='liga';p.innerHTML='<input type="checkbox"><i></i>'+nome;p.firstChild.checked=on;p.firstChild.onchange=e=>muda(e.target.checked);return p};
const cantoDe=e=>Math.min(1,(e.r||0)/(Math.min(e.w,e.h)/2)),porCanto=(e,v)=>{e.r=v*Math.min(e.w,e.h)/2};
const ajustaveis=()=>selecionados().filter(e=>['forma','des','trac','fita','quadro'].includes(e.t));
function paraForma(c){
  const l=ajustaveis();if(!l.length)return false;c.textContent='';const fs=l.filter(e=>e.t==='forma'),e=fs[0],rs=l.filter(x=>x.t==='des'),ft=l.filter(x=>x.t==='fita'||x.t==='quadro'),muda=f=>{mudar(f);pintarPop()};
  if(fs.length){
    if(e.w>3&&e.h>3){const fm=document.createElement('div');fm.className='formas';Object.entries(TIPOS).forEach(([k,[n,w,h,r]])=>{if(['aro','fio'].includes(k))return;const b=document.createElement('button');b.setAttribute('aria-pressed',e.k===k);b.setAttribute('aria-label',n);b.title=n;const v=tela(72,72),x=v.getContext('2d'),m=Math.min(60/w,60/h);x.translate((72-w*m)/2,(72-h*m)/2);x.fillStyle='#1a211b';x.fill(caminhoForma(k,w*m,h*m,(r||0)*Math.min(w,h)*m,k==='janela'?{g:8}:{ah:11}),k==='janela'?'evenodd':'nonzero');b.append(v);
      b.onclick=()=>muda(()=>fs.forEach(q=>{const n=vestirForma(k,q.w,q.h,{c:q.c});q.k=n.k;q.r=n.r||0;delete q.ab;delete q.ax;delete q.aw;delete q.ah;if(n.g){q.g=n.g;delete q.l}else delete q.g}));fm.append(b)});c.append(fm)}
    const ar=fs.filter(q=>ARREDONDA.has(q.k)&&Math.min(q.w,q.h)>1);if(ar.length)c.append(regua('Cantos',0,1,.01,cantoDe(ar[0]),v=>ar.forEach(q=>porCanto(q,v))));
    if(e.k==='janela')c.append(regua('Espessura',1,Math.min(e.w,e.h)*.3,.1,e.g||5,v=>fs.forEach(q=>{if(q.k==='janela')q.g=v})));
    else{if(e.l)c.append(regua('Espessura',.2,9,.1,e.l,v=>fs.forEach(q=>{if(q.l)q.l=v})));}
    const p=document.createElement('div');p.className='par';if(e.k!=='janela')p.append(ligarPop('Só contorno',!!e.l,v=>muda(()=>fs.forEach(q=>{if(v)q.l=q.l||1.2;else delete q.l}))));p.append(ligarPop('Sombra',!!e.so,v=>muda(()=>fs.forEach(q=>{if(v)q.so=1;else delete q.so}))));c.append(p)}
  if(rs.length)c.append(regua('Espessura',.3,rs[0].k==='marca'?20:8,.1,rs[0].l,v=>rs.forEach(q=>{const g=riscosDe(q);q.l=v;if(q.rot)return;vestirRisco(q,g)})));
  if(ft.length)c.append(regua('Letra',1.6,14,.1,ft[0].s,v=>ft.forEach(q=>q.s=v)));
  c.append(reguaVer(l));return true;
}
const reguaVer=l=>regua('Transparência',0,.9,.05,1-(l[0].op??1),v=>l.forEach(e=>{if(v)e.op=Math.round((1-v)*100)/100;else delete e.op}));

// ---------- menu Mais: ordem, centro, cópia do visual, juntar ----------
const VISUAL={txt:['f','p','ls','lh','c','d','al','alta','op'],foto:['forma','r','cf','op'],forma:['c','l','r','so','op','g'],des:['c','l','op'],trac:['c','op'],quadro:['c','ct','f','p','s','op'],fita:['c','ct','f','p','s','op'],img:['op']};
S.visual=null;
function centralizar(){const l=selecionados();if(!l.length)return;const bs=l.map(caixa),x0=Math.min(...bs.map(b=>b.x)),x1=Math.max(...bs.map(b=>b.x+b.w)),y0=Math.min(...bs.map(b=>b.y)),y1=Math.max(...bs.map(b=>b.y+b.h)),q=Math.max(0,Math.min(S.pj.n-1,Math.floor((x0+x1)/200)));mudar(()=>l.forEach(e=>{e.x+=q*100+50-(x0+x1)/2;e.y+=62.5-(y0+y1)/2}))}
function colarVisual(){const v=S.visual,l=selecionados().filter(e=>v&&e.t===v.t);if(!l.length)return;mudar(()=>l.forEach(e=>{if(e.t==='foto')soltarMoldura(e);VISUAL[e.t].forEach(k=>{if(v.o[k]!==undefined)e[k]=clone({v:v.o[k]}).v;else delete e[k]});if(e.t==='foto'){const ef={...(v.o.ef||{})};if(e.ef&&e.ef.fundo)ef.fundo=1;else delete ef.fundo;if(Object.keys(ef).length)e.ef=ef;else delete e.ef}if(e.t==='des')vestirRisco(e,riscosDe(e))}))}
function juntar_(){const l=selecionados();if(l.length<2)return;const g=uid(),ja=l[0].gr&&l.every(e=>e.gr===l[0].gr);mudar(()=>l.forEach(e=>{if(ja)delete e.gr;else e.gr=g}));avisar(ja?'Separados':'Juntos. Agora eles andam como um só.')}
function paraMais(c){
  const l=selecionados();if(!l.length)return false;c.textContent='';const m=document.createElement('div');m.className='menu';
  const it=(i,t,f,fecha=true,off=false)=>{const b=document.createElement('button');b.innerHTML=IC[i]+`<span>${t}</span>`;b.disabled=off;b.onclick=()=>{if(fecha)$('#pop').hidden=true;f()};m.append(b)};
  it('frente','Para a frente',()=>praPonta(true));it('tras','Para trás',()=>praPonta(false));it('copia','Duplicar',()=>ACOES.duplicar());it('centro','Centralizar no quadro',centralizar);
  if(l.length>1)it('junta',l[0].gr&&l.every(e=>e.gr===l[0].gr)?'Separar':'Juntar',juntar_);
  if(l.length===1)it('pincel','Copiar visual',()=>{const e=l[0],o={};VISUAL[e.t].forEach(k=>{if(e[k]!==undefined)o[k]=e[k]});if(e.t==='foto'&&e.ef)o.ef=e.ef;S.visual=clone({t:e.t,o});avisar('Visual copiado. Escolha outro e cole.')});
  it('marca','Colar visual',colarVisual,true,!(S.visual&&l.some(e=>e.t===S.visual.t)));c.append(m);
  c.append(reguaVer(l));return true;
}
$('#camada').addEventListener('contextmenu',ev=>{const a=ev.target.closest('.alca');if(!a||riscando())return;ev.preventDefault();const id=a.dataset.id;if(!S.grupo.has(id)&&S.sel!==id)tocar(id);if($('#pop').hidden||_pop!=='mais')abrirPop('mais')});

// ---------- elementos que andam juntos ----------
const tocar=id=>{const e=pega(id);if(e&&e.gr&&!S.grupo.has(id)&&S.sel!==id){const l=S.pj.els.filter(x=>x.gr===e.gr);if(l.length>1)return escolherVarios(l.map(x=>x.id))}escolherEl(id)};
function escalar(e,o,f){ // o: como estava antes
  e.w=o.w*f;if(e.t==='txt'){const k=compor(comDica(o));e.s=k.s*f;if(e.cabe)e.cabe=e.w;if(e.auto)e.auto={linhas:k.l.length}}else e.h=o.h*f;
  if(o.r)e.r=o.r*f;if(o.l)e.l=o.l*f;if(o.g&&e.t==='forma')e.g=o.g*f;if(o.ah)e.ah=o.ah*f;if((e.t==='fita'||e.t==='quadro')&&o.s)e.s=o.s*f;if(o.ef&&o.ef.l)e.ef={...o.ef,l:o.ef.l*f};
}
const caixaGrupo=()=>{const bs=selecionados().map(caixa),x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));return{x,y,w:Math.max(...bs.map(b=>b.x+b.w))-x,h:Math.max(...bs.map(b=>b.y+b.h))-y}};
function porContornoG(){const c=$('#contornoG');if(!c)return;const b=caixaGrupo(),U=S.U;c.style.cssText=`left:${b.x*U-7}px;top:${b.y*U-7}px;width:${b.w*U+14}px;height:${b.h*U+14}px`}
function redimensionarGrupo(ev,c){
  const l=selecionados(),o=l.map(clone),b=caixaGrupo(),oe=c.includes('w'),no=c.includes('n'),ax=oe?b.x+b.w:b.x,ay=no?b.y+b.h:b.y;marcar();lembrar();
  arrasto(ev,{limiar:2,mover(dx){const f=Math.max(.15,Math.min(6,(b.w+(oe?-dx:dx)/S.U)/b.w));l.forEach((e,i)=>{escalar(e,o[i],f);e.x=ax+(o[i].x-ax)*f;e.y=ay+(o[i].y-ay)*f;atualizarCaixa(e)});porContornoG();pintarNums();pedir()},soltar(){marcar();pintarTudo()}});
}

Object.assign(ACOES,{desenhar(){modoLivre('desenhar')},criar(){modoLivre('criar')},ajustar(){abrirPop('forma')},mais(){abrirPop('mais')},juntar:juntar_,
  alinhar(){const e=selecionados().find(x=>x.t==='txt');if(!e)return;const v=e.al==='c'?'d':e.al==='d'?null:'c';mudar(()=>selecionados().filter(x=>x.t==='txt').forEach(x=>{if(v)x.al=v;else delete x.al}))},
  desfazer(){const m=riscando()?S.modo:null;voltar(S.hist,S.fut);if(m){S.modo=m;pintarTudo()}}});
Object.assign(TECLAS,{w:()=>ACOES.desenhar(),q:()=>ACOES.criar(),g:()=>juntar_()});
