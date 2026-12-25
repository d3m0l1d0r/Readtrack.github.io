// Public browser credentials only. RLS enforces ownership; never put service_role here.
export const supabaseConfig=Object.freeze({
 url:'https://vsxwgpnackyvldijdyit.supabase.co',
 publishableKey:'sb_publishable_iGaja0D_dGiVGAPHlF5Sdg_X5YMbRYR',
 get redirectURL(){return location.protocol==='https:' && !['localhost','127.0.0.1','[::1]'].includes(location.hostname) ? new URL('./',location.href).href : 'https://d3m0l1d0r.github.io/Readtrack.github.io/';},
});
