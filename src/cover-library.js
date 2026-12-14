import {icon} from './icons.js';
// Categories choose a visual family; the book identifier adds stable variation.
const families=[
 [/direito|jurid|legisl|constituc/,'scale',215],
 [/psicolog|neuro|comportament/,'brain',285],
 [/filosof|etica|logica/,'compass',245],
 [/historia|arqueolog/,'landmark',30],
 [/ciencia|quimica|fisica|pesquisa/,'flask',185],
 [/medicina|saude|enferm|nutri/,'heart',350],
 [/biolog|natureza|ecolog|ambient/,'leaf',140],
 [/tecnolog|program|informat|comput/,'code',210],
 [/matemat|estatistica|calculo/,'sigma',235],
 [/negocio|administr|gestao|empreend/,'briefcase',195],
 [/financ|econom|invest/,'coins',155],
 [/marketing|publicidade|comunic/,'megaphone',15],
 [/educa|pedagog|estud|concurso/,'graduation',200],
 [/literatura|romance|ficcao|fantasia/,'feather',320],
 [/arte|design|pintura/,'palette',275],
 [/poesia|poema/,'flower',335],
 [/relig|espirit|teolog/,'sparkles',45],
 [/biografia|memoria/,'person',25],
 [/geograf|viagem|turismo/,'globe',175],
 [/idioma|lingua|ingles|portugues/,'languages',220],
 [/engenharia|arquitet|construc/,'ruler',35],
 [/musica|musical/,'music',260],
 [/esporte|exercicio|fitness/,'activity',125],
 [/culinaria|gastronom|receita/,'chef',20],
 [/autoajuda|desenvolvimento pessoal|habito/,'sprout',160]
];
export function bookCover(book){
 const category=String(book.category||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const family=families.find(([pattern])=>pattern.test(category));
 let hash=0;for(const char of String(book.id||book.title||''))hash=(hash*31+char.charCodeAt(0))>>>0;
 const fallback=['book','bookmark-cover','layers','library-cover','notebook'];
 return {symbol:icon(book.kind==='article'?'file':family?.[1]||fallback[hash%fallback.length]),hue:((family?.[2]??hash%360)+(hash%3-1)*8+360)%360};
}
