import {gravar} from './config';
interface Biblioteca {sessions:unknown[];books:unknown[];articles:unknown[]}
export function registrar(biblioteca:Biblioteca){
  // Sessão e avanço do livro são confirmados na mesma transação.
  return gravar('readtrack_v1',JSON.stringify(biblioteca));
}
