export function salvar(chave:string,notas:unknown[]){
  // O cache confirma a gravação de forma assíncrona e reverte em caso de falha.
  window.records.setItem(chave,JSON.stringify(notas));
}
