const form=document.querySelector('form'),field=document.querySelector('input'),status=document.querySelector('output'),button=document.querySelector('button');
window.connection.current().then(value=>field.value=value);
form.onsubmit=async event=>{
 event.preventDefault();button.disabled=true;status.textContent='Verificando conexão…';
 try{const result=await window.connection.save(field.value);status.textContent=result.ok?'Conectado.':result.message}catch{status.textContent='Não foi possível conectar.'}
 finally{button.disabled=false}
};
