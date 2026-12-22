// Ligação com o Supabase (passo a passo em supabase/LEIA-ME.md).
// Os dois valores ficam em Project Settings, API Keys. A chave aqui é a "publishable": ela pode ficar no site.
// Nunca cole aqui a chave "secret" nem a "service_role".
window.CONFIG={
  url:'',    // https://xxxxxxxx.supabase.co
  chave:'',  // sb_publishable_...
  site:'',   // endereço público do site, se o QR precisar apontar para outro lugar. Ex.: https://meusite.com/
  // Google Drive (passo a passo em google/LEIA-ME.md). Os dois valores podem ficar no site.
  google:{
    cliente:'', // 000000000000-xxxx.apps.googleusercontent.com
    chave:''    // chave de API, limitada ao endereço do site
  }
};
