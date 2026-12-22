// Separa a pessoa do fundo, dentro do aparelho. Roda à parte para a tela não travar.
'use strict';
importScripts('lib/recorte/ort.webgpu.min.js');
const base=new URL('lib/recorte/',self.location.href).href;
ort.env.wasm.wasmPaths=base;ort.env.logLevel='error';if(!self.crossOriginIsolated)ort.env.wasm.numThreads=1;
const LADO=1024;let ses=null,modo=self.location.search.includes('lento')?'lento':null;
async function pegar(nome,tam,aviso){
  const url=base+nome,cx=self.caches?await caches.open('create-things-recorte').catch(()=>null):null;let r=cx&&await cx.match(url);
  if(r)return new Uint8Array(await r.arrayBuffer());
  r=await fetch(url);if(!r.ok)throw new Error('sem modelo');const l=r.body.getReader(),p=[];let n=0;for(;;){const{done,value}=await l.read();if(done)break;p.push(value);n+=value.length;aviso(Math.min(.99,n/tam))}
  const b=new Blob(p);if(cx)await cx.put(url,new Response(b)).catch(()=>{});return new Uint8Array(await b.arrayBuffer());
}
// placa de vídeo quando houver (perto de 2 s por foto); senão, o processador (perto de meio minuto)
async function abrir(aviso){
  if(modo!=='lento')try{const a=navigator.gpu&&await navigator.gpu.requestAdapter();if(a&&a.features.has('shader-f16')){const s=await ort.InferenceSession.create(await pegar('ormbg_fp16.onnx',88117930,aviso),{executionProviders:['webgpu']});modo='rapido';return s}}catch(e){console.warn(e)}
  modo='lento';return ort.InferenceSession.create(await pegar('ormbg.onnx',44315205,aviso),{executionProviders:['wasm']});
}
self.onmessage=async({data:{id,px}})=>{
  const aviso=q=>self.postMessage({id,baixando:q});
  try{
    const n=LADO*LADO,t=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)t[c*n+i]=px[i*4+c]/255;
    let d;for(let v=0;v<2;v++){
      if(!ses)ses=abrir(aviso);const s=await ses.catch(e=>{ses=null;throw e});self.postMessage({id,modo});
      try{const o=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',t,[1,3,LADO,LADO])});d=await o[s.outputNames[0]].getData();break}catch(e){if(modo!=='rapido'||v)throw e;console.warn(e);modo='lento';ses=null}}
    const m=new Uint8ClampedArray(n);for(let i=0;i<n;i++)m[i]=d[i]*255;self.postMessage({id,mascara:m},[m.buffer]);
  }catch(e){self.postMessage({id,erro:String(e&&e.message||e)})}
};
