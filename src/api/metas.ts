import {gravar} from './config';
export function salvarMetas(biblioteca:{goals:unknown[];set:object}){
  return gravar('readtrack_v1',JSON.stringify(biblioteca));
}
