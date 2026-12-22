// Telão: QR grande e as aprovadas entrando na hora. Abre com a conta de quem organiza.
'use strict';
const $=s=>document.querySelector(s),id=location.hash.slice(1),nos=new Map();let al=null,primeira=true;
const recado=(a,b)=>{$('h1').textContent=a;$('#t-sub').textContent=b;$('#t-qr').hidden=true};
async function atualizar(){
  try{if(primeira&&!await nuvem.usuario())return recado('Entre para abrir o telão','Neste navegador, abra o álbum no Create Things, entre com a sua conta e toque em Abrir no telão.');
    al=await nuvem.porId(id)||null;if(!al)return recado('Este álbum não abriu','Entre na sua conta e abra o telão de novo pelo álbum.');
    if(!al.aberto)recado('Obrigado pelas fotos','O álbum deste encontro já fechou.');else{$('h1').innerHTML='Mande sua<br>foto daqui';$('#t-sub').innerHTML='Aponte a câmera do celular.<br>Não precisa baixar nada.';const q=$('#t-qr');if(!q.firstChild)q.innerHTML=qrSvg(nuvem.link(al.codigo));q.hidden=false}
    const fs=(await nuvem.fotos(id)).filter(f=>f.estado==='aprovada'),us=await nuvem.links(fs),vale=new Set(fs.map(f=>f.id)),c=$('#t-fotos');
    nos.forEach((n,k)=>{if(!vale.has(k)){n.remove();nos.delete(k)}});
    for(const[i,f]of fs.entries()){if(nos.has(f.id))continue;const n=new Image();n.alt='';n.src=us[i];n.style.setProperty('--r',f.largura/f.altura);try{await n.decode()}catch(e){continue}if(!primeira)n.className='chega';nos.set(f.id,n);c.prepend(n)}
    primeira=false;while(c.children.length>24)c.lastChild.remove();
  }catch(e){console.warn(e);if(primeira)recado('Sem conexão','O telão tenta de novo sozinho.')}
}
let fila=Promise.resolve();const pedir=()=>{fila=fila.then(atualizar)};
(async()=>{pedir();nuvem.ouvir(id,pedir);setInterval(pedir,60000);await fila;
  if(al)try{const f=(await banco.fotosDe(al.projeto)).filter(f=>f.w>f.h).sort((a,b)=>a.media-b.media)[0];if(f){$('#t-fundo').style.backgroundImage=`linear-gradient(90deg,rgba(18,24,20,.62),rgba(18,24,20,.3) 60%,rgba(18,24,20,.2)),linear-gradient(0deg,rgba(18,24,20,.7),transparent 45%),url(${URL.createObjectURL(f.blob)})`}}catch(e){}
  try{let t=await navigator.wakeLock.request('screen');document.addEventListener('visibilitychange',async()=>{if(!document.hidden)try{t=await navigator.wakeLock.request('screen')}catch(e){}})}catch(e){}})();
$('#t-cheia').onclick=()=>document.documentElement.requestFullscreen();
