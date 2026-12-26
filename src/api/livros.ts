import {gravar} from './config';
export function salvarBiblioteca(biblioteca:{books:unknown[];articles:unknown[]}){
  return gravar('readtrack_v1',JSON.stringify(biblioteca));
}
