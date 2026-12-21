import {confirmDialog} from './dialogs.js';
import {supabaseConfig} from './supabase-config.js';
import {cloudProjection,materialize} from './sync-model.mjs';
export function setupAccountUI(doc,account,repository,records){
 let engine=null,status={phase:account.user?'connecting':'local',pending:0,conflicts:0,lastSync:0,error:''},dialog;
 const labels={local:'Somente neste dispositivo',connecting:'Conectando…',idle:'Aguardando sincronização',syncing:'Sincronizando…',synced:'Sincronizado',offline:'Offline · alterações salvas neste dispositivo',error:'Sincronização pendente'};
 const el=(tag,text)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 function button(text,action){const b=el('button',text);b.type='button';b.onclick=async()=>{b.disabled=true;try{await action();}catch(error){status.error=error.message;render();}finally{b.disabled=false;}};return b;}
 function open(mode='login'){
  if(dialog){if(dialog.open)dialog.close();dialog.remove();}dialog=el('dialog');dialog.className='account-dialog';dialog.setAttribute('aria-labelledby','account-heading');
  const heading=el('h2',mode==='signup'?'Criar conta':mode==='recover'?'Recuperar senha':mode==='password'?'Nova senha':'Entrar no ReadTrack');heading.id='account-heading';
  const header=el('header');header.append(heading,button('Fechar',()=>dialog.close()));dialog.append(header);
  const info=el('p','Sincronize seus estudos entre aparelhos. Os arquivos PDF ficam somente neste dispositivo.');dialog.append(info);
  const privacy=el('a','Privacidade');privacy.href='privacidade.html';privacy.target='_blank';privacy.rel='noopener noreferrer';dialog.append(privacy);
  const form=el('form');form.className='account-form';const feedback=el('p');feedback.setAttribute('role','status');feedback.id='account-feedback';
  function input(name,label,type,autocomplete){const wrapper=el('label',label),field=el('input');field.name=name;field.type=type;field.autocomplete=autocomplete;field.required=true;if(type==='password')field.minLength=mode==='login'?1:8;wrapper.append(field);form.append(wrapper);return field;}
  const email=mode!=='password'?input('email','E-mail','email','email'):null,password=mode!=='recover'?input('password','Senha','password',mode==='login'?'current-password':'new-password'):null;
  const submit=el('button',mode==='signup'?'Criar conta':mode==='recover'?'Enviar recuperação':mode==='password'?'Salvar senha':'Entrar e sincronizar');submit.type='submit';submit.className='pri';form.append(feedback,submit);
  form.onsubmit=async event=>{
   event.preventDefault();if(!form.reportValidity())return;submit.disabled=true;feedback.textContent='Aguarde…';
   try{
    const client=await account.client();let result;
    if(mode==='signup')result=await client.auth.signUp({email:email.value.trim(),password:password.value,options:{emailRedirectTo:supabaseConfig.redirectURL}});
    else if(mode==='recover')result=await client.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:supabaseConfig.redirectURL});
    else if(mode==='password')result=await client.auth.updateUser({password:password.value});
    else result=await client.auth.signInWithPassword({email:email.value.trim(),password:password.value});
    if(result.error)throw result.error;
    if(mode==='signup'&&!result.data.session){feedback.textContent='Confira seu e-mail para confirmar a conta. Depois, entre com sua senha. O envio pode estar sujeito aos limites do serviço.';password.value='';}
    else if(mode==='recover')feedback.textContent='Se houver uma conta para este e-mail, você receberá um link para redefinir a senha.';
    else if(mode==='password'){await account.clearRecovery();feedback.textContent='Senha alterada.';password.value='';}
    else {feedback.textContent='Entrando…';const sameAccount=account.user?.id===result.data.session.user.id;await account.activate(result.data.session.user);if(sameAccount)location.reload();}
   }catch(error){
     feedback.textContent=error.message?.includes('Invalid login credentials')?'E-mail ou senha incorretos.':/sending.*email|email.*rate.*limit|email.*not.*authorized|email rate/i.test(error.message||'')?'O serviço de e-mail está com restrições de envio. Você pode continuar sem conta e avisar o responsável pelo contato do ReadTrack.':error.message||'Não foi possível conectar. Confira sua conexão.';
    }
   finally{submit.disabled=false;}
  };
  dialog.append(form);
  if(mode!=='password'){const links=el('div');links.className='account-links';if(mode!=='login')links.append(button('Já tenho conta',()=>open()));if(mode!=='signup')links.append(button('Criar conta',()=>open('signup')));if(mode==='login')links.append(button('Esqueci minha senha',()=>open('recover')));dialog.append(links);}
  const activeDialog=dialog;dialog.addEventListener('close',()=>activeDialog.remove(),{once:true});doc.body.append(dialog);dialog.showModal();
 }
 async function importGuest(){
  if(!await confirmDialog('Adicionar os dados locais anteriores a esta conta? Itens já presentes serão mantidos. Seus PDFs serão copiados apenas para o armazenamento local desta conta, sem envio.',doc))return;
  const {createRepository}=await import('./entity-storage.js');
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('knowledge-os',2);r.onupgradeneeded=()=>{for(const s of ['records','settings','books','sessions','highlights','covers','documents'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s);};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  try{
   const guest=(await createRepository(db)).snapshot(),current=records.snapshot(),map=cloudProjection(current);
   for(const [key,value] of cloudProjection(guest))if(!map.has(key))map.set(key,value);
   const merged=materialize(current,map),library=JSON.parse(merged.readtrack_v1),source=JSON.parse(guest.readtrack_v1||'{}');
   for(const book of [...(source.books||[]),...(source.articles||[])]){const target=[...library.books,...library.articles].find(b=>b.id===book.id&&b.pdfKey===book.pdfKey);if(target&&!target.pdfData&&book.pdfData)target.pdfData=book.pdfData;}
   merged.readtrack_v1=JSON.stringify(library);await records.restoreAsync(merged);location.reload();
  }finally{db.close();}
 }
 async function conflicts(){
  const journal=await repository.syncState(),d=el('dialog');d.className='account-dialog';const title=el('h2','Revisar alterações simultâneas');d.append(title,el('p','A versão recebida foi mantida nos campos em conflito. A alternativa deste aparelho foi preservada abaixo. Escolha qual deve continuar.'));
  for(const [id,record] of Object.entries(journal.conflicts)){
   const item=el('section');item.className='account-conflict';item.append(el('h3',record.data.recordKey));
   for(const [choice,label] of [['local','Deste aparelho'],['remote','Recebida']]){const details=el('details');details.append(el('summary',label),el('pre',JSON.stringify(record.data[choice],null,2)));item.append(details,button('Usar '+label.toLowerCase(),async()=>{records.applyRepositorySnapshot(await repository.resolveConflict(id,choice));item.remove();engine?.schedule(0);}));}
   d.append(item);
  }
  d.append(button('Fechar',()=>d.close()));d.onclose=()=>d.remove();doc.body.append(d);d.showModal();
 }
 function render(){
  const header=doc.querySelector('#hd .row');
  if(header&&!header.querySelector('[data-account-access]')){const entry=button(account.user?'Conta':'Entrar',()=>account.user?doc.defaultView.pdfReader.navigate('set'):open());entry.dataset.accountAccess='';entry.className='sm';header.append(entry);}
  const target=doc.querySelector('#account-settings');if(!target)return;target.replaceChildren();
  const heading=el('div');heading.className='settings-heading';heading.append(el('h2','Conta e sincronização'),el('p','Seus estudos em outros aparelhos. PDFs somente no dispositivo.'));
  const card=el('div');card.className='settings-card account-card';const who=el('p',account.user?.email||'Use sem conta ou conecte-se para sincronizar.');who.className='account-identity';card.append(who);
  const state=el('output',labels[status.phase]||status.phase);state.setAttribute('role','status');state.dataset.syncStatus=status.phase;card.append(state);
  if(account.user){
   if(status.lastSync)card.append(el('small','Última sincronização: '+new Date(status.lastSync).toLocaleString('pt-BR')));
   if(status.pending)card.append(el('small',status.pending+' alterações aguardando envio'));
   const actions=el('div');actions.className='row';const sync=button('Sincronizar agora',()=>engine?.sync());sync.dataset.syncNow='';sync.disabled=status.phase==='syncing';actions.append(sync,button('Trazer dados deste dispositivo',importGuest),button('Sair da conta',async()=>{if(status.pending&&!await confirmDialog('Há alterações pendentes salvas neste aparelho. Elas serão enviadas quando você voltar a esta conta. Sair agora?',doc))return;engine?.stop();await account.signOut();}));card.append(actions);
   if(status.phase==='error')card.append(button('Entrar novamente',()=>open()));
   if(status.conflicts)card.append(button('Revisar '+status.conflicts+' conflitos',conflicts));
  }else card.append(button('Entrar',()=>open()),button('Criar conta',()=>open('signup')));
  if(status.error){const error=el('p',status.error);error.setAttribute('role','alert');card.append(error);}
  target.append(heading,card);
 }
 doc.addEventListener('readtrack:render',render);addEventListener('readtrack-auth-change',render);render();
 if(account.recovery)open('password');
 return {setEngine(value){engine=value;},update(value){status=value;render();},open};
}
