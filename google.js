// Fotos direto do Google Drive. A pessoa escolhe na janela do próprio Google, e o site só recebe as fotos escolhidas.
// Nada do Google é carregado antes do clique.
'use strict';
Object.assign(IC,{drive:traco('<path d="M9 4h6l6.500 11-3 5h-13l-3-5ZM9 4l6.500 11M15 4 5.500 20M8.500 15h13"/>')});
const GG={t:null,ate:0,pronto:null,abrindo:false};
const googleLigado=()=>!!(window.CONFIG&&CONFIG.google&&CONFIG.google.cliente&&CONFIG.google.chave);
const trazScript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('rede'))};document.head.append(s)});
function carregarGoogle(){
  return GG.pronto||(GG.pronto=Promise.all([trazScript('https://apis.google.com/js/api.js').then(()=>new Promise((ok,no)=>gapi.load('picker',{callback:ok,onerror:()=>no(new Error('rede'))}))),trazScript('https://accounts.google.com/gsi/client')]).catch(e=>{GG.pronto=null;throw e}));
}
// drive.file: o site só enxerga as fotos que a pessoa escolher, nunca o Drive inteiro
function licenca(){
  if(GG.t&&Date.now()<GG.ate)return Promise.resolve(GG.t);
  return new Promise((ok,no)=>google.accounts.oauth2.initTokenClient({client_id:CONFIG.google.cliente,scope:'https://www.googleapis.com/auth/drive.file',
    callback:r=>{if(r.error||!r.access_token)return no(new Error(r.error||'negado'));GG.t=r.access_token;GG.ate=Date.now()+(r.expires_in-120)*1000;ok(GG.t)},error_callback:e=>no(new Error(e.type||'negado'))}).requestAccessToken({prompt:''}));
}
async function baixarDoDrive(d,t){
  for(let i=0;;i++){const r=await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(d.id)}?alt=media&supportsAllDrives=true`,{headers:{Authorization:'Bearer '+t}});
    if(r.ok)return new File([await r.blob()],d.name||'foto',{type:d.mimeType,lastModified:+d.lastEditedUtc||0});
    if(i>1||![403,429,500,503].includes(r.status))throw new Error('drive '+r.status);await new Promise(k=>setTimeout(k,900*(i+1)))}
}
function escolherNoDrive(t){
  const P=google.picker,vista=()=>new P.DocsView(P.ViewId.DOCS_IMAGES).setIncludeFolders(true);
  return new Promise((ok,no)=>{
    const b=new P.PickerBuilder().addView(vista().setParent('root')).addView(vista().setOwnedByMe(false)).addView(vista().setEnableDrives(true)).enableFeature(P.Feature.MULTISELECT_ENABLED).enableFeature(P.Feature.SUPPORT_DRIVES)
      .setOAuthToken(t).setDeveloperKey(CONFIG.google.chave).setAppId(CONFIG.google.cliente.split('-')[0]).setOrigin(location.origin).setLocale('pt-BR').setTitle('Escolha as fotos')
      .setCallback(r=>{const a=r[P.Response.ACTION];if(a===P.Action.PICKED)ok(r[P.Response.DOCUMENTS]||[]);else if(a===P.Action.CANCEL)ok([]);else if(a===P.Action.ERROR)no(new Error('janela'))});
    if(!pequena())b.setSize(Math.min(1051,innerWidth-60),Math.min(650,innerHeight-60));b.build().setVisible(true);
  });
}
const FALHAS={popup_closed:'A janela do Google foi fechada antes de terminar.',access_denied:'Sem a sua permissão, o site não consegue pegar as fotos.',rede:'Não consegui falar com o Google. Confira a internet.'};
async function abrirDrive(){
  if(!googleLigado()){$('#drive').showModal();return}
  if(GG.abrindo||lendo)return;GG.abrindo=true;
  try{
    avisar('Abrindo o Google Drive',30000);await carregarGoogle();const t=await licenca();$('#aviso').hidden=true;
    const l=(await escolherNoDrive(t)).filter(d=>/^image\//.test(d.mimeType)||ehImagem({type:'',name:d.name||''})).map(d=>({name:d.name,drive:d.id,pega:()=>baixarDoDrive(d,t)}));
    if(l.length)document.body.dataset.tela==='inicio'?novo(l):juntar(l);
  }catch(e){console.warn(e);if(e.message==='popup_failed_to_open')avisar('O navegador segurou a janela do Google.',12000,['Abrir agora',abrirDrive]);else avisar(FALHAS[e.message]||'O Google não abriu as fotos. Tente de novo.',7000)}
  finally{GG.abrindo=false}
}
Object.assign(ACOES,{drive:abrirDrive,'drive-aparelho'(){$('#drive').close();$('#arq').click()}});
