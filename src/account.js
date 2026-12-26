import {supabaseConfig} from './supabase-config.js';
const authKey='readtrack.auth.session';
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
export async function initializeAccount(){
 let db;try {db=await new Promise((ok,no)=>{const r=indexedDB.open('readtrack-auth',1);r.onupgradeneeded=()=>r.result.createObjectStore('auth');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Feche as outras abas para abrir a conta.'));});}
 catch {const unavailable=async()=>{throw Error('Não foi possível abrir o armazenamento da conta. O modo local continua disponível; confira as permissões e o espaço do navegador.');};return {user:null,databaseName:'knowledge-os',recovery:false,client:unavailable,activate:unavailable,signOut:unavailable,clearRecovery:async()=>{}};}
 const store=db.transaction('auth').objectStore('auth');
 const [keys,values]=await Promise.all([request(store.getAllKeys()),request(store.getAll())]);
 const cache=new Map(keys.map((key,index)=>[key,values[index]]));
 async function write(key,value){await new Promise((ok,no)=>{const tx=db.transaction('auth','readwrite');value===null?tx.objectStore('auth').delete(key):tx.objectStore('auth').put(value,key);tx.oncomplete=ok;tx.onabort=()=>no(tx.error);});if(value===null)cache.delete(key);else cache.set(key,value);if(key==='active')broadcast?.postMessage(value?.id || null);}
 const broadcast=typeof BroadcastChannel==='function'?new BroadcastChannel('readtrack-auth-change'):null;
 let reloadTimer;broadcast?.addEventListener('message',event=>{if(event.data===(active?.id||null))return;clearTimeout(reloadTimer);reloadTimer=setTimeout(()=>location.reload(),150);});
 let active=cache.get('active')||null,clientPromise,ready=false,switching=false;
 if(active&&!/^[0-9a-f-]{36}$/i.test(active.id))active=null;
 const service={
  get user(){return active;},get databaseName(){return active?'readtrack-account-'+active.id:'knowledge-os';},
  get recovery(){return cache.get('recovery')===true;},
  async clearRecovery(){await write('recovery',null);},
  async activate(user){
   const changed=active?.id!==user?.id;active=user?{id:user.id,email:user.email}:null;await write('active',active);
   if(changed&&ready&&!switching){switching=true;location.reload();}
  },
  async client(){
   if(!clientPromise)clientPromise=import('./data/remote.ts').then(async({createRemote})=>{
    const client=await createRemote(supabaseConfig.url,supabaseConfig.publishableKey,{auth:{storageKey:authKey,storage:{getItem:k=>request(db.transaction('auth').objectStore('auth').get(k)).then(value=>value??null),setItem:write,removeItem:k=>write(k,null)},persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});
    client.auth.onAuthStateChange((event,session)=>{
     // Never await Auth methods inside its callback (the SDK holds an internal lock).
     setTimeout(async()=>{
      if(event==='PASSWORD_RECOVERY')await write('recovery',true);
      if((event==='SIGNED_IN'||event==='PASSWORD_RECOVERY')&&session?.user)await service.activate(session.user);
      if(event==='SIGNED_OUT')await service.activate(null);
      dispatchEvent(new Event('readtrack-auth-change'));
     },0);
    });
    return client;
   });
   return clientPromise;
  },
  async signOut(){const client=await service.client();const {error}=await client.auth.signOut({scope:'local'});if(error&&navigator.onLine)throw error;await write(authKey,null);await service.activate(null);},
 };
 // An email confirmation/recovery callback must select the right local account before opening its database.
 if(/(?:access_token|error_description)=/.test(location.hash)){
  const recovery=new URLSearchParams(location.hash.slice(1)).get('type')==='recovery';
  const client=await service.client(),{data,error}=await client.auth.getSession();
  if(!error&&data.session){await service.activate(data.session.user);if(recovery)await write('recovery',true);}
 }
 ready=true;return service;
}
