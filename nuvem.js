// Álbum ao vivo: fala com o Supabase. Sem configuração, vira uma demonstração que só existe neste navegador.
'use strict';
const nuvem=(()=>{
  const C=window.CONFIG||{},demo=!(C.url&&C.chave),SITE=demo?'':C.site, // na demonstração, o convite abre neste mesmo navegador
    erro=e=>{if(e)throw e instanceof Error?e:new Error(e.message||String(e))};
  const LADO_A=2000,MINI_A=720;
  const link=c=>new URL('enviar.html#'+c,SITE||location.href.split('#')[0]).href;
  const soAqui=()=>!SITE&&(/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:');
  // reduz a foto no próprio celular; de quebra, a localização gravada nela não vai junto
  async function reduzir(file){
    const b=await createImageBitmap(file),faz=async(l,q)=>{const e=Math.min(1,l/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*e));c.height=Math.max(1,Math.round(b.height*e));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);const r={w:c.width,h:c.height,blob:await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(new Error('foto')),'image/jpeg',q))};c.width=1;return r};
    try{return{g:await faz(LADO_A,.86),m:await faz(MINI_A,.8)}}finally{b.close()}
  }
  if(!demo){
    const convidado=document.documentElement.dataset.pagina==='enviar';
    const sb=supabase.createClient(C.url,C.chave,{auth:convidado?{persistSession:false,autoRefreshToken:false}:{storageKey:'create-things'}});
    const urls=new Map(),CAMPOS='id,codigo,nome,aberto,projeto';
    const balde=()=>sb.storage.from('album');
    return{demo,link,soAqui,reduzir,
      async usuario(){const{data}=await sb.auth.getSession();return data.session?data.session.user:null},
      async entrar(email,password){const{error}=await sb.auth.signInWithPassword({email,password});erro(error)},
      async sair(){await sb.auth.signOut({scope:'local'})},
      async album(projeto){const{data,error}=await sb.from('albuns').select(CAMPOS).eq('projeto',projeto).maybeSingle();erro(error);return data},
      async porId(id){const{data,error}=await sb.from('albuns').select(CAMPOS).eq('id',id).maybeSingle();erro(error);return data},
      async criar(projeto,nome){const{data,error}=await sb.from('albuns').insert({projeto,nome}).select(CAMPOS).single();erro(error);return data},
      async mudar(id,o){const{error}=await sb.from('albuns').update(o).eq('id',id);erro(error)},
      async apagar(id){for(;;){const{data,error}=await balde().list(id,{limit:100});erro(error);if(!data.length)break;const r=await balde().remove(data.map(f=>`${id}/${f.name}`));erro(r.error);if(!r.data.length)throw new Error('apagar')}const{error}=await sb.from('albuns').delete().eq('id',id);erro(error)},
      async fotos(id){const{data,error}=await sb.from('envios').select('id,album,nome,largura,altura,tirada,estado,criado').eq('album',id).neq('estado','enviando').order('criado').limit(1000);erro(error);return data},
      async decidir(ids,estado){for(let i=0;i<ids.length;i+=80){const{error}=await sb.from('envios').update({estado}).in('id',ids.slice(i,i+80));erro(error)}},
      async links(fs,mini=true){const n=f=>`${f.album}/${f.id}${mini?'_m':''}.jpg`,falta=fs.filter(f=>!(urls.get(n(f))?.ate>Date.now()));for(let i=0;i<falta.length;i+=100){const{data,error}=await balde().createSignedUrls(falta.slice(i,i+100).map(n),7200);erro(error);data.forEach(d=>{if(d.signedUrl)urls.set(d.path,{u:d.signedUrl,ate:Date.now()+6e6})})}return fs.map(f=>urls.get(n(f))?.u||'')},
      async arquivo(f){const{data,error}=await balde().download(`${f.album}/${f.id}.jpg`);erro(error);return data},
      ouvir(id,cb){const c=sb.channel('album-'+id).on('postgres_changes',{event:'*',schema:'public',table:'envios',filter:'album=eq.'+id},()=>cb()).subscribe(),t=setInterval(cb,25000),v=()=>document.hidden||cb();document.addEventListener('visibilitychange',v);return()=>{sb.removeChannel(c);clearInterval(t);document.removeEventListener('visibilitychange',v)}},
      async publico(codigo){const{data,error}=await sb.rpc('album_publico',{p_codigo:codigo});erro(error);return data[0]||null},
      async mandar(codigo,nome,r,tirada){
        const{data:p,error}=await sb.rpc('reservar_envio',{p_codigo:codigo,p_nome:nome,p_largura:r.g.w,p_altura:r.g.h,p_tirada:tirada?new Date(tirada).toISOString():null});erro(error);
        for(const[s,b]of[['_m',r.m.blob],['',r.g.blob]]){const u=await balde().upload(p+s+'.jpg',b,{contentType:'image/jpeg',cacheControl:'86400'});erro(u.error)}
        const c=await sb.rpc('confirmar_envio',{p_caminho:p});erro(c.error);if(!c.data)throw new Error('confirmar');
      }};
  }
  // ---------- demonstração ----------
  let _d;const abre=()=>_d||(_d=new Promise((ok,no)=>{const r=indexedDB.open('create-things-demo',1);r.onupgradeneeded=()=>{r.result.createObjectStore('albuns',{keyPath:'id'});r.result.createObjectStore('envios',{keyPath:'id'}).createIndex('album','album')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
  const P=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}),loja=async(l,m='readonly')=>(await abre()).transaction(l,m).objectStore(l);
  const canal=new BroadcastChannel('create-things-demo'),avisa=()=>{canal.postMessage(1);ouvintes.forEach(f=>f())},ouvintes=new Set();canal.onmessage=()=>ouvintes.forEach(f=>f());
  const todos=async()=>P((await loja('albuns')).getAll()),id=()=>crypto.randomUUID(),us=new Map();
  return{demo,link,soAqui,reduzir,
    async usuario(){return{demo:true}},async entrar(){},async sair(){},
    async album(p){return(await todos()).find(a=>a.projeto===p)||null},
    async porId(i){return(await P((await loja('albuns')).get(i)))||null},
    async criar(projeto,nome){const a={id:id(),codigo:id().replace(/-/g,'').slice(0,12),projeto,nome,aberto:true};await P((await loja('albuns','readwrite')).put(a));return a},
    async mudar(i,o){const a=await this.porId(i);await P((await loja('albuns','readwrite')).put({...a,...o}));avisa()},
    async apagar(i){for(const f of await this.fotos(i))await P((await loja('envios','readwrite')).delete(f.id));await P((await loja('albuns','readwrite')).delete(i));avisa()},
    async fotos(i){return(await P((await loja('envios')).index('album').getAll(i))).sort((a,b)=>a.criado<b.criado?-1:1)},
    async decidir(ids,estado){for(const i of ids){const f=await P((await loja('envios')).get(i));if(f)await P((await loja('envios','readwrite')).put({...f,estado}))}avisa()},
    async links(fs,mini=true){return fs.map(f=>{const k=f.id+mini;if(!us.has(k))us.set(k,URL.createObjectURL(mini?f.m:f.g));return us.get(k)})},
    async arquivo(f){return f.g},
    ouvir(i,cb){ouvintes.add(cb);return()=>ouvintes.delete(cb)},
    async publico(c){const a=(await todos()).find(a=>a.codigo===c);return a?{nome:a.nome,aberto:a.aberto}:null},
    async mandar(c,nome,r,tirada){const a=(await todos()).find(a=>a.codigo===c);if(!a||!a.aberto)throw new Error('album_fechado');await P((await loja('envios','readwrite')).put({id:id(),album:a.id,nome:nome.trim().slice(0,40),largura:r.g.w,altura:r.g.h,tirada:tirada?new Date(tirada).toISOString():null,estado:'nova',criado:new Date().toISOString(),g:r.g.blob,m:r.m.blob}));avisa()}};
})();
