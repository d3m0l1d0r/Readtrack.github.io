export type Falha='LOCAL_INDISPONIVEL'|'CONFLITO'|'SEM_REDE'|'REGRA_INVALIDA'|'EXCEDIDO_LIMITE';
export type Resultado<T>={ok:true;dados:T}|{ok:false;erro:Falha};
type Registro={quando:string;origem:string;erro:Falha};
const diagnostico='readtrack.diagnostico';
function contexto(){return (window.parent as Window).records;}
export function eventos():Registro[]{
  try{return JSON.parse(contexto().getItem(diagnostico)||'[]').slice(-100);}catch{return [];}
}
export function registrarFalha(origem:string,erro:Falha){
  const ultimos=eventos().slice(-99);
  ultimos.push({quando:new Date().toISOString(),origem,erro});
  contexto().setItem(diagnostico,JSON.stringify(ultimos));
}
export async function gravar(chave:string,valor:string):Promise<Resultado<void>>{
  try {await contexto().setItemAsync(chave,valor);return {ok:true,dados:undefined};}
  catch(e){
    const codigo=e instanceof DOMException && e.name==='QuotaExceededError'?'EXCEDIDO_LIMITE':'LOCAL_INDISPONIVEL';
    if(chave!==diagnostico)registrarFalha('Gravação local',codigo);
    return {ok:false,erro:codigo};
  }
}
