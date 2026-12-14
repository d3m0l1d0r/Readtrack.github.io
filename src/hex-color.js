export function normalizeHex(value){
 if(typeof value!=='string')return null;
 const digits=value.trim().replace(/^#/,'');
 if(!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(digits))return null;
 return '#'+(digits.length===3?[...digits].map(d=>d+d).join(''):digits).toUpperCase();
}
