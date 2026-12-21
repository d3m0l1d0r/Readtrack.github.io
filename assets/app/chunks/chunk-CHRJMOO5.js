import{a as Fe,b as Ne}from"./chunk-WFL7UYWA.js";import{a as De,c as ae,d as pe,e as Ae,f as ze,g as Te,h as je,i as qe,j as re}from"./chunk-P5RYYKMC.js";import{a as Pe,d as Le,e as Re,f as Be,g as ue,h as Ie}from"./chunk-SSESBEUD.js";import{b as Oe}from"./chunk-6G53FS7T.js";import{b as Bt,c as It,d as C,e as T}from"./chunk-JYQACCZH.js";var Et=Bt((sr,Ht)=>{Ht.exports=`// All three documents share the same origin. A custom event covers srcdoc
// updates in this tab; storage events keep other tabs in sync.
(() => {
  const themes=new Map(Object.entries({'all-black':'Preto OLED','midnight-slate':'Ard\xF3sia','warm-sepia':'S\xE9pia','all-white':'Branco'}));
  const aliases={'deep-forest':'midnight-slate','soft-night':'midnight-slate','soft-mist':'all-white','paper-light':'all-white','editorial-sepia':'warm-sepia'};
  window.normalizeReadTrackTheme=value=>themes.has(value)?value:aliases[value]||'midnight-slate';
  const demo=document.documentElement.dataset.demo||window.parent.document.documentElement.dataset.demo;
  const legacy=demo?{getItem:k=>localStorage.getItem('demo.'+k),setItem:(k,v)=>localStorage.setItem('demo.'+k,v),removeItem:k=>localStorage.removeItem('demo.'+k)}:localStorage;
  const storage={getItem:k=>(window.records||window.parent.records)?.getItem(k)??legacy.getItem(k),setItem:(k,v)=>{const records=window.records||window.parent.records;if(records)records.setItem(k,v);else legacy.setItem(k,v);}};
  const key = 'readtrack.theme';
  // Keep perceived brightness steps consistent across hues and both color schemes.
  const calendarCache = new Map();
  const luminance = rgb => rgb.reduce((sum, channel, index) => {
    const value = channel / 255;
    return sum + (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4) * [.2126,.7152,.0722][index];
  }, 0);
  function calendarColors() {
    const root = document.documentElement;
    const tokens = getComputedStyle(root);
    const color = root.dataset.activityPalette === 'mono' ? '#888888' : tokens.getPropertyValue('--highlight').trim();
    const dark = tokens.colorScheme === 'dark';
    const cacheKey = color + ':' + dark;
    if (!calendarCache.has(cacheKey)) {
      let hex = color.slice(1);
      if (hex.length === 3) hex = [...hex].map(char => char + char).join('');
      if (!/^#[a-f\\d]{3}(?:[a-f\\d]{3})?$/i.test(color)) return;
      const base = hex.match(/../g).map(channel => parseInt(channel, 16));
      // Less activity is lighter; more activity is darker in every theme.
      // Blend the selected accent toward black/white, then choose readable text.
      const palette = [.73,.52,.32,.16,.065].map(target => {
        const endpoint = luminance(base) < target ? 255 : 0;
        let low = 0, high = 1;
        for (let i = 0; i < 20; i++) {
          const amount = (low + high) / 2;
          const sample = base.map(channel => channel + (endpoint - channel) * amount);
          if ((luminance(sample) < target) === (endpoint === 255)) low = amount;
          else high = amount;
        }
        const rgb = base.map(channel => Math.round(channel + (endpoint - channel) * (low + high) / 2));
        const background = '#' + rgb.map(channel => channel.toString(16).padStart(2,'0')).join('');
        const light = luminance(rgb);
        return [background, (light + .05) / .05 >= 1.05 / (light + .05) ? '#000000' : '#ffffff'];
      });
      calendarCache.set(cacheKey, palette);
    }
    root.style.setProperty('--calendar-ink-0',dark ? '#ffffff' : '#000000');
    calendarCache.get(cacheKey).forEach(([background, ink], index) => {
      root.style.setProperty('--calendar-' + (index + 1), background);
      root.style.setProperty('--calendar-ink-' + (index + 1), ink);
    });
  }
  function apply(value) {
    const theme = window.normalizeReadTrackTheme(value);
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.removeProperty('--highlight');
    document.documentElement.style.removeProperty('--on-action');
    calendarColors();
    const filter = document.getElementById('page-tones');
    if (filter) {
      const tokens = getComputedStyle(document.documentElement);
      const channels = token => tokens.getPropertyValue(token).trim().slice(1).match(/../g).map(pair=>parseInt(pair,16)/255);
      const ink = channels('--ink'), paper = channels('--ground');
      [...filter.querySelector('feComponentTransfer').children].forEach((channel,i)=>{
        channel.setAttribute('tableValues',ink[i]+' '+paper[i]);
      });
    }
    document.querySelectorAll('.theme-select').forEach(select => {
      if (!select.options.length) for (const [k,label] of themes) select.add(new Option(label,k));
      select.value = theme;
    });
  }
  function refresh() {
    let value;
    try { value = storage.getItem(key); } catch {}
    apply(value);
  }
  window.refreshReadTrackTheme = refresh;
  refresh();
  document.addEventListener('DOMContentLoaded',refresh);
  document.addEventListener('change',event => {
    if (!event.target.matches('.theme-select')) return;
    const value = event.target.value;
    try { storage.setItem(key,value); } catch {}
    apply(value);
    const peer = window.parent !== window ? window.parent : document.querySelector('#rt-frame')?.contentWindow;
    peer?.dispatchEvent(new CustomEvent('readtrack-theme',{detail:value}));
  });
  addEventListener('readtrack-theme',event => apply(event.detail));
  addEventListener('storage',event => { if (event.key === key || event.key?.startsWith('readtrack.accent.') || !event.key) refresh(); });
})();
`});C();C();var V=e=>Number.isFinite(Number(e))?Math.max(0,Number(e)):0;function Ve(e,s=!1){let a=(s?Math.ceil:Math.floor)(V(e)/1e3);return String(Math.floor(a/60)).padStart(2,"0")+":"+String(a%60).padStart(2,"0")}function He(e,s,a=!1){return 565.5*(1-(a?0:Math.min(1,V(e)/Math.max(1,V(s)))))}function Ye(e,s){let a=V(s);return a?Math.max(0,Math.min(100,Math.round(V(e)/a*100))):0}var Ke=e=>Math.floor(V(e)/6e4);function We(e,s){let a=V(s),o=Math.max(1e-9,V(e.target)),t=e.type==="minDay"?Math.floor(a):e.type==="hoursWeek"?Math.floor(a*10+1e-9)/10:a,n=e.manual||a>=o?100:Math.min(99,Math.max(0,Math.round(a/o*100)));return{value:t,percent:n}}C();C();var H=e=>String(e||"").trim().replace(/\s+/g," ").slice(0,160);function Je(e,s=""){let a=H(e);if(!a)throw Error("Digite o t\xEDtulo do livro.");let o=new URL("https://openlibrary.org/search.json");return o.search=new URLSearchParams({title:a,...H(s)?{author:H(s)}:{},fields:"key,title,author_name,cover_i",limit:"12"}).toString(),o.href}function me(e){if(!Number.isSafeInteger(e)||e<1||e>1e9)throw Error("Identificador de capa inv\xE1lido.");return`https://covers.openlibrary.org/b/id/${e}-M.jpg?default=false`}function Ue(e){let s=new Set;return(Array.isArray(e?.docs)?e.docs:[]).flatMap(a=>!a||!Number.isSafeInteger(a.cover_i)||a.cover_i<1||a.cover_i>1e9||s.has(a.cover_i)||typeof a.title!="string"||!a.title.trim()?[]:(s.add(a.cover_i),[{id:a.cover_i,title:H(a.title),author:(Array.isArray(a.author_name)?a.author_name:[]).filter(o=>typeof o=="string").slice(0,3).map(H).join(", "),work:typeof a.key=="string"&&/^\/works\/OL\d+W$/.test(a.key)?a.key:""}])).slice(0,6)}var X=new WeakMap,Q=new Map,Ge=0,_e=0,Qe=e=>X.get(e)||null;async function Ft(e,s,a){let o=Je(e,s),t=Q.get(o);if(t&&Date.now()-t.time<6e5)return t.results;if(Date.now()<_e)throw Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");let n=Math.max(0,Ge-Date.now());n&&await new Promise((l,p)=>{let c=setTimeout(d,n);function d(){a.removeEventListener("abort",r),l()}function r(){clearTimeout(c),p(new DOMException("Cancelado","AbortError"))}a.addEventListener("abort",r,{once:!0})}),a.throwIfAborted(),Ge=Date.now()+1100;let i=await fetch(o,{signal:a,credentials:"omit",referrerPolicy:"no-referrer"});if(i.status===429)throw _e=Date.now()+6e4,Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");if(!i.ok)throw Error("N\xE3o foi poss\xEDvel consultar as capas agora. Tente novamente.");let u=Ue(await i.json());return Q.set(o,{time:Date.now(),results:u}),Q.size>30&&Q.delete(Q.keys().next().value),u}async function Nt(e,s,a){let o=await fetch(me(e),{signal:s,credentials:"omit",referrerPolicy:"no-referrer"});if(!o.ok)throw Error("Essa capa n\xE3o est\xE1 dispon\xEDvel. Escolha outra.");let t=await o.blob();if(!/^image\/(jpeg|png|webp)$/i.test(t.type)||!t.size||t.size>5*1024*1024)throw Error("A imagem da capa n\xE3o \xE9 v\xE1lida. Escolha outra.");let n=URL.createObjectURL(t),i=new Image;try{if(i.src=n,await i.decode(),s.throwIfAborted(),!i.naturalWidth||!i.naturalHeight||i.naturalWidth*i.naturalHeight>16e6)throw Error("Imagem muito grande. Escolha outra capa.");let u=Math.min(1,360/i.naturalWidth,540/i.naturalHeight),l=a.createElement("canvas");return l.width=Math.max(1,Math.round(i.naturalWidth*u)),l.height=Math.max(1,Math.round(i.naturalHeight*u)),l.getContext("2d").drawImage(i,0,0,l.width,l.height),l.toDataURL("image/jpeg",.85)}finally{URL.revokeObjectURL(n)}}function Xe(e,s){let a=()=>{};function o(){a();let t=e.querySelector('#bf:not([data-k="art"])'),n=t?.querySelector("[data-online-covers]");if(!n)return;let i=t.elements.title,u=t.elements.author,l=t.elements.coverMode,p=n.querySelector("[data-cover-auto]"),c=n.querySelector("[data-cover-search]"),d=n.querySelector("[data-cover-status]"),r=n.querySelector("[data-cover-results]");p.checked=s.getItem("readtrack.covers.auto")!=="false";let m,g,y,A=0,$=!1,b=v=>!$&&t.isConnected&&A===v;function h(){delete t.dataset.onlineCoverPending,clearTimeout(m),clearTimeout(y),g?.abort(),A++,c.disabled=!1,n.removeAttribute("aria-busy")}a=()=>{$=!0,h()};function q(){d.textContent="Sem conex\xE3o. Voc\xEA pode cadastrar o livro sem capa ou escolher uma imagem do dispositivo."}async function w(v,f){h();let k=A;g=new AbortController;let E=g.signal;y=setTimeout(()=>g.abort(),15e3),t.dataset.onlineCoverPending="true",n.setAttribute("aria-busy","true"),d.textContent="Salvando a imagem no dispositivo\u2026";try{let j=await Nt(v.id,E,e);if(!b(k))return;X.set(t,{image:j,source:"Open Library",work:v.work}),l.value="online",t.querySelector("#cover-upload").hidden=!0;for(let x of r.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===f));d.textContent="Capa selecionada. Salve o livro para aplicar."}catch(j){b(k)&&(d.textContent=j.name==="AbortError"?"A imagem demorou a responder. Tente novamente.":j.message)}finally{b(k)&&(delete t.dataset.onlineCoverPending,clearTimeout(y),n.removeAttribute("aria-busy"))}}function M(v){r.replaceChildren();let f=v.length;for(let k of v){let E=e.createElement("button");E.type="button",E.className="online-cover-card",E.setAttribute("aria-label","Usar capa de "+k.title+(k.author?" \u2014 "+k.author:"")),E.setAttribute("aria-pressed","false");let j=e.createElement("img");j.alt="Capa de "+k.title,j.loading="lazy",j.crossOrigin="anonymous",j.referrerPolicy="no-referrer",j.src=me(k.id),j.onerror=()=>{!E.isConnected||!t.isConnected||(E.hidden=!0,--f||(d.textContent="As capas encontradas n\xE3o est\xE3o dispon\xEDveis. Tente outro t\xEDtulo ou escolha uma imagem."))};let x=e.createElement("strong");x.textContent=k.title;let D=e.createElement("small");D.textContent=k.author||"Autor n\xE3o informado",E.append(j,x,D),E.onclick=()=>w(k,E),r.append(E)}d.textContent=v.length?"Escolha a capa da sua edi\xE7\xE3o.":"Nenhuma capa encontrada. Confira o t\xEDtulo e o autor ou escolha uma imagem do dispositivo."}async function S(v=!1){if(h(),!t.isConnected||!v&&(!p.checked||l.value!=="online"))return;if(H(i.value).length<(v?1:3)){d.textContent="Digite o t\xEDtulo para buscar uma capa.";return}if(!navigator.onLine)return q();let f=A;g=new AbortController,y=setTimeout(()=>g.abort(),15e3);let k=g.signal;c.disabled=!0,n.setAttribute("aria-busy","true"),d.textContent="Buscando capas na Open Library\u2026";try{let E=await Ft(i.value,u.value,k);b(f)&&M(E)}catch(E){b(f)&&(d.textContent=E.name==="AbortError"?"A busca demorou a responder. Tente novamente.":E instanceof TypeError?"N\xE3o foi poss\xEDvel consultar as capas. Confira a conex\xE3o e tente novamente.":E.message)}finally{b(f)&&(clearTimeout(y),c.disabled=!1,n.removeAttribute("aria-busy"))}}function P(){h(),X.delete(t),r.replaceChildren(),d.textContent="",p.checked&&l.value==="online"&&H(i.value).length>=3&&(m=setTimeout(()=>S(),1100))}t.addEventListener("input",v=>{(v.target===i||v.target===u)&&P()}),l.addEventListener("change",()=>{h(),l.value==="online"?P():(r.replaceChildren(),d.textContent="",X.delete(t))}),p.onchange=()=>{s.setItem("readtrack.covers.auto",String(p.checked)),p.checked?X.has(t)||P():(h(),d.textContent="Busca autom\xE1tica desativada. Use Buscar quando quiser.")},c.onclick=()=>S(!0),t.addEventListener("submit",v=>{t.dataset.onlineCoverPending&&(v.preventDefault(),v.stopImmediatePropagation(),d.textContent="Aguarde a imagem terminar de carregar antes de salvar.")},!0),l.value==="online"&&P()}e.addEventListener("readtrack:render",o),o()}var Ze=`/* Reading settings, focus tools and the physical shelf share one quiet visual language. */
:root[data-surface-style=glass]{--glass-panel:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);--glass-edge:color-mix(in srgb,var(--ink) 12%,transparent)}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv){background:var(--glass-panel);border-color:var(--glass-edge);backdrop-filter:blur(22px) saturate(1.05);-webkit-backdrop-filter:blur(22px) saturate(1.05);box-shadow:0 12px 40px #0000000e}
.library-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}.library-view-switch{display:flex;gap:4px;padding:4px;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:12px}.library-view-switch button{border:0;box-shadow:none;background:transparent;padding:8px 12px;font-size:12px;white-space:nowrap}.library-view-switch [aria-pressed=true]{background:var(--surface);box-shadow:0 1px 6px #0001;color:var(--ink)}.library-search{display:flex;align-items:center;flex:1;min-width:200px;gap:8px;padding:8px 12px;background:color-mix(in srgb,var(--surface) 75%,transparent);border:1px solid var(--rule);border-radius:12px}.library-search svg{width:16px;height:16px;flex:none;color:var(--secondary)}.library-search #q{width:100%;min-width:0;border:0;padding:0;background:transparent;box-shadow:none;font-size:12px}.library-search:focus-within{outline:2px solid var(--brand);outline-offset:2px}.library-search #q:focus{outline:none}.library-add{font-size:12px}.library-filters{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:24px}.library-filters .tabs{margin:0;flex:1}.library-filters select{font-size:12px;max-width:180px;min-height:36px}.shelf-room{--shelf-wall:light-dark(#faf6ef,#181c22);--shelf-wood:light-dark(#e8dfcd,#37382f);border-radius:24px;padding:24px 24px 32px;background:var(--shelf-wall);border:1px solid var(--rule);box-shadow:inset 0 2px 12px #00000008;min-width:0}html[data-surface-style=glass] .shelf-room{background:color-mix(in srgb,var(--shelf-wall) var(--workspace-alpha),transparent);border-color:var(--glass-edge);backdrop-filter:blur(22px)}.book-shelf{min-width:0;margin:0 0 32px}.book-shelf:last-child{margin-bottom:0}.shelf-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}.shelf-heading h3{font-size:12px;font-weight:500;color:var(--secondary);margin:0}.shelf-heading>span{font-size:11px;color:var(--secondary)}#pg .shelf-more{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;box-shadow:none;font-size:10px;min-height:28px;padding:4px 0}.shelf-more svg{width:12px;height:12px}.shelf-track{display:flex;align-items:flex-end;gap:clamp(16px,3vw,40px);padding:8px 16px 16px;overflow-x:auto;scrollbar-width:thin;scroll-snap-type:x proximity;background:linear-gradient(180deg,transparent calc(100% - 13px),color-mix(in srgb,var(--shelf-wood) 80%,white) calc(100% - 13px),var(--shelf-wood) calc(100% - 5px),color-mix(in srgb,var(--shelf-wood) 80%,black) 100%);box-shadow:0 12px 12px -9px #0003;border-radius:0 0 3px 3px;min-height:158px}#pg .shelf-track .shelf-book{position:relative;display:block;flex:0 0 clamp(72px,8vw,96px);width:clamp(72px,8vw,96px);padding:0;margin:0;border:0;border-radius:3px;background:transparent;box-shadow:none;scroll-snap-align:start;transition:transform 180ms ease}.shelf-book .cov{display:block;width:100%;height:auto;aspect-ratio:2/3;margin:0;border-radius:3px;overflow:hidden;box-shadow:2px 3px 6px #0004,-1px 0 2px #fff2}.shelf-book .cov img{display:block;object-fit:cover;width:100%;height:100%;margin:0}.shelf-book .generated-cover{display:grid;place-items:center}.shelf-book .generated-cover>span{display:grid;place-items:center;width:100%;height:100%}.shelf-book .generated-cover svg{width:36%;height:36%;stroke-width:1.25}#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:translateY(-5px)}
#study-dialog.reader-settings-mode{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);padding:24px;border:1px solid var(--rule);border-radius:28px;color:var(--ink)}#study-dialog.reader-settings-mode #study-heading{font-size:16px;margin:8px 0 24px;font-weight:500}#study-close{float:right}#study-dialog.reader-settings-mode #study-close{border:0;background:transparent;box-shadow:none;padding:6px 8px;font-size:12px}#pdf-settings{gap:16px}.reader-preview-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;background:var(--ground);border:1px solid var(--rule);border-radius:22px;min-height:160px;overflow:hidden}.reader-preview-card canvas{display:block;width:auto;height:160px;max-width:100%;object-fit:contain;filter:url(#page-tones);border-radius:4px}.reader-preview-card canvas[hidden]{display:none}.reader-preview-card p{font-size:11px;line-height:1.5;color:var(--secondary);text-align:center;margin:0;max-width:100%;overflow-wrap:anywhere}.reader-theme-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;border:0;padding:0;margin:0}.reader-theme-presets legend{font-size:12px;color:var(--secondary);padding:0 0 12px}.reader-theme-presets button{display:flex;flex-direction:column;gap:8px;align-items:center;padding:12px 8px;border:1px solid transparent;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:16px;font-size:12px}.reader-theme-presets svg{width:18px;height:18px;stroke-width:1.5}.reader-theme-presets [aria-pressed=true]{border-color:var(--brand)}.reader-settings-card{display:grid;gap:12px;padding:16px;background:color-mix(in srgb,var(--ground) 65%,transparent);border:1px solid var(--rule);border-radius:20px}.reader-settings-card label{color:var(--secondary);font-size:12px}.reader-settings-zoom{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px}.reader-settings-zoom>div{display:flex;align-items:center;gap:8px}.reader-settings-zoom button{display:grid;place-items:center;box-shadow:none;background:transparent;border:0;padding:8px}.reader-settings-zoom svg{width:16px;height:16px}.reader-settings-zoom output{font-size:14px;font-variant-numeric:tabular-nums;min-width:42px;text-align:center}.reader-settings-advanced>summary{font-size:12px;color:var(--secondary);cursor:pointer;padding:8px}.reader-settings-advanced .reader-settings-card{margin-top:8px}.reader-environment-link{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;background:transparent;box-shadow:none;border:0;padding:12px}.reader-environment-link svg{width:16px;height:16px}.reader-settings-mode #study-tools[hidden],.reader-settings-mode #results:empty{display:none!important}
#focus-dock{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:8px;position:fixed;left:12px;right:auto;top:50%;transform:translateY(-50%);width:56px;height:auto;max-height:calc(100dvh - 24px);padding:8px;border:1px solid var(--rule);border-radius:999px;background:var(--surface);box-shadow:0 8px 24px #0002;z-index:16}#focus-dock[hidden]{display:none}html[data-surface-style=glass] #focus-dock{background:var(--glass-panel);backdrop-filter:blur(22px);border-color:var(--glass-edge)}#focus-tools{box-sizing:border-box;display:flex;flex-direction:column;gap:4px;max-height:calc(100dvh - 88px);max-width:none;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;transform:none}#focus-tools button{display:grid;place-items:center;flex:none;min-width:36px;min-height:36px;width:36px;height:36px;padding:8px;border:0;border-radius:50%;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent)}#focus-tools button:hover{background:color-mix(in srgb,var(--ink) 12%,transparent)}#focus-tools svg{width:18px;height:18px;stroke-width:1.5}#focus-handle{position:static;display:grid;place-items:center;transform:none;inset:auto;flex:none;width:36px;height:36px;min-height:36px;padding:8px;background:color-mix(in srgb,var(--ink) 14%,transparent);color:var(--ink);box-shadow:inset 0 1px 2px #fff2;border:0;border-radius:50%}#focus-handle svg{width:18px;height:18px;stroke-width:1.5}#focus-dock.retracted{width:56px;height:56px;padding:8px}#focus-dock.retracted #focus-tools{display:none;transform:none;opacity:0}#focus-dock.retracted #focus-handle svg{transform:rotate(180deg)}#focus-dock[data-position=side]{left:auto;right:12px;top:50%;transform:translateY(-50%);padding:8px}#focus-dock[data-position=side] #focus-handle{position:static;inset:auto;transform:none;width:36px;height:36px}#focus-dock[data-position=side].retracted{width:56px;height:56px}#focus-dock[data-position=left]{left:12px;right:auto}#focus-dock[data-position=top]{left:50%;right:auto;top:12px;transform:translateX(-50%);flex-direction:row;width:auto;max-width:calc(100vw - 24px);padding:8px}#focus-dock[data-position=top] #focus-tools{flex-direction:row;max-height:none;max-width:calc(100vw - 88px);overflow-x:auto;overflow-y:hidden}#focus-dock[data-position=top].retracted{width:56px;height:56px}.reader-focus:has(#focus-dock[data-position=left]) #reader{padding:16px 16px 16px 80px}.reader-focus:has(#focus-dock[data-position=side]) #reader{padding:16px 80px 16px 16px}.reader-focus:has(#focus-dock[data-position=top]) #reader{padding:80px 16px 16px}.reader-focus aside:not([hidden]){top:16px;bottom:16px;width:min(336px,calc(100vw - 104px));border-radius:20px}.reader-focus:has(#focus-dock[data-position=side]) aside{right:80px}.reader-focus #study-dialog .reader-settings-card header{display:flex}
@media(max-width:600px){.library-toolbar{gap:8px}.library-view-switch{flex:none}.library-view-switch button{font-size:11px;padding:8px}.library-search{order:3;flex-basis:100%}.library-add{margin-left:auto}.library-add+.library-add{margin-left:0}.library-filters{gap:8px}.library-filters .tabs{flex-basis:100%}.library-filters select{flex:1;min-width:0;max-width:none}.shelf-room{padding:16px 12px 24px}.shelf-track{gap:20px;padding-inline:12px;min-height:132px}.book-shelf{margin-bottom:24px}.shelf-book .cov{aspect-ratio:2/3}#study-dialog.reader-settings-mode{padding:16px;border-radius:24px}.reader-preview-card{padding:16px}.reader-preview-card canvas{height:140px}}
@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book,#focus-tools{transition:none}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface)}}
.reader-focus #find-bar{position:fixed;top:16px;left:88px;right:16px;width:auto;max-width:600px;border-radius:20px;padding:12px;background:var(--surface)}.reader-focus:has(#focus-dock[data-position=side]) #find-bar{left:16px;right:88px}.reader-focus:has(#focus-dock[data-position=top]) #find-bar{top:88px;left:16px;right:16px}html[data-surface-style=glass] .reader-focus #find-bar{background:var(--glass-panel);backdrop-filter:blur(22px)}
.shelf-track{--shelf-columns:6;--shelf-gap:32px;display:grid;grid-auto-flow:column;grid-template-columns:repeat(var(--shelf-columns),minmax(0,1fr));grid-auto-columns:calc((100% - (var(--shelf-columns) - 1)*var(--shelf-gap))/var(--shelf-columns));gap:var(--shelf-gap)}#pg .shelf-track .shelf-book{width:100%;max-width:96px;min-width:0;justify-self:center}.library-filters .tabs button{border:0;box-shadow:none;background:transparent;font-size:12px;padding:8px 12px}.library-filters .tabs .on{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink)}.library-toolbar .library-add{box-shadow:none;border:1px solid var(--rule);background:transparent}body:not(.nt):has(#library-items) #nv{border-right:1px dashed var(--rule);border-radius:24px 0 0 24px}@media(max-width:600px){.shelf-track{--shelf-columns:3;--shelf-gap:20px}}
.reader-preview-card{gap:12px;padding:16px}.reader-preview-card canvas{width:100%;height:auto;max-height:160px;object-fit:contain}#pdf-settings .reader-settings-card{gap:8px}#pdf-settings .reader-settings-card>label{margin:0;font-size:12px}#pdf-settings .reader-settings-card>select{margin:0;min-height:36px;font-size:12px;padding:8px 12px}#study-dialog.reader-settings-mode #study-heading{margin-bottom:16px}
.reader-header{position:relative;z-index:var(--z-bar);overflow:visible}
.reader-focus #find-bar{z-index:var(--z-menu)}#focus-dock:is([data-position=left],[data-position=side]){top:max(12px,calc((100dvh - 624px)/2));transform:none}#focus-dock{overflow:hidden}@media(max-width:600px){.reader-focus #find-bar{left:12px;right:12px;max-width:none;padding:8px;gap:4px}.reader-focus #find-query{min-width:0;flex:1}.reader-focus #find-count{font-size:11px;white-space:nowrap}}
.library-persistence{display:block;font-size:12px;line-height:1.5;margin:0 0 16px}.library-persistence:empty{display:none}html[data-motion=off] #focus-dock,html[data-motion=off] #focus-tools,html[data-motion=off] .shelf-book{transition:none!important}html[data-motion=off] #pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}}

.touch-highlight{position:fixed;z-index:200;bottom:max(24px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:12px 20px;border-radius:24px;background:var(--highlight);color:var(--on-action,#fff);box-shadow:0 4px 24px #0003} .touch-highlight[hidden]{display:none}
@media(max-width:480px){#focus-dock[data-position="top"]{max-width:calc(100vw - 16px)}#focus-tools{max-height:calc(100dvh - 96px);overflow:auto} .textLayer{touch-action:pan-x pan-y;user-select:text;-webkit-user-select:text}}

.demo-banner{position:fixed;z-index:9999;bottom:8px;left:50%;transform:translateX(-50%);border-radius:16px;padding:8px 16px;background:#18191dee;color:#fff;font:12px system-ui;max-width:90vw;text-align:center}

.demo-recap{margin-block:24px;display:grid;justify-items:center;gap:16px;text-align:center}.demo-recap canvas{max-width:100%;width:270px;height:auto;border-radius:16px}.settings-advanced>summary{padding:16px 0;cursor:pointer;font-weight:500}.settings-advanced[open]>summary{margin-bottom:8px}

@keyframes focus-tools-enter{from{opacity:.8}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) #focus-dock:not(.retracted) #focus-tools{animation:focus-tools-enter 140ms var(--ease)}}
`;C();function et(e,s){let a=e.createElement("dialog");a.className="manual-reading-dialog",a.setAttribute("aria-labelledby","manual-reading-title"),a.innerHTML=`<form><header class="manual-reading-heading"><div><h2 id="manual-reading-title">Registrar leitura</h2><p class="manual-reading-book"></p></div><button type="button" data-manual-close aria-label="Fechar registro de leitura">${T.close}</button></header><div class="manual-reading-fields"><label for="manual-reading-date">Data da leitura<input id="manual-reading-date" name="date" type="date" min="1970-01-01" required></label><div class="manual-reading-quantities"><label for="manual-reading-pages">P\xE1ginas lidas<input id="manual-reading-pages" name="pages" type="number" min="0" max="1000000" step="1" placeholder="0" inputmode="numeric"></label><label for="manual-reading-minutes">Tempo em minutos<input id="manual-reading-minutes" name="minutes" type="number" min="0" max="1440" step="1" placeholder="0" inputmode="numeric"></label></div><p class="manual-reading-hint">Informe p\xE1ginas ou tempo. A leitura entra nos seus totais, sem contar como Pomodoro.</p><details class="manual-reading-position"><summary>Atualizar p\xE1gina do livro (opcional)</summary><label for="manual-reading-position">P\xE1gina atual<input id="manual-reading-position" name="position" type="number" min="0" max="1000000" step="1" inputmode="numeric"></label><p class="manual-reading-hint">Deixe em branco para manter a posi\xE7\xE3o atual. Editar um registro antigo n\xE3o altera a posi\xE7\xE3o automaticamente.</p></details></div><section class="manual-reading-delete" hidden><p>Excluir este registro de leitura?</p><p class="manual-reading-hint">As p\xE1ginas e o tempo sair\xE3o dos totais. A posi\xE7\xE3o do livro ser\xE1 mantida.</p><div><button type="button" data-manual-keep>Manter registro</button><button type="button" class="button-destructive" data-manual-confirm-delete>Excluir registro</button></div></section><p class="manual-reading-error" role="alert"></p><footer class="manual-reading-actions"><button type="button" data-manual-delete class="button-destructive" hidden>Excluir</button><div><button type="button" data-manual-close>Cancelar</button><button type="submit" class="pri">Salvar leitura</button></div></footer></form>`,e.body.append(a);let o=a.querySelector("form"),t=a.querySelector(".manual-reading-error"),n=a.querySelector(".manual-reading-fields"),i=a.querySelector(".manual-reading-actions"),u=a.querySelector(".manual-reading-delete"),l=o.elements.date,p=o.elements.pages,c=o.elements.minutes,d=o.elements.position,r,m,g,y=!1,A=new Map,$=w=>w?.message||"N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente.";function b(w){y=w,o.setAttribute("aria-busy",String(w));for(let M of o.querySelectorAll("button,input"))w?(A.set(M,M.disabled),M.disabled=!0):M.disabled=A.get(M)||!1;w||A.clear()}function h(w){n.hidden=i.hidden=w,u.hidden=!w,t.textContent="",a.querySelector(w?"[data-manual-confirm-delete]":"[data-manual-delete]").focus()}e.addEventListener("click",w=>{let M=w.target.closest("[data-manual-reading],[data-manual-edit]");if(!M||e.querySelector("dialog[open]"))return;let S;try{S=s.manualReadingSnapshot(M.dataset.bookId,M.dataset.manualEdit)}catch(P){let v=M.parentElement.querySelector("[data-manual-open-error]");v||(v=e.createElement("p"),v.dataset.manualOpenError="",v.setAttribute("role","alert"),M.after(v)),v.textContent=$(P);return}g=M,r=S.book.id,m=S.session?.id||null,o.reset(),t.textContent="",n.hidden=i.hidden=!1,u.hidden=!0,a.querySelector("#manual-reading-title").textContent=m?"Editar leitura":"Registrar leitura",a.querySelector(".manual-reading-book").textContent=S.book.title,l.max=pe(),l.value=S.session?.manualDate||pe(),p.value=S.session?S.session.pagesRead:"",c.value=S.session?Math.round(S.session.duration/6e4):"",d.value="",d.max=S.book.totalPages||1e6,d.placeholder=String(S.book.currentPage),d.disabled=!S.book.exists,a.querySelector(".manual-reading-position").hidden=!S.book.exists,a.querySelector(".manual-reading-position").open=!1,a.querySelector("[data-manual-delete]").hidden=!m,a.showModal(),l.focus()});async function q(w=!1){if(y||!w&&!o.reportValidity())return;let M={date:l.value,pages:p.value,minutes:c.value,position:d.value};t.textContent="",b(!0);try{w?await s.removeManualReading(m):await s.saveManualReading(r,M,m),a.close()}catch(S){t.textContent=$(S)}finally{b(!1)}}o.addEventListener("submit",w=>{w.preventDefault(),q()}),a.addEventListener("click",w=>{y||(w.target.closest("[data-manual-close]")&&a.close(),w.target.closest("[data-manual-delete]")&&h(!0),w.target.closest("[data-manual-keep]")&&h(!1),w.target.closest("[data-manual-confirm-delete]")&&q(!0))}),a.addEventListener("cancel",w=>{y&&w.preventDefault()}),a.addEventListener("close",()=>{let w=[...e.querySelectorAll("[data-manual-edit],[data-manual-reading]")];((m?w.find(S=>S.dataset.manualEdit===m):w.find(S=>S.dataset.bookId===r))||(g?.isConnected?g:null)||e.querySelector("#session-history summary"))?.focus({preventScroll:!0})}),a.addEventListener("keydown",w=>{if(w.key!=="Tab")return;let M=[...o.querySelectorAll("button,input,summary")].filter(v=>!v.disabled&&v.getClientRects().length),S=M[0],P=M.at(-1);w.shiftKey&&e.activeElement===S?(w.preventDefault(),P.focus()):!w.shiftKey&&e.activeElement===P&&(w.preventDefault(),S.focus())})}C();C();C();function tt(e,s=0){let a=Math.max(0,Number(e)||0),o=Math.max(0,Number(s)||0);if(!a&&!o)return 0;let t=a/6e4;return t<15?1:t<30?2:t<60?3:t<120?4:5}var W=["Sem leitura","Menos de 15 min","15\u201329 min","30\u201359 min","60\u2013119 min","120 min ou mais"];var F=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,at=e=>Number.isFinite(Number(e))&&Number(e)>0?Number(e):0;function oe(e,s,a=new Date){if(!Number.isInteger(s)||s<1900||s>a.getFullYear())throw Error("Ano inv\xE1lido.");let o=new Date(s,0,1),t=new Date(s+1,0,1),n={},i=new Set,u=0,l=0;for(let c of e||[]){let d=Number(c.startTime);if(!Number.isFinite(d)||d<+o||d>=+t||d>+a||c.id&&i.has(c.id))continue;c.id&&i.add(c.id);let r=Math.floor(at(c.pagesRead)),m=at(c.duration);if(!r&&!m)continue;let g=F(new Date(d)),y=n[g]||(n[g]={pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0});y.pages+=r,y.duration+=m,y.sessions++,c.source!=="manual"&&y.pomodoroSessions++,u+=r,l+=m}for(let c of Object.values(n))c.level=tt(c.duration,c.pages);let p=[];for(let c=new Date(o);c<t;c.setDate(c.getDate()+1)){let d=F(c);p.push({date:d,future:c>a,...n[d]||{pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0}})}return{year:s,days:p,pages:u,duration:l,activeDays:Object.keys(n).length,offset:(o.getDay()+6)%7,weeks:Math.ceil(((o.getDay()+6)%7+p.length)/7)}}function rt(e,s){let a=e.defaultView,o=new Date,t=F(o),n=t,i=(d,r,m)=>{let g=e.createElement(d);return r!==void 0&&(g.textContent=r),m&&(g.className=m),g},u=d=>{let r=Math.floor(d/6e4);return r>=60?`${Math.floor(r/60)}h ${String(r%60).padStart(2,"0")}min`:`${r} min`};function l(){let d=new Date,r=F(d),m=e.querySelector("[data-overview-block=date]");m&&m.dataset.date!==r&&(m.dataset.date=r,m.replaceChildren(i("span",d.toLocaleDateString("pt-BR",{weekday:"long"}),"widget-label"),i("strong",String(d.getDate()).padStart(2,"0"),"widget-number"),i("span",d.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),"widget-label")));let g=e.querySelector("[data-overview-block=clock]");if(g){if(!g.children.length){let $=i("span",void 0,"widget-clock-icon");$.innerHTML=T.read,g.append(i("span","Hor\xE1rio local","widget-label"),i("time","","widget-number"),$)}let y=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),A=g.querySelector("time");A.textContent!==y&&(A.textContent=y),A.dateTime=d.toISOString()}r!==n&&(n=r,p())}function p(d){let r=e.querySelector("[data-overview-block=calendar]");if(!r)return;let m=new Date,g=o.getFullYear(),y=o.getMonth(),A=g<=m.getFullYear()?oe(s.monthlyShareSnapshot().sessions,g,m):{days:[]},$=new Map(A.days.map(x=>[x.date,x])),b=new Date(g,y+1,0).getDate(),h=(new Date(g,y,1).getDay()+6)%7;r.replaceChildren();let q=i("div",void 0,"widget-calendar-heading"),w=i("h2",o.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}));w.setAttribute("aria-live","polite");function M(x){o=new Date(g,y+x,1),t=F(o),p(t)}for(let[x,D,z]of[["left","M\xEAs anterior",-1],["right","Pr\xF3ximo m\xEAs",1]]){let R=i("button");R.type="button",R.innerHTML=T[x],R.setAttribute("aria-label",D),R.dataset.widgetMonth=String(z),R.onclick=()=>M(z),z<0?q.append(R,w):q.append(R)}r.append(q);let S=i("div",void 0,"widget-month-grid");S.setAttribute("role","group"),S.setAttribute("aria-label","Dias de "+w.textContent);for(let x of["S","T","Q","Q","S","S","D"]){let D=i("span",x);D.setAttribute("aria-hidden","true"),S.append(D)}for(let x=0;x<h;x++)S.append(i("span"));t.startsWith(`${g}-${String(y+1).padStart(2,"0")}-`)||(t=F(new Date(g,y,1)));let P=i("p",void 0,"widget-month-detail");P.setAttribute("role","status");let v=[];function f(x,D=!1){t=x;let z=$.get(x)||{pages:0,duration:0,sessions:0},R=new Date(x+"T12:00");P.textContent=R.toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${z.pages} p\xE1ginas \xB7 ${Math.floor(z.duration/6e4)} min \xB7 ${z.sessions} sess\xF5es`;for(let I of v)I.tabIndex=I.dataset.date===x?0:-1,I.setAttribute("aria-pressed",String(I.dataset.date===x));D&&v.find(I=>I.dataset.date===x)?.focus({preventScroll:!0})}for(let x=1;x<=b;x++){let D=new Date(g,y,x),z=F(D),R=$.get(z)||{pages:0,duration:0,sessions:0,level:0},I=i("button",x,"widget-month-day l"+R.level);I.type="button",I.dataset.date=z,I.setAttribute("aria-label",D.toLocaleDateString("pt-BR")+`, ${R.pages} p\xE1ginas, ${Math.floor(R.duration/6e4)} minutos, ${R.sessions} sess\xF5es`),z===F(m)&&I.setAttribute("aria-current","date"),D>m&&(I.dataset.future="true"),I.dataset.tipHeading=D.toLocaleDateString("pt-BR"),I.dataset.tip=`${R.pages} p\xE1ginas \xB7 ${Math.floor(R.duration/6e4)} min \xB7 ${R.pomodoroSessions||0} sess\xF5es de Pomodoro`,I.onclick=()=>f(z),I.onkeydown=N=>{let Y={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};if(N.key==="PageUp"||N.key==="PageDown"){N.preventDefault(),M(N.key==="PageUp"?-1:1);return}let U=x;if(N.key in Y)U+=Y[N.key];else if(N.key==="Home")U=x-(x-1+h)%7;else if(N.key==="End")U=x+6-(x-1+h)%7;else return;N.preventDefault();let K=new Date(g,y,U);K.getMonth()!==y?(o=new Date(K.getFullYear(),K.getMonth(),1),t=F(K),p(t)):f(F(K),!0)},v.push(I),S.append(I)}r.append(S);let k=i("div",void 0,"widget-calendar-footer"),E=i("div",void 0,"activity-legend");E.setAttribute("aria-label","Escala de leitura");for(let x=0;x<W.length;x++){let D=i("i",void 0,"level-"+x);D.dataset.tip=W[x],D.setAttribute("aria-label",W[x]),E.append(D)}let j=i("button","Hoje");j.type="button",j.dataset.widgetToday="",j.onclick=()=>{o=new Date,t=F(o),p(t)},k.append(E,j),r.append(k,P),f(t,!!d)}function c(){let d=e.querySelector(".reading-share-menu,.library-share");d&&e.querySelector("#hd")?.append(d),l(),p();let r=e.querySelector("[data-overview-block=time]");if(r){let m=Date.now(),g=s.monthlyShareSnapshot().sessions.reduce((y,A)=>{let $=Number(A.startTime),b=Number(A.duration);return y+(Number.isFinite($)&&$<=m&&Number.isFinite(b)&&b>0?b:0)},0);r.replaceChildren(i("span","Tempo de leitura","widget-label"),i("strong",u(g),"widget-number"),i("span","Acumulado na biblioteca","widget-label"))}}e.addEventListener("readtrack:render",c),e.defaultView.addEventListener("readtrack-workspace",()=>{l()}),e.addEventListener("click",d=>{d.target.closest(".reading-share-menu")||e.querySelectorAll(".reading-share-menu[open]").forEach(r=>r.open=!1)}),e.addEventListener("keydown",d=>{if(d.key==="Escape"){let r=e.querySelector(".reading-share-menu[open]");r&&(r.open=!1,r.querySelector("summary").focus())}}),a.setInterval(l,3e4),e.addEventListener("visibilitychange",()=>{e.hidden||l()}),c()}C();var ot=["Direito","Psicologia","Filosofia","Hist\xF3ria","Ci\xEAncias","Sa\xFAde","Biologia e natureza","Tecnologia","Matem\xE1tica e estat\xEDstica","Neg\xF3cios e gest\xE3o","Economia e finan\xE7as","Marketing e comunica\xE7\xE3o","Educa\xE7\xE3o e concursos","Literatura e fic\xE7\xE3o","Arte e design","Poesia","Religi\xE3o e espiritualidade","Biografias","Geografia e viagens","Idiomas","Engenharia e arquitetura","M\xFAsica","Esportes","Culin\xE1ria","Desenvolvimento pessoal","Outros"];C();C();function Z(e){return T[e]||""}document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=Z(e.dataset.icon));var Vt=[[/direito|jurid|legisl|constituc/,"scale",215],[/psicolog|neuro|comportament/,"brain",285],[/filosof|etica|logica/,"compass",245],[/historia|arqueolog/,"landmark",30],[/ciencia|quimica|fisica|pesquisa/,"flask",185],[/medicina|saude|enferm|nutri/,"heart",350],[/biolog|natureza|ecolog|ambient/,"leaf",140],[/tecnolog|program|informat|comput/,"code",210],[/matemat|estatistica|calculo/,"sigma",235],[/negocio|administr|gestao|empreend/,"briefcase",195],[/financ|econom|invest/,"coins",155],[/marketing|publicidade|comunic/,"megaphone",15],[/educa|pedagog|estud|concurso/,"graduation",200],[/literatura|romance|ficcao|fantasia/,"feather",320],[/arte|design|pintura/,"palette",275],[/poesia|poema/,"flower",335],[/relig|espirit|teolog/,"sparkles",45],[/biografia|memoria/,"person",25],[/geograf|viagem|turismo/,"globe",175],[/idioma|lingua|ingles|portugues/,"languages",220],[/engenharia|arquitet|construc/,"ruler",35],[/musica|musical/,"music",260],[/esporte|exercicio|fitness/,"activity",125],[/culinaria|gastronom|receita/,"chef",20],[/autoajuda|desenvolvimento pessoal|habito/,"sprout",160]];function it(e){let s=String(e.category||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),a=Vt.find(([n])=>n.test(s)),o=0;for(let n of String(e.id||e.title||""))o=o*31+n.charCodeAt(0)>>>0;let t=["book","bookmark-cover","layers","library-cover","notebook"];return{symbol:Z(e.kind==="article"?"file":a?.[1]||t[o%t.length]),hue:((a?.[2]??o%360)+(o%3-1)*8+360)%360}}C();function ge(e){let s=0;function a(t){let n=t.closest(".number-control");if(!n)return;let i=t.valueAsNumber,u=t.min===""?NaN:Number(t.min),l=t.max===""?NaN:Number(t.max),p=(t.step.split(".")[1]||"").length,c=Math.min(18,Math.max(4,t.value.length,Number.isFinite(u)?String(u).length:0,Number.isFinite(l)?String(l).length+(p?p+1:0):0));n.style.getPropertyValue("--number-digits")!==String(c)&&n.style.setProperty("--number-digits",c);for(let d of n.querySelectorAll("[data-direction]")){let r=t.matches(":disabled")||t.readOnly||Number.isFinite(i)&&(+d.dataset.direction>0?Number.isFinite(l)&&i>=l:Number.isFinite(u)&&i<=u);d.disabled!==r&&(d.disabled=r)}}function o(){for(let t of e.querySelectorAll("input[type=number]:not([data-set])")){if(t.closest(".number-control")){a(t);continue}t.id||(t.id=t.dataset.id?"reading-page-"+t.dataset.id:"number-field-"+ ++s);let n=t.getAttribute("aria-label")||t.closest("label")?.textContent.trim()||t.placeholder||(t.classList.contains("pg")?"P\xE1gina atual":"Valor");t.setAttribute("aria-label",n),t.style.removeProperty("width");let i=e.createElement("span");i.className="number-control",t.before(i),i.append(t);let u=e.createElement("span");u.className="number-arrows",i.append(u);for(let[l,p]of[[1,"plus"],[-1,"minus"]]){let c=e.createElement("button");c.type="button",c.dataset.direction=l,c.innerHTML=Z(p),c.setAttribute("aria-label",(l>0?"Aumentar ":"Diminuir ")+n.toLowerCase()),c.setAttribute("aria-controls",t.id),c.onclick=()=>{if(t.matches(":disabled")||t.readOnly)return;let d=t.value;try{l>0?t.stepUp():t.stepDown()}catch{return}if(d===t.value){a(t);return}t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0})),queueMicrotask(()=>e.getElementById(t.id)?.focus({preventScroll:!0}))},u.append(c)}a(t)}}e.addEventListener("input",t=>{t.target.matches("input[type=number]")&&a(t.target)}),o(),new e.defaultView.MutationObserver(t=>{t.some(n=>n.type==="attributes"?n.target.matches("input[type=number],fieldset"):[...n.addedNodes].some(i=>i.nodeType===1&&(i.matches("input[type=number]")||i.querySelector("input[type=number]"))))&&o()}).observe(e.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["min","max","step","disabled","readonly"]})}C();function he(e){let s=e.defaultView,a=e.createElement("div");a.id="readtrack-info-tip",a.className="info-tooltip",a.setAttribute("role","tooltip"),a.hidden=!0,e.body.append(a);let o,t,n,i,u=!1;function l(){if(clearTimeout(t),o){let r=(o.getAttribute("aria-describedby")||"").split(" ").filter(m=>m&&m!==a.id);r.length?o.setAttribute("aria-describedby",r.join(" ")):o.removeAttribute("aria-describedby")}o=null,a.hidden=!0}function p(r){!r||o===r||(l(),o=r,t=setTimeout(()=>{if(!r.isConnected)return l();if(a.replaceChildren(),r.dataset.tipHeading){let b=e.createElement("strong");b.textContent=r.dataset.tipHeading,a.append(b)}let m=r.dataset.tip.split(/\s*·\s*|\n/).filter(Boolean);for(let b of m){let h=e.createElement("span");h.textContent=b,a.append(h)}if(!m.length)return l();(r.closest("dialog")||e.body).append(a),a.hidden=!1;let g=r.getBoundingClientRect(),y=a.offsetWidth,A=a.offsetHeight;a.style.left=Math.max(8,Math.min(s.innerWidth-y-8,g.left+(g.width-y)/2))+"px",a.style.top=Math.max(8,Math.min(s.innerHeight-A-8,g.top-A-10>=8?g.top-A-10:g.bottom+10))+"px";let $=new Set((r.getAttribute("aria-describedby")||"").split(" ").filter(Boolean));$.add(a.id),r.setAttribute("aria-describedby",[...$].join(" "))},180))}function c(r){if(r.matches("iframe"))return;let m=r.getAttribute("title");m&&(r.dataset.tip=m,r.matches("button,a")&&!r.textContent.trim()&&!r.hasAttribute("aria-label")&&r.setAttribute("aria-label",m),r.removeAttribute("title"))}function d(r){r.nodeType===1&&c(r),r.querySelectorAll("[title]").forEach(c)}d(e),new s.MutationObserver(r=>{o&&!o.isConnected&&l();for(let m of r)if(m.type==="attributes")c(m.target);else for(let g of m.addedNodes)g.nodeType===1&&d(g)}).observe(e.body,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["title"]}),e.addEventListener("pointerover",r=>{r.pointerType==="mouse"&&p(r.target.closest("[data-tip]"))}),e.addEventListener("pointerout",r=>{o&&!o.contains(r.relatedTarget)&&l()}),e.addEventListener("focusin",r=>p(r.target.closest("[data-tip]"))),e.addEventListener("focusout",l),e.addEventListener("pointerdown",r=>{if(clearTimeout(n),u=!1,l(),r.pointerType==="touch"){let m=r.target.closest("[data-tip]");i={x:r.clientX,y:r.clientY},m&&(n=setTimeout(()=>{u=!0,p(m)},420))}}),e.addEventListener("pointermove",r=>{i&&Math.hypot(r.clientX-i.x,r.clientY-i.y)>10&&clearTimeout(n)});for(let r of["pointerup","pointercancel"])e.addEventListener(r,()=>{clearTimeout(n),i=null});e.addEventListener("click",r=>{u&&(r.preventDefault(),r.stopImmediatePropagation(),u=!1)},!0),e.addEventListener("scroll",()=>{let r=e.activeElement;l(),r?.matches("[data-tip]")&&p(r)},!0),s.addEventListener("resize",l),e.addEventListener("keydown",r=>{r.key==="Escape"&&l()})}C();var st="readtrack.experience",nt={font:"sans",size:18,line:1.75,motion:!0};function fe(){try{return{...nt,...JSON.parse(localStorage.getItem(st)||"{}")}}catch{return{...nt}}}function dt(e){function s(){let n=fe();for(let i of[document,e.contentDocument])i&&(i.documentElement.style.setProperty("--reading-font",n.font==="serif"?"Georgia,serif":"var(--sans)"),i.documentElement.style.setProperty("--reading-size",n.size+"px"),i.documentElement.style.setProperty("--reading-line",n.line),i.documentElement.dataset.motion=n.motion?"on":"off")}function a(n){localStorage.setItem(st,JSON.stringify(n)),s()}document.addEventListener("fullscreenchange",()=>{!document.fullscreenElement&&e.contentDocument?.body.classList.contains("focus")&&e.contentDocument.querySelector('[data-act="foc"]')?.click()});function o(n){n.addEventListener("change",i=>{let u=i.target.dataset.experience;if(!u)return;let l=fe();l[u]=i.target.type==="checkbox"?i.target.checked:i.target.type==="range"?+i.target.value:i.target.value,a(l);let p=i.target.parentElement.querySelector("output");p&&(p.textContent=i.target.value)})}o(document);function t(){let n=e.contentDocument;o(n),new MutationObserver(()=>{if(n.body.classList.contains("focus")&&!n.querySelector(".focus-clock")){let i=n.createElement("time");i.className="focus-clock",i.textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),i.setAttribute("aria-label","Hor\xE1rio atual"),n.querySelector("#pg")?.prepend(i)}for(let i of n.querySelectorAll("[data-experience]")){let u=fe()[i.dataset.experience];i.type==="checkbox"?i.checked=u:i.value=u;let l=i.parentElement.querySelector("output");l&&(l.textContent=i.value)}}).observe(n.querySelector("#pg"),{childList:!0}),s(),setInterval(()=>{let i=n.querySelector(".focus-clock");if(i){let u=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});i.textContent!==u&&(i.textContent=u)}},1e3)}e.addEventListener("load",t,{once:!0}),window.readTrackFullscreen=n=>{n?document.documentElement.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen().catch(()=>{})},s()}C();function lt(e){let s=e.defaultView,a=s.matchMedia("(prefers-reduced-motion: reduce)"),o=null,t=[],n=()=>{t.forEach(u=>u.cancel()),t=[]},i=()=>!s.matchMedia("(prefers-reduced-motion: reduce)").matches&&e.documentElement.dataset.motion!=="off";e.addEventListener("readtrack:render",u=>{let l=u.detail.view;if(n(),l!==o&&(o=l,!!i()))for(let[p,c]of[["#pg",180],["#hd",140]]){let d=e.querySelector(p);d&&t.push(d.animate([{opacity:.8},{opacity:1}],{duration:c,easing:"cubic-bezier(.22,1,.36,1)"}))}}),new s.MutationObserver(()=>{i()||n()}).observe(e.documentElement,{attributes:!0,attributeFilter:["data-motion"]}),e.addEventListener("visibilitychange",()=>{e.hidden&&n()}),a.addEventListener("change",()=>{i()||n()})}function ct(e,s){e.showModal(),s.remove()}C();function be(e){let s=e.ownerDocument||e,a=s.defaultView,o=s.createElement("canvas");o.width=o.height=1;let t=o.getContext("2d",{willReadFrequently:!0});for(let n of e.querySelectorAll(".wt em,.goal-calendar-plot em")){let i=n.parentElement,u=i.querySelector("i"),l=i.closest(".wd")||i.closest("dialog"),p=a.getComputedStyle(i),c=a.getComputedStyle(u);t.clearRect(0,0,1,1),t.globalAlpha=1;for(let m of[a.getComputedStyle(s.documentElement).backgroundColor,a.getComputedStyle(l).backgroundColor,p.backgroundColor])t.fillStyle=m,t.fillRect(0,0,1,1);parseFloat(n.style.bottom)<parseFloat(u.style.height)&&(t.globalAlpha=+c.opacity,t.fillStyle=c.backgroundColor,t.fillRect(0,0,1,1));let r=[...t.getImageData(0,0,1,1).data].slice(0,3).reduce((m,g,y)=>{let A=g/255;return m+(A<=.04045?A/12.92:((A+.055)/1.055)**2.4)*[.2126,.7152,.0722][y]},0);n.style.color=(r+.05)/.05>=1.05/(r+.05)?"#000000":"#ffffff"}}function pt(e){let s=()=>be(e);e.addEventListener("readtrack:render",s),e.defaultView.addEventListener("readtrack-theme",s),e.defaultView.addEventListener("readtrack-workspace",s),s()}C();var xe=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,ve=e=>new Date(e+"T12:00");function ut(e,s){let a=e.defaultView,o=e.createElement("dialog");o.className="goal-calendar-dialog",o.setAttribute("aria-labelledby","goal-calendar-title"),o.innerHTML=`<header class="goal-calendar-heading"><h2 id="goal-calendar-title">Calend\xE1rio das metas</h2><button type="button" data-calendar="close" aria-label="Fechar calend\xE1rio">${T.close}</button></header><div class="goal-calendar-month"><button type="button" data-calendar="previous" aria-label="M\xEAs anterior">${T.left}</button><strong aria-live="polite"></strong><button type="button" data-calendar="next" aria-label="Pr\xF3ximo m\xEAs">${T.right}</button></div><div class="goal-calendar-grid"></div><section class="goal-calendar-detail" aria-live="polite"></section>`,e.body.append(o);let t,n,i,u={p:0,ms:0,n:0,level:0};function l(){if(!o.open)return;let c=e.querySelector("[data-goal-calendar]"),d=c?.getBoundingClientRect();if(a.innerWidth<=600){o.style.left="1rem",o.style.top="";return}let r=o.offsetWidth,m=o.offsetHeight;o.style.left=Math.max(16,Math.min((d?.right||a.innerWidth-16)-r,a.innerWidth-r-16))+"px",o.style.top=Math.max(16,Math.min((d?.bottom||16)+8,a.innerHeight-m-16))+"px"}function p(){let c=s.goalCalendarSnapshot();o.querySelector(".goal-calendar-month strong").textContent=t.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});let d=o.querySelector(".goal-calendar-grid");d.replaceChildren();for(let b of["S","T","Q","Q","S","S","D"]){let h=e.createElement("span");h.textContent=b,h.setAttribute("aria-hidden","true"),d.append(h)}let r=(new Date(t.getFullYear(),t.getMonth(),1).getDay()+6)%7;for(let b=0;b<r;b++)d.append(e.createElement("span"));let m=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();for(let b=1;b<=m;b++){let h=new Date(t.getFullYear(),t.getMonth(),b),q=xe(h),w=c.days[q]||u,M=e.createElement("button");M.type="button",M.className="goal-calendar-day l"+w.level,M.dataset.date=q,M.textContent=b,M.setAttribute("aria-label",h.toLocaleDateString("pt-BR")+`, ${w.p} p\xE1ginas, ${Math.floor(w.ms/6e4)} minutos`),M.setAttribute("aria-pressed",String(n===q)),q===c.today&&M.setAttribute("aria-current","date"),M.dataset.tipHeading=h.toLocaleDateString("pt-BR"),M.dataset.tip=`${w.p} p\xE1ginas \xB7 ${Math.floor(w.ms/6e4)} min \xB7 ${w.pomodoroSessions||0} sess\xF5es de Pomodoro`,d.append(M)}let g=o.querySelector(".goal-calendar-detail"),y=c.days[n]||u;g.replaceChildren();let A=e.createElement("h3");A.textContent=ve(n).toLocaleDateString("pt-BR",{day:"numeric",month:"long"}),g.append(A);let $=e.createElement("p");if($.className="goal-calendar-stats",$.textContent=`${y.p} p\xE1ginas \xB7 ${Math.floor(y.ms/6e4)} min \xB7 ${y.n} sess\xF5es`,g.append($),c.goal){let b=c.goal.type==="pagesDay",h=E=>b?E.p:E.ms/6e4,q=b?"p\xE1g.":"min",w=0,M=ve(n);for(let E=1;E<=7;E++)w+=h(c.days[xe(new Date(M.getFullYear(),M.getMonth(),M.getDate()-E))]||u);let S=w/7,P=h(y),v=Math.max(1,P,c.goal.target,S)*1.15,f=E=>E.toLocaleString("pt-BR",{maximumFractionDigits:1}),k=e.createElement("div");k.className="goal-calendar-comparison",k.innerHTML=`<div class="goal-calendar-plot" role="img" aria-label="${f(P)} de ${f(c.goal.target)} ${q}. M\xE9dia anterior: ${f(S)} ${q}."><i style="height:${P/v*100}%"></i><em class="daily-average-line" style="bottom:${S/v*100}%" aria-hidden="true"></em><em class="daily-goal-line" style="bottom:${c.goal.target/v*100}%" aria-hidden="true"></em></div><div class="goal-calendar-references"><strong>${f(P)} de ${f(c.goal.target)} ${q}</strong><span><i class="daily-goal-line" aria-hidden="true"></i>Meta atual: ${f(c.goal.target)} ${q}/dia</span><span><i class="daily-average-line" aria-hidden="true"></i>M\xE9dia anterior: ${f(S)} ${q}/dia</span><small>M\xE9dia dos 7 dias anteriores \xE0 data selecionada.</small></div>`,g.append(k)}else{let b=e.createElement("p");b.className="goal-calendar-empty",b.textContent="Crie uma meta di\xE1ria de p\xE1ginas ou minutos para acompanhar a compara\xE7\xE3o.";let h=e.createElement("button");h.type="button",h.dataset.calendar="create",h.textContent="Criar meta",g.append(b,h)}l(),be(o)}e.addEventListener("click",c=>{let d=c.target.closest("[data-goal-calendar]");d&&(e.querySelector("dialog[open]")||(i=d,n=s.goalCalendarSnapshot().today,t=ve(n),o.showModal(),p(),o.querySelector('[data-date="'+n+'"]').focus({preventScroll:!0})))}),o.addEventListener("click",c=>{let d=c.target.closest("button");if(!d)return;d.dataset.date&&(n=d.dataset.date,p(),o.querySelector('[data-date="'+n+'"]').focus({preventScroll:!0}));let r=d.dataset.calendar;(r==="previous"||r==="next")&&(t=new Date(t.getFullYear(),t.getMonth()+(r==="next"?1:-1),1),n=xe(t),p(),o.querySelector('[data-calendar="'+r+'"]').focus({preventScroll:!0})),r==="close"&&o.close(),r==="create"&&(o.close(),e.querySelector("[data-quick-goal]").click())}),o.addEventListener("close",()=>{(i?.isConnected?i:e.querySelector("[data-goal-calendar]"))?.focus({preventScroll:!0})}),o.addEventListener("keydown",c=>{if(c.key!=="Tab")return;let d=[...o.querySelectorAll("button")],r=d[0],m=d.at(-1);c.shiftKey&&e.activeElement===r?(c.preventDefault(),m.focus()):!c.shiftKey&&e.activeElement===m&&(c.preventDefault(),r.focus())}),a.addEventListener("resize",l)}C();function mt(e,s){let a=new Date().getFullYear(),o=F(new Date),t=(i,u,l)=>{let p=e.createElement(i);return u!==void 0&&(p.textContent=u),l&&(p.className=l),p};function n(){let i=e.querySelector("[data-activity-widget]");if(!i)return;if(e.documentElement.dataset.yearMap==="off"){i.replaceChildren();return}let u=s.monthlyShareSnapshot(),l=new Date,p=oe(u.sessions,a,l);i.replaceChildren();let c=t("div",void 0,"activity-heading"),d=t("div");d.append(t("p","CADA DIA CONTA","widget-eyebrow"),t("h2","Seu ano em leituras"));let r=t("select");r.setAttribute("aria-label","Ano do mapa de leitura");let m=new Set([l.getFullYear(),l.getFullYear()-1,l.getFullYear()-2,a]);for(let f of u.sessions){let k=new Date(Number(f.startTime)).getFullYear();k>=1900&&k<=l.getFullYear()&&m.add(k)}for(let f of[...m].sort((k,E)=>E-k)){let k=t("option",f);k.value=f,r.append(k)}r.value=a,r.onchange=()=>{a=Number(r.value),o=a===l.getFullYear()?F(l):a+"-12-31",n(),e.querySelector('[aria-label="Ano do mapa de leitura"]')?.focus()},c.append(d,r),i.append(c);let g=t("p",`${p.activeDays} ${p.activeDays===1?"dia com leitura":"dias com leitura"} \xB7 ${new Intl.NumberFormat("pt-BR").format(p.pages)} p\xE1ginas registradas`,"activity-totals");i.append(g);let y=t("div",void 0,"activity-scroll"),A=t("div",void 0,"activity-chart");A.style.setProperty("--activity-weeks",p.weeks),y.append(A);let $=t("div",void 0,"activity-months");for(let f=0;f<12;f++){let k=new Date(a,f,1),E=Math.round((Date.UTC(a,f,1)-Date.UTC(a,0,1))/864e5),j=Math.floor((E+p.offset)/7)+1,x=t("span",k.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""));x.style.gridColumn=j,$.append(x)}A.append($);let b=t("div",void 0,"activity-grid");b.setAttribute("role","group"),b.setAttribute("aria-label","Dias de leitura em "+a),b.setAttribute("aria-describedby","activity-keyboard-help"),A.append(b);for(let f=0;f<p.offset;f++){let k=t("span");k.setAttribute("aria-hidden","true"),b.append(k)}p.days.some(f=>f.date===o&&!f.future)||(o=p.days.findLast(f=>!f.future)?.date);let h=t("input");h.type="date",h.setAttribute("aria-label","Consultar dia no mapa de leitura"),h.min=a+"-01-01",h.max=a===l.getFullYear()?F(l):a+"-12-31",h.value=o;let q=t("p",void 0,"activity-detail");q.setAttribute("role","status");let w=[];function M(f,k=!1){o=f,h.value=f;let E=p.days.find(x=>x.date===f);if(!E)return;q.textContent=new Date(f+"T12:00").toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${E.pages} p\xE1ginas \xB7 ${Math.floor(E.duration/6e4)} min \xB7 ${E.pomodoroSessions} sess\xF5es de Pomodoro`;for(let x of w)x.tabIndex=x.dataset.date===f?0:-1,x.setAttribute("aria-pressed",String(x.dataset.date===f));let j=w.find(x=>x.dataset.date===f);j&&(y.scrollLeft=Math.max(0,j.offsetLeft-y.clientWidth/2+j.offsetWidth/2),k&&j.focus())}for(let[f,k]of p.days.entries()){let E=t("button",void 0,"activity-day level-"+k.level);E.type="button",E.dataset.date=k.date,E.dataset.index=f,E.disabled=k.future,E.setAttribute("aria-label",new Date(k.date+"T12:00").toLocaleDateString("pt-BR")+`, ${k.pages} p\xE1ginas, ${Math.floor(k.duration/6e4)} minutos, ${k.pomodoroSessions} sess\xF5es de Pomodoro`),E.dataset.tipHeading=new Date(k.date+"T12:00").toLocaleDateString("pt-BR"),E.dataset.tip=`${k.pages} p\xE1ginas \xB7 ${Math.floor(k.duration/6e4)} min \xB7 ${k.pomodoroSessions} sess\xF5es de Pomodoro`,k.date===F(l)&&E.setAttribute("aria-current","date"),E.onclick=()=>M(k.date),E.onkeydown=j=>{let x=f,D={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1};if(j.key in D)x+=D[j.key];else if(j.key==="Home")x=j.ctrlKey?0:f-(f+p.offset)%7;else if(j.key==="End")x=j.ctrlKey?p.days.length-1:f+6-(f+p.offset)%7;else return;j.preventDefault(),x=Math.max(0,Math.min(p.days.findLastIndex(z=>!z.future),x)),M(p.days[x].date,!0)},w.push(E),b.append(E)}i.append(y);let S=t("div",void 0,"activity-bottom"),P=t("div",void 0,"activity-legend");P.setAttribute("aria-label","Intensidade por tempo de leitura"),P.append(t("span","Menos"));for(let f=0;f<W.length;f++){let k=t("i",void 0,"level-"+f);k.setAttribute("aria-label",W[f]),P.append(k)}P.append(t("span","Mais")),S.append(P,h),i.append(S,q);let v=t("p","Use as setas para navegar pelos dias, ou consulte uma data pelo seletor.","sr-only");v.id="activity-keyboard-help",i.append(v),h.onchange=()=>{h.checkValidity()&&h.value&&M(h.value)},M(o)}e.addEventListener("readtrack:render",n),e.defaultView.addEventListener("readtrack-workspace",n),n()}C();C();function J(e,s,a){let o=URL.createObjectURL(new Blob([s],{type:a})),t=document.createElement("a");t.href=o,t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(o),3e4)}var O,ie,we=!1,G=!1,gt=!1,ye="";function Ya(e){if(gt)return;gt=!0;let s=studyDB.transaction("settings").objectStore("settings").get("backup");s.onsuccess=()=>O=s.result,Date.now()-Number(records.getItem("readtrack.lastBackup")||0)>7*864e5&&setTimeout(()=>e("Guarde uma c\xF3pia dos seus estudos: exporte um backup nas Configura\xE7\xF5es."),8e3),addEventListener("readtrack-workspacechange",()=>{ye="",G=!0,clearTimeout(ie),ie=setTimeout(()=>ne(e),1500)}),addEventListener("studychange",()=>{let a={...records.snapshot()};delete a["readtrack.lastBackup"],JSON.stringify(a)!==ye&&(G=!0,clearTimeout(ie),ie=setTimeout(()=>ne(e),1500))})}async function ft(){let e=re(records.snapshot()),s=await new Promise((a,o)=>{let t=studyDB.transaction("settings").objectStore("settings").get("readtrack.workspace.v1");t.onsuccess=()=>a(t.result),t.onerror=()=>o(t.error)});return s&&(e["readtrack.workspace.v1"]=JSON.stringify(s)),e["readtrack.backupVersion"]="2",re(e)}async function ne(e){if(!(!O||we||!G)){we=!0,G=!1;try{if(await O.queryPermission({mode:"readwrite"})!=="granted")throw Error();let s=await ft(),a=JSON.stringify(s);if(O.kind==="directory"){let t="readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",n=await O.getFileHandle(t,{create:!0}),i=await n.createWritable();await i.write(a),await i.close(),re(JSON.parse(await(await n.getFile()).text()));let u=[];for await(let[p,c]of O.entries())c.kind==="file"&&/^readtrack-backup-.*\.json$/.test(p)&&u.push(p);let l=Math.min(30,Math.max(1,Number(JSON.parse(records.getItem("readtrack.backupRetention")||"5"))||5));for(let p of u.sort().reverse().slice(l))await O.removeEntry(p)}else{O=null,e("Escolha uma pasta de backup nas Configura\xE7\xF5es para manter c\xF3pias datadas. Seu backup anterior foi preservado.");return}let o={...records.snapshot()};delete o["readtrack.lastBackup"],ye=JSON.stringify(o),await records.setItemAsync("readtrack.lastBackup",String(Date.now()))}catch{O=null,e("Reconecte o arquivo de backup ou exporte uma c\xF3pia.")}finally{we=!1,G&&ne(e)}}}async function Ka(e){if(!window.showDirectoryPicker){await ht(),e("Backup baixado. Este navegador n\xE3o permite backup autom\xE1tico em uma pasta.");return}try{O=await window.showDirectoryPicker({mode:"readwrite"})}catch(s){return s.name==="AbortError"?void 0:ht()}studyDB.transaction("settings","readwrite").objectStore("settings").put(O,"backup"),G=!0,await ne(e),O&&e("Arquivo de backup conectado.")}async function ht(){let e=await ft();J("readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",JSON.stringify(e),"application/json"),records.setItem("readtrack.lastBackup",String(Date.now()))}var bt="readtrack.share.v1";function xt(e,s){let a=null;e.addEventListener("click",t=>{let n=t.target.closest("[data-reading-recap]");if(n){let i=n.closest("details");i&&(i.open=!1),o(i?.querySelector("summary")||n)}});function o(t,n){if(a?.open)return;let i={};try{i=JSON.parse(window.records.getItem(bt)||"{}")}catch{}let u=e.createElement("dialog");a=u,u.className="recap-dialog",u.setAttribute("aria-labelledby","recap-title"),u.innerHTML=`<header class="recap-dialog-heading"><div><p>PARA GUARDAR E COMPARTILHAR</p><h2 id="recap-title">Meu m\xEAs em leituras</h2></div><button type="button" data-recap-close aria-label="Fechar retrospectiva">${T.close}</button></header><div class="recap-body"><section class="recap-controls" aria-label="Personalizar retrospectiva"><label for="recap-period">Retrospectiva<select id="recap-period"><option value="month">Do m\xEAs</option><option value="year">Do ano</option></select></label><label id="recap-month-label" for="recap-month">M\xEAs<input id="recap-month" type="month" required></label><label id="recap-year-label" for="recap-year" hidden>Ano<select id="recap-year"></select></label><div class="recap-selects"><label for="recap-format">Formato<select id="recap-format"><option value="story">Stories \xB7 9:16</option><option value="feed">Feed \xB7 4:5</option></select></label><label for="recap-look">Visual<select id="recap-look"><option value="theme">Do meu tema</option><option value="paper">Papel</option><option value="night">Noturno</option></select></label></div><details class="recap-customize"><summary>Personalizar</summary><label for="recap-name">Seu nome ou @ (opcional)<input id="recap-name" maxlength="32" autocomplete="off" placeholder="Como quer aparecer na imagem"></label><label class="recap-check"><input id="recap-covers" type="checkbox" checked> Mostrar capa da leitura em destaque</label></details><p class="recap-explanation">P\xE1ginas e tempo v\xEAm das sess\xF5es registradas no per\xEDodo. Livros conclu\xEDdos usam a data de t\xE9rmino. O ranking prioriza p\xE1ginas e tempo.</p><p class="recap-explanation">A imagem \xE9 gerada neste dispositivo. Confira a pr\xE9via antes de compartilhar.</p><button type="button" id="recap-caption">${T.copy} Copiar legenda</button><label id="recap-caption-fallback" hidden>Legenda pronta<textarea readonly aria-label="Legenda para copiar"></textarea></label><p id="recap-feedback" role="status"></p><dl class="sr-only" id="recap-accessible"></dl></section><section class="recap-preview-pane" aria-label="Pr\xE9via da imagem"><div class="recap-preview"><canvas role="img" aria-label="Retrospectiva mensal de leitura"></canvas></div><p class="recap-size">1080 \xD7 1920 \xB7 PNG</p></section></div><footer class="recap-actions"><span>Seu m\xEAs merece uma hist\xF3ria.</span><div><button type="button" id="recap-download">${T.download} Salvar imagem</button><button type="button" class="pri" id="recap-share">${T.share} Compartilhar</button></div></footer>`,e.body.append(u);let l=D=>u.querySelector(D),p=l("#recap-month"),c=l("#recap-period"),d=l("#recap-year"),r=l("#recap-format"),m=l("#recap-look"),g=l("#recap-name"),y=l("#recap-covers"),A=l("canvas"),$=l("#recap-feedback");p.value=Pe(),p.max=p.value;let b=new Date,h=new Set([b.getFullYear(),b.getFullYear()-1,b.getFullYear()-2]),q=s.monthlyShareSnapshot();for(let D of[...q.sessions.map(z=>Number(z.startTime)),...q.books.map(z=>new Date(z.finishDate+"T12:00").getTime())]){let z=new Date(D).getFullYear();z>=1900&&z<=b.getFullYear()&&h.add(z)}for(let D of[...h].sort((z,R)=>R-z)){let z=e.createElement("option");z.value=D,z.textContent=D,d.append(z)}c.value=n?.period==="year"||!n&&i.period==="year"?"year":"month",n?.period==="month"&&(p.value=n.key),d.value=n?.period==="year"?n.key:String(b.getFullYear()),r.value=i.format==="feed"?"feed":"story",m.value=["paper","night"].includes(i.look)?i.look:"theme",y.checked=i.covers!==!1;let w=[l("#recap-download"),l("#recap-share"),l("#recap-caption")],M=0,S=null,P="",v=null,f=D=>{$.textContent=D},k=D=>w.forEach(z=>z.disabled=D);async function E(){let D=++M;S=null,k(!0),A.style.opacity=".35",u.setAttribute("aria-busy","true"),f("Preparando sua retrospectiva\u2026"),l("#recap-caption-fallback").hidden=!0;try{let z=c.value==="year";if(l("#recap-month-label").hidden=z,l("#recap-year-label").hidden=!z,l("#recap-title").textContent=z?"Meu ano em leituras":"Meu m\xEAs em leituras",l(".recap-actions>span").textContent=z?"Seu ano merece uma hist\xF3ria.":"Seu m\xEAs merece uma hist\xF3ria.",!z&&!p.checkValidity())throw Error("Escolha o m\xEAs atual ou um m\xEAs anterior.");v=z?Re(s.monthlyShareSnapshot(),d.value):Le(s.monthlyShareSnapshot(),p.value);let R=getComputedStyle(e.documentElement),I=R.getPropertyValue("--highlight").trim(),N=Fe(m.value,I,{dark:R.colorScheme==="dark",background:R.getPropertyValue("--ground").trim()}),Y=e.createElement("canvas"),U=await Ne(Y,v,{format:r.value,palette:N,covers:y.checked,name:g.value.trim().slice(0,32)});if(D!==M||!u.isConnected)return;A.width=Y.width,A.height=Y.height,A.getContext("2d").drawImage(Y,0,0),A.style.opacity="1",S=new File([U],`readtrack-${v.periodKey}-${r.value}.png`,{type:"image/png"}),P=Ie(v);let K=`${v.period==="year"?v.year:v.label+" de "+v.year}. ${Be(v.pages)} p\xE1ginas, ${ue(v.duration)} de leitura, ${v.bookCount} livros e ${v.articleCount} artigos. ${v.ranked.map(ce=>ce.title).join(". ")}`;A.setAttribute("aria-label",K),l(".recap-size").textContent=`1080 \xD7 ${r.value==="story"?"1920":"1350"} \xB7 PNG`;let Se=l("#recap-accessible");Se.replaceChildren();for(let[ce,Rt]of[["P\xE1ginas",v.pages],["Tempo",ue(v.duration)],["Livros conclu\xEDdos",v.completedCount],["Dias com atividade",v.activeDays]]){let Ce=e.createElement("dt"),Me=e.createElement("dd");Ce.textContent=ce,Me.textContent=Rt,Se.append(Ce,Me)}window.records.setItem(bt,JSON.stringify({period:c.value,format:r.value,look:m.value,covers:y.checked})),f(v.sessions||v.completedCount?"Sua imagem est\xE1 pronta.":"Este per\xEDodo ainda n\xE3o tem atividade registrada. Voc\xEA pode compartilhar o come\xE7o da sua jornada."),k(!1)}catch(z){D===M&&f(z.message||"N\xE3o foi poss\xEDvel preparar a imagem. Tente novamente.")}finally{D===M&&u.removeAttribute("aria-busy")}}l("#recap-download").onclick=()=>{S&&(J(S.name,S,"image/png"),f("Imagem salva. Agora voc\xEA pode public\xE1-la no Instagram ou em outra rede."))},l("#recap-share").onclick=async()=>{if(S)try{typeof navigator.canShare=="function"&&navigator.canShare({files:[S]})?(await navigator.share({files:[S],title:v.period==="year"?"Meu ano no ReadTrack":"Meu m\xEAs no ReadTrack"}),f("Imagem entregue ao compartilhamento do seu dispositivo.")):(J(S.name,S,"image/png"),f("A imagem foi salva. Abra sua rede social e selecione o arquivo para publicar."))}catch(D){D.name==="AbortError"?f("Compartilhamento cancelado. Sua imagem continua pronta."):f("N\xE3o foi poss\xEDvel compartilhar. Use Salvar imagem para baixar o PNG.")}},l("#recap-caption").onclick=async()=>{try{await navigator.clipboard.writeText(P),f("Legenda copiada. Voc\xEA pode ajustar o texto antes de publicar.")}catch{let D=l("#recap-caption-fallback");D.hidden=!1,D.querySelector("textarea").value=P,D.querySelector("textarea").focus(),D.querySelector("textarea").select(),f("Selecione e copie a legenda abaixo.")}};let j;g.oninput=()=>{clearTimeout(j),M++,S=null,k(!0),A.style.opacity=".35",j=setTimeout(E,200)};for(let D of[c,p,d,r,m,y])D.onchange=E;let x=()=>{m.value==="theme"&&E()};e.defaultView.addEventListener("readtrack-theme",x),l("[data-recap-close]").onclick=()=>u.close(),u.addEventListener("keydown",D=>{if(D.key!=="Tab")return;let z=[...u.querySelectorAll("button,input,select,textarea,summary")].filter(N=>!N.disabled&&N.getClientRects().length),R=z[0],I=z.at(-1);D.shiftKey&&e.activeElement===R?(D.preventDefault(),I.focus()):!D.shiftKey&&e.activeElement===I&&(D.preventDefault(),R.focus())}),u.addEventListener("close",()=>{M++,clearTimeout(j),e.defaultView.removeEventListener("readtrack-theme",x),u.remove(),a=null,t?.isConnected&&t.focus({preventScroll:!0})},{once:!0}),u.showModal(),E()}}C();function vt(e,s){let a=e.createElement("dialog");a.className="quick-goal-dialog",a.setAttribute("aria-labelledby","quick-goal-title"),a.innerHTML=`<form><div class="quick-goal-heading"><h2 id="quick-goal-title">Criar meta</h2><button type="button" data-dismiss aria-label="Fechar cria\xE7\xE3o de meta">${T.close}</button></div><label for="quick-goal-type">O que acompanhar<select id="quick-goal-type" required></select></label><label for="quick-goal-target">Quantidade<input id="quick-goal-target" type="number" required min="1" max="1000000" step="1" value="20"></label><div class="quick-goal-presets" role="group" aria-label="Sugest\xF5es de p\xE1ginas"><button type="button" data-value="20" aria-pressed="true">20 p\xE1ginas</button><button type="button" data-value="25" aria-pressed="false">25 p\xE1ginas</button></div><p class="quick-goal-hint">A meta se repete a cada dia. O progresso \xE9 acompanhado automaticamente.</p><p class="quick-goal-error" role="alert"></p><div class="quick-goal-actions"><button type="button" data-dismiss>Cancelar</button><button type="submit" class="pri">Criar meta</button></div></form>`,e.body.append(a);let o=a.querySelector("form"),t=a.querySelector("select"),n=a.querySelector("input"),i=a.querySelector(".quick-goal-presets"),u=a.querySelector(".quick-goal-error"),l={pagesDay:20,minDay:25,hoursWeek:5,booksMonth:1,booksYear:12},p=!1;for(let[d,r]of s.goalTypes()){let m=e.createElement("option");m.value=d,m.textContent=r,t.append(m)}function c(d){d&&(n.value=l[t.value]),n.min=t.value==="hoursWeek"?".5":"1",n.step=t.value==="hoursWeek"?".5":"1",i.hidden=t.value!=="pagesDay",i.querySelectorAll("button").forEach(m=>m.setAttribute("aria-pressed",String(+m.dataset.value==+n.value)));let r={pagesDay:"a cada dia",minDay:"a cada dia",hoursWeek:"a cada semana",booksMonth:"a cada m\xEAs",booksYear:"a cada ano"}[t.value];a.querySelector(".quick-goal-hint").textContent=`A meta se repete ${r}. O progresso \xE9 acompanhado automaticamente.`,u.textContent=""}e.addEventListener("click",d=>{d.target.closest("[data-quick-goal]")&&(e.querySelector("dialog[open]")||(o.reset(),c(!0),a.showModal(),n.focus(),n.select()))}),t.addEventListener("change",()=>c(!0)),n.addEventListener("input",()=>c(!1)),a.addEventListener("click",d=>{if(p)return;d.target.closest("[data-dismiss]")&&a.close();let r=d.target.closest("[data-value]");r&&(n.value=r.dataset.value,c(!1),n.focus())}),a.addEventListener("cancel",d=>{p&&d.preventDefault()}),a.addEventListener("close",()=>e.querySelector("[data-quick-goal]")?.focus({preventScroll:!0})),a.addEventListener("keydown",d=>{if(d.key!=="Tab")return;let r=[...a.querySelectorAll("button,input,select")].filter(y=>!y.disabled&&y.getClientRects().length),m=r[0],g=r.at(-1);d.shiftKey&&e.activeElement===m?(d.preventDefault(),g.focus()):!d.shiftKey&&e.activeElement===g&&(d.preventDefault(),m.focus())}),o.addEventListener("submit",async d=>{if(d.preventDefault(),!(p||!o.reportValidity())){p=!0,u.textContent="",o.setAttribute("aria-busy","true"),o.querySelectorAll("button,input,select").forEach(r=>r.disabled=!0);try{await s.createQuickGoal(t.value,+n.value),a.close()}catch{u.textContent="N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente."}finally{p=!1,o.setAttribute("aria-busy","false"),o.querySelectorAll("button,input,select").forEach(r=>r.disabled=!1)}}})}C();var wt="readtrack.onboarding.v1",ee=[{title:"Seu espa\xE7o de leitura",text:"Bem-vindo ao ReadTrack. Conhe\xE7a seu espa\xE7o em uma apresenta\xE7\xE3o r\xE1pida. Voc\xEA pode pular agora e voltar pelas Configura\xE7\xF5es.",view:"dash"},{title:"Vis\xE3o geral",text:"Retome a \xFAltima leitura e acompanhe seu progresso. Calend\xE1rio e metas ficam juntos para mostrar o ritmo da sua semana.",view:"dash",target:'[data-nav="dash"]'},{title:"Biblioteca",text:"Re\xFAna livros e artigos. Ao cadastrar uma leitura, voc\xEA pode vincular o PDF e preencher os dados dispon\xEDveis no documento.",view:"lib",target:'[data-nav="lib"]'},{title:"Sess\xF5es e Pomodoro",text:"Escolha uma leitura, ajuste o tempo de foco e as pausas. O cron\xF4metro s\xF3 come\xE7a quando voc\xEA iniciar a sess\xE3o.",view:"read",target:'[data-nav="read"]'},{title:"Leitor de PDF",text:"Abra um PDF vinculado \xE0 sua leitura para destacar, comentar e retomar a p\xE1gina em que parou. A pesquisa, o sum\xE1rio e o modo foco ficam no leitor.",view:"lib",target:"#pg"},{title:"Estat\xEDsticas",text:"Veja p\xE1ginas lidas, tempo de estudo e evolu\xE7\xE3o. Cada sess\xE3o registrada ajuda a formar uma vis\xE3o mais clara dos seus h\xE1bitos.",view:"stats",target:'[data-nav="stats"]'},{title:"Hist\xF3rico",text:"Consulte os dias de estudo e suas sess\xF5es. Destaques e coment\xE1rios pertencem a cada livro e ficam no hist\xF3rico da pr\xF3pria leitura.",view:"hist",target:'[data-nav="hist"]'},{title:"Configura\xE7\xF5es",text:"Escolha tema, cores, posi\xE7\xE3o do menu e intensidade das anima\xE7\xF5es. Aqui tamb\xE9m ficam backup, privacidade, contato e esta apresenta\xE7\xE3o.",view:"set",target:'[data-nav="set"]'}];function yt(e,s,a){let o=e.defaultView,t=e.createElement("dialog");t.className="welcome-tour",t.setAttribute("aria-labelledby","tour-title"),t.setAttribute("aria-describedby","tour-description"),t.innerHTML=`<div class="tour-spotlight" aria-hidden="true" hidden></div><section class="tour-card"><div class="tour-top"><span class="tour-count"></span><button type="button" data-tour="skip">Pular</button></div><div class="tour-symbol" aria-hidden="true">${T.book}</div><h2 id="tour-title"></h2><p id="tour-description" aria-live="polite" aria-atomic="true"></p><div class="tour-actions"><button type="button" data-tour="back">Voltar</button><button type="button" class="pri" data-tour="next">Conhecer o ReadTrack</button></div></section>`,e.body.append(t);let n=t.querySelector(".tour-card"),i=t.querySelector(".tour-spotlight"),u=t.querySelector('[data-tour="next"]'),l=t.querySelector('[data-tour="back"]'),p=0,c="dash",d=null,r=!1;function m(){if(!t.open)return;let $=ee[p],h=($.target&&e.querySelector($.target))?.getBoundingClientRect(),q=h&&h.width>0&&h.height>0&&h.top<o.innerHeight&&h.bottom>0,w=p>0&&q&&o.innerWidth>700;if(i.hidden=!w,w&&Object.assign(i.style,{left:Math.max(8,h.left-4)+"px",top:Math.max(8,h.top-4)+"px",width:Math.min(h.width+8,o.innerWidth-Math.max(8,h.left-4)-8)+"px",height:Math.min(h.height+8,o.innerHeight-Math.max(8,h.top-4)-8)+"px"}),n.style.left="",n.style.top="",p>0&&o.innerWidth>700){let M=n.offsetWidth,S=n.offsetHeight,P=q&&h.width<300?h.right+24:(o.innerWidth-M)/2,v=q&&h.width<300?h.top:(o.innerHeight-S)/2;n.style.left=Math.max(16,Math.min(P,o.innerWidth-M-16))+"px",n.style.top=Math.max(16,Math.min(v,o.innerHeight-S-16))+"px"}}function g(){let $=ee[p];a.navigate($.view),t.querySelector(".tour-count").textContent=p===0?"Um novo cap\xEDtulo":`${p} de ${ee.length-1}`,t.querySelector("#tour-title").textContent=$.title,t.querySelector("#tour-description").textContent=$.text,t.querySelector(".tour-symbol").hidden=p!==0,l.hidden=p===0,u.textContent=p===0?"Conhecer o ReadTrack":p===ee.length-1?"Come\xE7ar a usar":"Pr\xF3ximo",t.classList.toggle("tour-welcome",p===0),m(),u.focus({preventScroll:!0})}function y($){t.open||e.querySelector("dialog[open]")||(d=$||null,c=a.currentView(),p=0,t.showModal(),g())}async function A(){if(!r){r=!0;try{await s.setItemAsync(wt,"done")}catch{let $=e.createElement("p");$.className="tour-notice",$.setAttribute("role","status"),$.textContent="A apresenta\xE7\xE3o foi fechada, mas n\xE3o foi poss\xEDvel salvar essa prefer\xEAncia. Ela poder\xE1 aparecer novamente.",e.body.append($),o.setTimeout(()=>$.remove(),8e3)}t.close(),a.navigate(c),(d?.isConnected?d:e.querySelector('#nv [aria-current="page"]'))?.focus({preventScroll:!0}),r=!1}}if(t.addEventListener("keydown",$=>{if($.key!=="Tab")return;let b=[...t.querySelectorAll("button:not(:disabled)")].filter(w=>w.getClientRects().length),h=b[0],q=b[b.length-1];$.shiftKey&&(e.activeElement===h||!t.contains(e.activeElement))?($.preventDefault(),q.focus()):!$.shiftKey&&(e.activeElement===q||!t.contains(e.activeElement))&&($.preventDefault(),h.focus())}),t.addEventListener("cancel",$=>{$.preventDefault(),A()}),t.addEventListener("click",$=>{let b=$.target.closest("[data-tour]")?.dataset.tour;b==="skip"&&A(),b==="back"&&p>0&&(p--,g()),b==="next"&&(p===ee.length-1?A():(p++,g()))}),e.addEventListener("click",$=>{let b=$.target.closest("[data-onboarding]");b&&y(b)}),o.addEventListener("resize",m),!s.getItem(wt)){let $;try{$=JSON.parse(s.getItem("readtrack_v1")||"{}")}catch{return}["books","articles","sessions","goals"].some(h=>$[h]?.length)||s.getItem("readtrack_timer")||y()}}C();function ke(e){let s=!!e.querySelector("#reader"),a=e.createElement("dialog");a.className="command-dialog",a.setAttribute("aria-label","Buscar a\xE7\xF5es"),a.innerHTML='<label for="command-query">Buscar a\xE7\xF5es</label><input id="command-query" type="search" autocomplete="off"><div class="command-list"></div>',e.body.append(a);let o=a.querySelector("input"),t=a.querySelector(".command-list");function n(){return s?[["Abrir PDF","#open"],["Pesquisar no PDF","#find-open"],["Configura\xE7\xF5es do leitor","#reader-settings"],["Vis\xE3o geral do ReadTrack","#dashboard"],["Destaques","#highlights-tab"],["Sum\xE1rio",'[data-reader-tool="Sum\xE1rio"]'],["Marcadores",'[data-reader-tool="Marcadores"]'],["Alternar modo foco","#reader-focus"]].map(([p,c])=>[p,e.querySelector(c)]):[...e.querySelectorAll("#nv [data-nav]")].map(p=>[p.title,p])}function i(){let l=p=>p.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();t.replaceChildren();for(let[p,c]of n()){if(!c||!l(p).includes(l(o.value.trim())))continue;let d=e.createElement("button");d.textContent=p,d.onclick=()=>{a.close(),c.click()},t.append(d)}t.childElementCount||(t.textContent="Nenhuma a\xE7\xE3o encontrada.")}function u(){e.querySelector("dialog[open]")||(o.value="",i(),a.showModal(),o.focus())}o.oninput=i,o.onkeydown=l=>{l.key==="Enter"&&(l.preventDefault(),t.querySelector("button")?.click())},a.onclick=l=>{if(l.target===a&&!o.contains(l.target)){let p=a.getBoundingClientRect();(l.clientX<p.left||l.clientX>p.right||l.clientY<p.top||l.clientY>p.bottom)&&a.close()}},e.addEventListener("click",l=>{l.target.closest("[data-command]")&&u()}),e.addEventListener("keydown",l=>{(l.ctrlKey||l.metaKey)&&l.key.toLowerCase()==="k"&&(l.preventDefault(),u())})}C();function kt(e){let s=e.querySelector("#nv"),a=e.querySelector("#drawer-toggle");function o(t,n=!1){s.classList.toggle("drawer-open",t),a.setAttribute("aria-expanded",String(t)),t?s.querySelector("[aria-current], a")?.focus():n&&a.focus()}a.onclick=()=>o(!s.classList.contains("drawer-open")),e.addEventListener("keydown",t=>{t.key==="Escape"&&s.classList.contains("drawer-open")&&o(!1,!0)}),e.addEventListener("click",t=>{s.classList.contains("drawer-open")&&!a.contains(t.target)&&o(!1,!0)})}var Lt=It(Et());var Ee=`* {
  box-sizing: border-box;
}
:root {
  color-scheme: dark;
  font-family: Inter, "Segoe UI", Arial, sans-serif;
  color: #e3e5ea;
  background: #15171b;
  --edge: #303237;
  --muted: #a4a7ae;
  --accent: #e5a481;
}
body {
  margin: 0;
  height: 100dvh;
  display: flex;
  flex-direction: column;
}
button,
input {
  font: inherit;
}
button {
  cursor: pointer;
  border: 0;
  color: inherit;
  background: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border-radius: 6px;
}
button:hover {
  background: #36383c;
}
button:disabled {
  opacity: 0.32;
  cursor: default;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
i,
.logo {
  display: inline-flex;
  flex: none;
}
svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
header,
.toolbar,
footer {
  display: flex;
  align-items: center;
  flex: none;
  border-bottom: 1px solid var(--edge);
}
header {
  height: 70px;
  background: #191b1f;
  padding: 0 29px;
  gap: 18px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.8px;
}
.brand strong {
  font-weight: 400;
  color: #b7b6b2;
}
.logo {
  margin-right: 6px;
  color: #e7af8f;
}
.logo svg {
  width: 30px;
  height: 30px;
  stroke-width: 1.9;
}
.brandline,
.divider {
  height: 19px;
  width: 1px;
  background: #414246;
}
.product {
  color: var(--muted);
  font-size: 14px;
}
#open {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 16px;
}
#open:hover {
  background: #f2c2a6;
}
.toolbar {
  height: 54px;
  gap: 12px;
  background: #212327;
  padding: 0 25px;
  font-size: 14px;
  position: relative;
  justify-content: space-between;
}
.filename {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  max-width: 33%;
}
.filename i {
  color: #b9bac1;
}
.filename span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.controls {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #c5c6cb;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  font-variant-numeric: tabular-nums;
}
.controls button,
#close {
  width: 28px;
  height: 29px;
}
.controls .divider {
  margin: 0 7px;
}
.controls input {
  background: #2d3035;
  border: 1px solid #46494f;
  width: 39px;
  height: 28px;
  border-radius: 4px;
  text-align: center;
  color: white;
}
.slash {
  color: #80838c;
}
#zoom {
  min-width: 41px;
  text-align: center;
}
#toggle {
  font-size: 13px;
  background: #34302e;
  color: #ebba9c;
  border: 1px solid #53443d;
  padding: 6px 10px;
}
#toggle[aria-expanded="false"] {
  background: transparent;
  color: var(--muted);
  border-color: var(--edge);
}
main {
  display: flex;
  min-height: 0;
  flex: 1;
  position: relative;
}
#reader {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 34px 28px;
  background: #15171a;
  scrollbar-color: #4a4c50 #191b1d;
}
.paper {
  margin: 0 auto;
  position: relative;
  background: #f7f4eb;
  box-shadow: 0 4px 16px #0004;
}
.hiddenCanvasElement {
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}
.paper canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.marks,
.textLayer {
  position: absolute;
  inset: 0;
}
.marks {
  pointer-events: none;
  mix-blend-mode: multiply;
}
.marks b {
  position: absolute;
  opacity: 0.58;
}
.textLayer {
  overflow: clip;
  text-align: initial;
  line-height: 1;
  text-size-adjust: none;
  forced-color-adjust: none;
  transform-origin: 0 0;
  caret-color: transparent;
}
.textLayer :is(span, br) {
  color: transparent;
  position: absolute;
  white-space: pre;
  cursor: text;
  transform-origin: 0 0;
}
.textLayer span.markedContent {
  top: 0;
  height: 0;
}
.textLayer ::selection {
  background: #6b92c966;
}
aside {
  width: 285px;
  background: #1c1e22;
  border-left: 1px solid var(--edge);
  display: flex;
  flex-direction: column;
}
aside[hidden],
[hidden] {
  display: none ;
}
.asidehead {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 21px 20px 18px;
}
.asidehead > i {
  color: var(--accent);
}
h1 {
  font-size: 17px;
  margin: 0;
  font-weight: 600;
}
.asidehead #count {
  font: 12px monospace;
  background: #303237;
  padding: 2px 6px;
  border-radius: 4px;
  color: #bbb;
}
#close {
  margin-left: auto;
  color: #95989f;
}
.pick {
  margin: 0 20px;
  padding: 0 0 19px;
  border-bottom: 1px solid var(--edge);
}
.pick p {
  font-size: 13px;
  color: #aaadb5;
  margin: 0 0 12px;
}
#colors {
  display: flex;
  gap: 11px;
}
#colors button {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--color);
  border: 4px solid #1c1e22;
  outline: 1px solid transparent;
  color: #292929;
}
#colors button[aria-pressed="true"] {
  outline-color: var(--color);
}
#colors svg {
  width: 13px;
  height: 13px;
  stroke-width: 2.4;
}
#notes {
  overflow: auto;
  padding: 0 20px;
  flex: 1;
}
.empty {
  text-align: center;
  margin: 65px 0 20px;
}
.empty i {
  background: #272a2e;
  padding: 13px;
  color: #91959b;
  border-radius: 12px;
}
.empty h2 {
  font-size: 15px;
  margin: 16px 0 8px;
  font-weight: 500;
}
.empty p {
  color: #a4a7af;
  font-size: 13px;
  line-height: 1.6;
  margin: 0 auto;
  max-width: 212px;
}
.note {
  display: block;
  text-align: left;
  width: 100%;
  margin-top: 16px;
  border: 1px solid var(--edge);
  border-left: 3px solid var(--color);
  padding: 12px;
  font-size: 14px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.note small {
  display: block;
  color: #adb0b6;
  margin-bottom: 6px;
}
.local,
footer {
  color: #9b9fa7;
  font-size: 12px;
}
.local {
  display: flex;
  align-items: center;
  gap: 8px;
  border-top: 1px solid var(--edge);
  padding: 15px 20px;
}
.local svg,
footer svg {
  width: 14px;
  height: 14px;
}
footer {
  background: #1c1e22;
  border-top: 1px solid var(--edge);
  height: 31px;
  padding: 0 22px;
  justify-content: space-between;
  gap: 16px;
}
footer > span {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
#footname {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#position {
  white-space: nowrap;
}
#message {
  position: fixed;
  bottom: 45px;
  left: 50%;
  transform: translateX(-50%);
  background: #36383d;
  padding: 10px 18px;
  border-radius: 8px;
  box-shadow: 0 4px 20px #0006;
  font-size: 14px;
}
@media (max-width: 850px) {
  aside {
    width: 246px;
  }
  .filename {
    max-width: 25%;
  }
  #reader {
    padding: 23px 15px;
  }
}
@media (max-width: 680px) {
  header {
    height: 57px;
    padding: 0 14px;
    gap: 10px;
  }
  .product,
  .brandline,
  .filename,
  #toggle span {
    display: none;
  }
  .toolbar {
    padding: 0 12px;
  }
  .controls {
    position: static;
    transform: none;
  }
  .toolbar #toggle {
    margin-left: auto;
  }
  aside {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 2;
    box-shadow: -5px 0 22px #0005;
  }
  .brand {
    font-size: 18px;
  }
  #reader {
    padding: 18px 10px;
  }
  footer {
    padding: 0 10px;
  }
}
.tools,
.pickhead,
.edithead,
.editactions {
  display: flex;
  align-items: center;
  gap: 8px;
}
#marker,
#visibility,
#dismiss {
  width: 32px;
  height: 32px;
  color: var(--muted);
}
#marker[aria-pressed="true"] {
  color: var(--accent);
  background: #34302e;
  box-shadow: inset 0 -2px var(--accent);
}
.pickhead {
  justify-content: space-between;
  margin-bottom: 8px;
}
.pickhead p {
  margin: 0;
}
#visibility[aria-pressed="false"] {
  opacity: 0.52;
}
.hide-marks .marks {
  visibility: hidden;
}
.comment-preview {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 8px;
  color: var(--muted);
  font-size: 13px;
  white-space: pre-wrap;
}
dialog {
  background: #202226;
  color: inherit;
  border: 1px solid #414348;
  border-radius: 12px;
  padding: 20px;
  width: min(396px, calc(100% - 26px));
  max-height: 85dvh;
  box-shadow: 0 16px 65px #0006;
}
dialog::backdrop {
  background: #090a0c70;
}
.edithead {
  justify-content: space-between;
}
.edithead h2 {
  font-size: 18px;
  margin: 0;
}
dialog blockquote {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 23dvh;
  overflow: auto;
  margin: 16px 0 5px;
  padding: 0 12px;
  border-left: 3px solid;
  font:
    17px/1.5 Georgia,
    serif;
}
#source {
  margin: 0 0 20px 15px;
  color: var(--muted);
  font-size: 12px;
  overflow-wrap: anywhere;
}
dialog label {
  font-size: 14px;
}
dialog textarea {
  display: block;
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  color: inherit;
  background: #17191d;
  border: 1px solid #4c4e53;
  border-radius: 6px;
  padding: 10px;
  margin-top: 7px;
  resize: vertical;
  width: 100%;
}
#feedback {
  font-size: 13px;
  color: var(--accent);
  margin: 8px 0;
}
#feedback:empty {
  display: none;
}
.editactions {
  margin-top: 16px;
}
.editactions button {
  font-size: 13px;
  padding: 8px;
}
#remove {
  color: #e5aca1;
}
#save {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  padding-inline: 16px;
}
@media (max-width: 430px) {
  .toolbar {
    gap: 4px;
    padding-inline: 8px;
  }
  .controls {
    gap: 3px;
  }
  .controls .divider {
    margin: 0 3px;
  }
  .tools {
    gap: 3px;
  }
}
@media (max-width: 350px) {
  .controls button {
    width: 24px;
  }
  .controls input {
    width: 29px;
  }
}
#more-wrap {
  position: relative;
}
#more {
  letter-spacing: 2px;
  min-width: 36px;
  height: 32px;
  font-weight: bold;
  color: var(--muted);
}
#options {
  position: absolute;
  right: 0;
  top: 100%;
  width: 238px;
  z-index: 6;
  background: #24262b;
  border: 1px solid #44474b;
  border-radius: 8px;
  box-shadow: 0 10px 26px #0006;
  padding: 12px;
  max-height: calc(100dvh - 135px);
  overflow: auto;
}
#options label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 3px;
}
#options select {
  width: 100%;
  background: #303239;
  border: 1px solid var(--edge);
  border-radius: 4px;
  padding: 6px;
  color: inherit;
  margin-bottom: 8px;
}
#options > button {
  padding: 7px 6px;
  width: 100%;
  justify-content: flex-start;
}
#options hr {
  border: 0;
  border-top: 1px solid #414348;
  margin: 6px 0;
}
.zoomrow,
.zoomrow > div,
.trackhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.zoomrow {
  padding-left: 6px;
}
.zoomrow button {
  width: 32px;
  height: 32px;
}
#tracker {
  width: 96vw;
  max-width: 1400px;
  height: 94dvh;
  max-height: 94dvh;
  padding: 0;
}
#tracker[open] {
  display: flex;
  flex-direction: column;
}
.trackhead {
  padding: 8px 16px;
  background: #222429;
}
.trackhead button {
  padding: 7px 10px;
  background: #37393c;
}
iframe {
  width: 100%;
  flex: 1;
  border: 0;
  background: #15171b;
}
.slot {
  margin: 0 auto 18px;
  background: #353639;
  position: relative;
}
.slot:last-child {
  margin-bottom: 0;
}
#elapsed {
  margin-left: auto;
}
:root {
  --accent: var(--rt-ac, #7c8cff);
  --muted: var(--rt-mu, #aaa);
  --edge: var(--rt-bd, #303238);
  background: var(--rt-bg, #101114);
  color: var(--rt-tx, #ddd);
}
header,
aside,
footer,
.trackhead,
dialog,
#options {
  background: var(--rt-card, #191b1f);
}
.toolbar,
#options select,
.controls input,
.empty i,
#count,
.trackhead button {
  background: var(--rt-card2, #23252a);
}
#reader,
dialog textarea {
  background: var(--rt-bg, #15171a);
}
.logo,
.asidehead > i,
#elapsed {
  color: var(--accent);
}
#open,
#save {
  background: var(--accent);
  color: #12141a;
}
#open:hover {
  background: color-mix(in srgb, var(--accent) 85%, white);
}
#toggle,
#marker[aria-pressed="true"] {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, var(--rt-card, #202226));
  border-color: color-mix(in srgb, var(--accent) 35%, var(--rt-card, #202226));
}
#colors button {
  border-color: var(--rt-card, #191b1f);
}
.note-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.note-controls select {
  color: inherit;
  background: var(--rt-card2, #23252a);
  border: 1px solid var(--edge);
  border-radius: 5px;
  padding: 4px;
}
#elapsed {
  font-size: 12px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
#quick-actions {
  position: fixed;
  z-index: 10;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid var(--edge);
  color: var(--rt-tx, #ddd);
  background: var(--rt-card2, #26282d);
  box-shadow: 0 4px 16px #0005;
}
.quick-buttons,
.quick-colors {
  display: flex;
  gap: 1px;
}
.quick-buttons button,
.quick-colors button {
  width: 32px;
  height: 32px;
  padding: 0;
}
.quick-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--note-color);
  color: #252525;
}
.quick-dot svg {
  width: 13px;
  height: 13px;
}
#quick-delete:hover {
  color: #ef9a91;
}
#quick-actions form {
  padding: 6px;
  display: grid;
  gap: 8px;
  width: min(238px, calc(100vw - 30px));
}
#quick-actions label {
  font-size: 13px;
}
#quick-actions textarea {
  width: 100%;
  box-sizing: border-box;
  resize: none;
  font: inherit;
  font-size: 14px;
  background: var(--rt-bg, #181a1e);
  color: inherit;
  border: 1px solid var(--edge);
  border-radius: 4px;
  padding: 7px;
}
#quick-actions form button {
  justify-self: end;
  font-size: 13px;
  padding: 4px 10px;
  color: var(--accent);
}
#tracker[open]{inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0}
.intro{margin:12vh auto;padding:36px;max-width:550px}.intro h2{font:34px Georgia,serif;margin:16px 0}.intro p{color:var(--muted);line-height:1.7}.intro button,#study-tools button,#results button{padding:8px;border:1px solid var(--edge)}.night .paper canvas{filter:invert(.92) hue-rotate(180deg)}#study-dialog{width:min(540px,96vw)}#study-tools,#results{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}#results p,#results textarea{width:100%;white-space:pre-wrap}i,.logo,.empty i{background:transparent}#quick-actions svg{background:transparent}.trackhead:has(#back[hidden]){display:none}
#reminder{font-size:12px;color:var(--muted)}.tools #open{font-size:13px;padding:6px 9px;background:transparent;color:inherit}.quick-buttons button,.logo,.empty i{background:transparent}
@media(max-width:550px){.tools #open{font-size:0;gap:0}.controls{gap:1px}}
#nav-wrap{position:relative}#nav-popup{position:absolute;right:0;top:100%;min-width:155px;z-index:6;background:var(--rt-card,#202226);border:1px solid var(--edge);border-radius:7px;padding:5px}#nav-popup button{display:block;width:100%;text-align:left;padding:8px}
#comment-tip{position:fixed;z-index:7;pointer-events:none;background:color-mix(in srgb,var(--annotation) 15%,var(--rt-card,#202226));border:1px solid color-mix(in srgb,var(--annotation) 52%,transparent);border-left:3px solid var(--annotation);padding:8px 12px;border-radius:6px;max-width:min(290px,90vw);max-height:30vh;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
#pdf-settings label,#pdf-settings select{display:block;margin:6px 0}#file-exports button{padding:8px}

/* Dashboard components */

      :root {
        --bg: #080808;
        --card: #111;
        --card2: #171717;
        --tx: #ececec;
        --mu: #8a8a8a;
        --bd: #1f1f1f;
        --ac: #7c8cff;
        --ac2: color-mix(in srgb, var(--ac) 14%, var(--card));
        color-scheme: dark;
        box-sizing: border-box;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }
      #pg > h2 {
        display: none;
      }
      #hd {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
      }
      .ht {
        font-size: 20px;
      }
      .clk {
        font-size: 26px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.02em;
      }
      .ringw {
        position: relative;
        width: min(70vw, 260px);
        margin: 10px auto;
      }
      .ringw svg {
        display: block;
        width: 100%;
      }
      .ringi {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .ringw .big {
        font-size: 48px;
      }
      .fc .ringw {
        width: min(80vw, 340px);
      }
      .fc .ringw .big {
        font-size: 64px;
      }
      body.focus nav {
        display: none;
      }
      body.focus main {
        max-width: 640px;
        margin: 0 auto;
      }
      .sw {
        animation: fi 0.3s ease;
      }
      @keyframes fi {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .cal {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;
        text-align: center;
      }
      .cd {
        aspect-ratio: 1;
        padding: 0;
        border-radius: 6px;
        background: var(--card2);
        transition: background 0.3s ease;
      }
      .l1 {
        background: color-mix(in srgb, var(--ac) 25%, var(--card));
      }
      .l2 {
        background: color-mix(in srgb, var(--ac) 45%, var(--card));
      }
      .l3 {
        background: color-mix(in srgb, var(--ac) 70%, var(--card));
      }
      .l4 {
        background: var(--ac);
        color: #000;
      }
      .cd.sel {
        outline: 2px solid var(--tx);
      }
      .sw1 {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        padding: 0;
        border: 2px solid var(--bd);
      }
      .sw1.on {
        border-color: var(--tx);
      }
      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none ;
          transition: none ;
        }
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        background: var(--bg);
        color: var(--tx);
        font:
          15px/1.5 system-ui,
          -apple-system,
          'Segoe UI',
          sans-serif;
      }
      .app {
        display: flex;
        min-height: 100vh;
      }
      nav {
        width: 210px;
        padding: 20px 12px;
        border-right: 1px solid var(--bd);
        position: sticky;
        top: 0;
        height: 100vh;
        flex-shrink: 0;
      }
      nav h1 {
        font-size: 18px;
        margin: 0 8px 16px;
      }
      nav a {
        display: block;
        padding: 8px 10px;
        border-radius: 8px;
        color: var(--mu);
        cursor: pointer;
        margin-bottom: 2px;
      }
      nav a.on {
        background: var(--ac2);
        color: var(--ac);
        font-weight: 600;
      }
      main {
        flex: 1;
        padding: 24px;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      #hd,
      #pg {
        width: 100%;
        max-width: 960px;
      }
      body.focus #hd,
      body.focus #pg {
        max-width: 640px;
      }
      h2 {
        margin: 0 0 16px;
        font-size: 22px;
      }
      h3 {
        margin: 20px 0 10px;
        font-size: 16px;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--bd);
        border-radius: 12px;
        padding: 14px;
        min-width: 0;
        transition:
          background 0.25s ease,
          border-color 0.25s ease,
          transform 0.25s ease;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
        justify-content: center;
      }
      .bgrid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 12px;
        justify-content: center;
      }
      .k {
        font-size: 24px;
        font-weight: 700;
        overflow-wrap: break-word;
      }
      .mu {
        color: var(--mu);
        font-size: 13px;
        overflow-wrap: break-word;
      }
      .book {
        display: flex;
        gap: 12px;
      }
      .cov {
        width: 64px;
        height: 92px;
        border-radius: 6px;
        background: var(--ac2);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        font-size: 24px;
      }
      .cov img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .bi {
        flex: 1;
        min-width: 0;
      }
      .bar {
        height: 6px;
        background: var(--bd);
        border-radius: 3px;
        margin: 6px 0;
        overflow: hidden;
      }
      .bar i {
        display: block;
        height: 100%;
        background: var(--ac);
        transition: width 0.5s ease;
      }
      button,
      select,
      input,
      textarea {
        font: inherit;
        color: var(--tx);
        background: var(--card);
        border: 1px solid var(--bd);
        border-radius: 8px;
        padding: 6px 10px;
        transition:
          background 0.2s ease,
          border-color 0.2s ease,
          opacity 0.2s ease;
      }
      button {
        cursor: pointer;
      }
      button:hover {
        opacity: 0.85;
      }
      button.pri {
        background: var(--ac);
        border-color: var(--ac);
        color: #fff;
      }
      button.sm {
        padding: 3px 8px;
        font-size: 13px;
      }
      .row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 8px;
      }
      input.pg {
        width: 64px;
        padding: 2px 6px;
      }
      .c {
        text-align: center;
      }
      .big {
        font-size: 64px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .badge {
        display: inline-block;
        background: var(--ac2);
        color: var(--ac);
        border-radius: 20px;
        padding: 2px 12px;
        font-size: 13px;
      }
      .c .row {
        justify-content: center;
      }
      #modal {
        position: fixed;
        inset: 0;
        background: #0007;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 20;
      }
      #modal form {
        background: var(--card);
        border-radius: 12px;
        padding: 18px;
        width: 100%;
        max-width: 420px;
        max-height: 90vh;
        overflow: auto;
        display: grid;
        gap: 8px;
      }
      label {
        display: grid;
        gap: 2px;
        font-size: 13px;
        color: var(--mu);
      }
      label input,
      label select {
        width: 100%;
      }
      .hi {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 0;
        border-bottom: 1px solid var(--bd);
        flex-wrap: wrap;
      }
      textarea {
        width: 100%;
        height: 110px;
      }
      @media (max-width: 720px) {
        .app {
          display: block;
        }
        nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          width: auto;
          height: auto;
          display: flex;
          overflow-x: auto;
          padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
          border: 0;
          border-top: 1px solid var(--bd);
          background: var(--card);
          z-index: 10;
          top: auto;
        }
        nav h1 {
          display: none;
        }
        nav a {
          white-space: nowrap;
          margin: 0;
        }
        main {
          padding: 16px 14px 90px;
        }
        .big {
          font-size: 52px;
        }
      }

      /* mapa da semana */
      .wkh {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        flex-wrap: wrap;
      }
      .wkt {
        font-size: 20px;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--mu);
        flex: none;
      }
      .dot.strong {
        background: #4ade80;
      }
      .dot.normal {
        background: var(--ac);
      }
      .dot.low {
        background: #fbbf24;
      }
      .dot.weak {
        background: #f87171;
      }
      .wkg {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 6px;
        margin-top: 14px;
      }
      .wd {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 2px;
        background: var(--card2);
        border-radius: 8px;
        font-size: 12px;
      }
      .wd:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .wd.today {
        border-color: var(--ac);
      }
      .wv {
        min-height: 18px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .wt {
        position: relative;
        width: 100%;
        max-width: 30px;
        height: 84px;
        background: color-mix(in srgb, var(--tx) 9%, var(--card2));
        border-radius: 5px;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
      }
      .wt i {
        display: block;
        width: 100%;
        background: var(--ac);
        border-radius: 3px 3px 0 0;
        transition: height 0.5s ease;
      }
      .wt em {
        position: absolute;
        left: 0;
        right: 0;
        border-top: 1px dashed var(--tx);
        opacity: 0.6;
      }
      .ws {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      .ws div {
        background: var(--card2);
        border-radius: 8px;
        padding: 8px 10px;
      }
      .ws b {
        display: block;
        font-size: 18px;
      }
      #tip {
        position: fixed;
        display: none;
        z-index: 30;
        max-width: 260px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--card2);
        color: var(--tx);
        border: 1px solid var(--bd);
        box-shadow: 0 8px 24px #0009;
        font-size: 12.5px;
        line-height: 1.4;
        white-space: pre-line;
        pointer-events: none;
      }
      h3[data-tip],
      b[data-tip],
      .wkt[data-tip] {
        cursor: help;
      }
      button:disabled {
        cursor: default;
        opacity: 0.45;
      }
      @media (hover: hover) {
        .hn {
          display: none;
        }
      }
      .tl {
        text-align: center;
      }
      .bst {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .bst .card:last-child .k {
        font-size: 20px;
        line-height: 1.3;
      }
      .book.full {
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 20px 14px;
      }
      .book.full .cov {
        width: 84px;
        height: 120px;
        font-size: 32px;
      }
      .book.full .bi {
        width: 100%;
        max-width: 560px;
        flex: none;
      }
      @media (max-width: 560px) {
        .bst {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      /* artigos */
      .arts {
        display: grid;
        gap: 14px;
        max-width: 760px;
        margin: 16px auto 0;
      }
      .art {
        display: grid;
        gap: 8px;
        padding: 18px 20px;
        background: var(--card);
        border: 1px solid var(--bd);
        border-left: 3px solid var(--ac);
        border-radius: 4px 12px 12px 4px;
      }
      .art[data-st='done'] {
        border-left-color: #4ade80;
      }
      .art[data-st='todo'],
      .art[data-st='paused'],
      .art[data-st='dropped'] {
        border-left-color: var(--mu);
      }
      .art-k {
        font-size: 12px;
        letter-spacing: 0.06em;
        color: var(--ac);
      }
      .art-t {
        margin: 0;
        font:
          700 22px/1.25 Georgia,
          'Times New Roman',
          serif;
      }
      .art-t a {
        cursor: pointer;
      }
      .art-t a:hover {
        color: var(--ac);
      }
      .art-s {
        margin: 0;
        font:
          15px/1.6 Georgia,
          'Times New Roman',
          serif;
        color: var(--mu);
      }
      .art-src {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        justify-content: inherit;
        font-size: 12px;
        color: var(--mu);
      }
      .chip {
        padding: 2px 10px;
        border: 1px solid var(--bd);
        border-radius: 999px;
        background: var(--card2);
        color: var(--tx);
      }
      .art-f {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .art-f .bar {
        flex: 1;
        min-width: 120px;
        margin: 0;
      }
      .adet {
        max-width: 680px;
        margin: 0 auto;
        display: grid;
        gap: 12px;
        justify-items: center;
        padding: 28px 18px;
        border-top: 1px solid var(--bd);
        border-bottom: 1px solid var(--bd);
      }
      .adet .bar {
        width: 100%;
        margin: 0;
      }
      .art-h {
        margin: 0;
        font:
          700 32px/1.2 Georgia,
          'Times New Roman',
          serif;
        text-wrap: balance;
      }
      .art-sum {
        margin: 0;
        max-width: 60ch;
        text-align: left;
        font:
          17px/1.7 Georgia,
          'Times New Roman',
          serif;
      }
      .srcs {
        display: grid;
        gap: 6px;
        max-height: 150px;
        overflow: auto;
        padding: 8px 10px;
        border: 1px solid var(--bd);
        border-radius: 8px;
      }
      .srcs legend {
        font-size: 12px;
        color: var(--mu);
        padding: 0 4px;
      }
      .ck {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 8px;
      }
      .ck input {
        width: auto;
      }

      /* menu: \xEDcones, vers\xE3o compacta e vers\xE3o no topo */
      nav a {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .ic {
        font-size: 16px;
        line-height: 1;
        filter: grayscale(1);
        opacity: 0.75;
      }
      nav a.on .ic,
      nav a:hover .ic {
        filter: none;
        opacity: 1;
      }
      @media (min-width: 721px) {
        body.nm nav {
          width: 60px;
          padding: 16px 8px;
        }
        body.nm nav h1,
        body.nm nav .lb {
          display: none;
        }
        body.nm nav a {
          justify-content: center;
          padding: 10px 0;
        }
        body.nm .ic {
          font-size: 20px;
        }
        body.nt .app {
          flex-direction: column;
        }
        body.nt nav {
          width: auto;
          height: auto;
          position: sticky;
          top: 0;
          z-index: 10;
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 4px;
          padding: 8px 16px;
          border-right: 0;
          border-bottom: 1px solid var(--bd);
          background: var(--bg);
          overflow-x: auto;
        }
        body.nt nav h1 {
          margin: 0 12px 0 0;
          font-size: 16px;
          white-space: nowrap;
        }
        body.nt nav a {
          margin: 0;
          white-space: nowrap;
          padding: 6px 12px;
        }
      }
      @media (max-width: 720px) {
        nav a {
          flex-direction: column;
          gap: 2px;
          font-size: 11px;
          padding: 6px 10px;
        }
      }
      body.focus nav {
        display: none ;
      }
      /* abas da biblioteca */
      .tabs {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .tb {
        display: flex;
        align-items: center;
        gap: 6px;
        border-radius: 20px;
        padding: 5px 14px;
        background: none;
        color: var(--mu);
      }
      .tb span {
        font-size: 12px;
        opacity: 0.7;
      }
      .tb.on {
        background: var(--ac2);
        border-color: var(--ac);
        color: var(--ac);
        font-weight: 600;
      }
      /* navega\xE7\xE3o de semanas e linhas das configura\xE7\xF5es */
      .wkn {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .wkn button:disabled {
        opacity: 0.3;
        cursor: default;
      }
      .srow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--bd);
      }
      .srow:last-child {
        border-bottom: 0;
      }
      .srow input[type='range'] {
        width: 160px;
        padding: 0;
      }
    .wkn{justify-content:space-between}.wkn [data-act="wn"]{margin-left:auto;order:5}.ws,.tl,.quote,.last{text-align:center}.last .book{max-width:360px;margin:auto}.last .cov{margin:auto}.ic:empty{display:none}.row:has(#resume-pdf){justify-content:center}.nav-icon{width:18px;height:18px;stroke:currentColor;stroke-width:1.5;fill:none;background:transparent}.last .book{display:flex;flex-direction:column;align-items:center}.last h3,.last .bi{text-align:center}.goal,.tl,.ws{text-align:center}.goals{text-align:center;margin:24px auto;max-width:840px}.goals .row{justify-content:center}.goals .card{border:1px solid var(--bd);box-shadow:none}

/* Online cover choices share the compact registration scale. */
.online-covers{display:grid;gap:8px;min-width:0}.online-cover-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.registration-body .online-cover-heading label{display:flex;align-items:center;gap:8px;font-size:14px}.online-cover-heading input[type=checkbox]{width:16px;min-width:16px;height:16px;flex:none;padding:0}.online-cover-heading button{display:inline-flex;align-items:center;gap:8px;padding:8px 12px}.online-cover-heading svg{width:16px;height:16px}.online-covers>small,.online-covers>[role=status]{font-size:12px;color:var(--secondary);margin:0}.online-covers>[role=status]:empty,.online-cover-results:empty{display:none}.online-cover-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:8px 0}.online-cover-card{display:grid;align-content:start;justify-items:center;gap:8px;min-width:0;padding:8px;border:1px solid transparent;border-radius:12px;background:transparent;text-align:center}.online-cover-card[aria-pressed=true]{border-color:var(--highlight);background:var(--surface)}.online-cover-card img{width:100%;max-width:88px;height:120px;object-fit:contain;border-radius:4px}.online-cover-card strong,.online-cover-card small{width:100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:12px;line-height:1.4;overflow-wrap:anywhere}.online-cover-card small{color:var(--secondary)}.online-cover-card[hidden]{display:none}@media(max-width:400px){.online-cover-results{gap:8px}.online-cover-heading{gap:8px}.online-cover-card{padding:4px}.online-cover-card img{height:104px}}

/* Shared components */
body{font:400 var(--base)/1.5 var(--sans);color:var(--ink);background:var(--ground)}
button,input,select,textarea{font-family:inherit}
button,a[data-nav],input,select,textarea{transition:background-color var(--fast),color var(--fast),border-color var(--fast)}
button,input,select,textarea{border-radius:8px}
:where(button,a,input,select,textarea,summary):focus-visible{outline:2px solid var(--brand);outline-offset:3px}
.card,dialog,#options,#nav-popup,#quick-actions{border:1px solid var(--rule);border-radius:var(--radius);box-shadow:none;background:var(--surface)}
.card{padding:24px;margin-block:16px}.grid,.bgrid,.row{gap:var(--unit)}
h1,h2,.ht{font:650 var(--xl)/1.15 var(--sans);letter-spacing:-.035em}
h3{font:600 var(--lg)/1.35 var(--sans);margin:24px 0 8px}.mu,.local,footer{color:var(--secondary);font-size:var(--xs)}
button.pri,#intro-open,#save{background:var(--highlight);color:var(--neutral);border:1px solid transparent}
button.pri:hover,#intro-open:hover,#save:hover{background:color-mix(in srgb,var(--highlight) 94%,var(--on-action))}
.lucide{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;background:transparent}
header,.toolbar,aside,footer,#nv,#reader{border-color:var(--rule)}header,aside,footer,#nv{background:var(--surface)}
header{height:72px;padding-inline:32px}.toolbar{background:var(--ground);height:56px}
.brand,.ht{color:var(--ink)}.logo,.asidehead>i,#nv a.on,.brand strong{color:var(--brand)}
#nv a{padding:8px 16px;gap:16px;border-radius:8px}#nv a.on{background:color-mix(in srgb,var(--brand) 10%,var(--ground))}
#hd{padding-bottom:16px;border-bottom:1px solid var(--rule);margin-bottom:24px}
#pg>h3:first-child{margin-top:0}.dot.strong,.dot.normal{background:var(--brand)}.dot.low,.dot.weak{background:var(--highlight)}
#pg .wk .ws,.last{padding-block:16px}.trackhead{background:var(--surface)}
#reader{background:var(--ground)}
.intro{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(200px,.9fr);align-items:center;gap:48px;max-width:960px;margin:clamp(32px,10vh,104px) auto;padding:clamp(24px,5vw,64px);border:1px solid var(--rule);border-radius:24px;background:var(--surface)}
.intro h2{font:600 clamp(32px,4.4vw,64px)/1.06 var(--sans);letter-spacing:-.055em;max-width:12ch;margin:0 0 24px;text-wrap:balance}
.intro p{font:400 var(--base)/1.6 var(--sans);color:var(--secondary);margin:0 0 32px;max-width:40ch}
#intro-open{display:inline-flex;padding:12px 24px;min-height:48px;font-size:var(--sm);font-weight:650;gap:8px}
.intro .reading-art{width:100%;height:auto;fill:none;stroke:none;color:var(--brand);overflow:visible}
#read-help,.product,.filename{font-size:var(--sm)}
#nav-popup:not([hidden]),#options:not([hidden]),#study-dialog[open]{animation:appear 180ms ease-out}
@keyframes appear{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:680px){header{height:56px;padding-inline:16px}.intro{gap:24px;margin:24px auto;padding:32px 24px;grid-template-columns:1fr}.intro .reading-art{grid-row:1;width:112px}.intro h2{font-size:32px;max-width:none;margin-bottom:16px}.intro p{margin-bottom:24px}.card{padding:16px}.toolbar{height:48px}#nv a{padding:8px}.ht{font-size:var(--lg)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}
body.nt #nv { justify-content: safe center; }
.page-theme{display:flex;align-items:center;gap:4px;font-size:var(--xs);color:var(--secondary)}.page-theme select{font:inherit;padding:6px;color:var(--ink);background:var(--surface);border:1px solid var(--rule)}
#notes h2{font:600 var(--sm)/1.4 var(--sans);margin:20px 0 8px;color:var(--secondary)}
.note-list,.outline-list{list-style:none;padding:0;margin:0;width:100%}
.note-list li+li,.outline-list li+li{border-top:1px solid var(--rule)}
.note-list .note{margin:0;border:0;border-left:3px solid var(--color);border-radius:0;padding:8px 12px;text-align:left;background:transparent}
#results .outline-list button{width:100%;justify-content:space-between;text-align:left;border:0;border-radius:4px;min-height:40px}
.outline-list small{white-space:nowrap;color:var(--secondary)}.outline-list .outline-list{padding-left:16px;border-left:1px solid var(--rule)}
.note-list button:hover,#results .outline-list button:hover{background:var(--raised)}
#colors,.quick-colors{flex-wrap:wrap}.quick-colors{max-width:9rem}
@media(max-width:680px){.page-theme span{display:none}.page-theme select{max-width:60px}.toolbar .tools{gap:2px}}
header .filename{display:flex;max-width:calc(100% - 64px)}
header #dashboard{margin-inline-start:auto;width:44px;height:44px;color:var(--brand)}
header #dashboard svg{width:24px;height:24px}
.toolbar .tools{margin-inline-start:auto}
#pg .row,.bgrid,.grid{gap:12px}
#pg .last{margin-block:24px}
#pg button:not(.sw1):not(.wd):not(.cd){min-height:36px}
@media(prefers-reduced-motion:no-preference){
 #dashboard svg{transition:transform 180ms ease}
 #dashboard:hover svg,#dashboard:focus-visible svg{transform:translateY(-2px)}
 .book[data-act]{transition:transform 180ms ease,border-color 180ms ease}
 .book[data-act]:hover{transform:translateY(-2px);border-color:var(--brand)}
}
.reader-focus>.reader-header,.reader-focus aside,.reader-focus .toolbar .tools,.reader-focus footer>span:first-of-type:not(#reading-dates){display:none}
.reader-focus .toolbar{height:40px;justify-content:center}
.reader-focus .controls{position:static;transform:none}
#exit-reader-focus{color:var(--brand);padding:4px 8px}
#reading-dates{color:var(--secondary);white-space:normal}
footer:has(#reading-dates:not([hidden])){height:auto;min-height:32px;flex-wrap:wrap}
#pdf-settings label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px;margin:12px 0}
#session-history .hi{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:12px 0}
#session-history .hi button{margin-inline-start:12px;padding:6px 12px}
#session-history summary{padding-block:12px;cursor:pointer}
.session-layout,.focus #pg{max-width:920px;margin-inline:auto}.session-layout .row,.focus #pg .row{justify-content:center;gap:12px}.session-layout h2,.session-layout h3{text-align:center}
header #find-open{margin-left:auto;min-height:40px;min-width:40px}header #dashboard{margin-left:8px}
#find-bar:not([hidden]){display:flex;align-items:center;gap:8px;width:min(100%,640px);align-self:center;padding:8px 12px;background:var(--surface);border-bottom:1px solid var(--rule)}
#find-query{flex:1;min-width:0;font:inherit;border:0;background:transparent;color:var(--ink);padding:8px}#find-count{font-size:var(--xs);color:var(--secondary);max-width:32%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#find-bar button,#page-theme{min-width:32px;min-height:32px}
::highlight(pdf-find){background:#f7bd57;color:#171717}
@media(max-width:480px){.session-layout .row>button{flex:1 1 112px}#find-bar{gap:2px}#find-query{font-size:14px}}
.hex-control,#quick-actions .hex-control{display:flex;align-items:center;gap:4px;width:100%;margin-top:8px;padding:0}
.hex-control input{min-width:0;width:6.5rem;flex:1;padding:6px;border:1px solid var(--chosen,var(--rule));border-radius:6px;font:14px monospace;background:var(--surface);color:var(--ink)}
.hex-control button,#quick-actions .hex-control button{width:auto;padding:6px;font-size:12px}
.toolbar .controls{position:static;transform:none;margin-inline:auto}
.toolbar .tools{margin-inline-start:0}
.reader-zoom{display:flex;align-items:center;gap:4px;margin-inline-start:8px;padding-inline-start:8px;border-inline-start:1px solid var(--rule)}
.reader-zoom #zoom{min-width:5ch;text-align:center;font-variant-numeric:tabular-nums}
@media(max-width:760px){
 .toolbar:not(.reader-focus .toolbar){height:auto;flex-wrap:wrap;justify-content:center;padding-block:4px;gap:4px 12px}
 .toolbar .controls{margin-inline:0}
}

.reader-focus .toolbar,.reader-focus footer{display:none}
.reader-focus #reader{padding:0}
.reader-focus aside:not([hidden]){display:flex;position:absolute;right:8px;top:64px;bottom:8px;z-index:12;width:min(336px,94vw);border:1px solid var(--rule);border-radius:12px;overflow:auto}
#focus-dock{position:fixed;z-index:16;top:0;left:50%;transform:translateX(-50%);padding:8px 0}
#focus-tools{position:relative;display:flex;align-items:center;padding:4px;max-width:98vw;overflow:auto;border-radius:14px;background:var(--surface);border:1px solid var(--rule);box-shadow:0 2px 12px #0002;transition:opacity .18s,transform .18s}
#focus-tools button{width:36px;height:36px;flex:none}
#focus-dot{height:12px;width:12px;border-radius:50%}
#focus-zoom{font-size:.75rem;font-variant-numeric:tabular-nums}
#focus-handle{position:absolute;left:50%;top:0;transform:translateX(-50%);width:72px;height:22px}
#focus-handle span{background:var(--secondary);width:32px;height:3px;border-radius:4px}
#focus-dock.retracted #focus-tools{opacity:0;transform:translateY(-110%);pointer-events:none}
#focus-dock.retracted{width:80px;height:24px}
#focus-dock[data-position=side]{right:0;left:auto;top:50%;transform:translateY(-50%);padding:0 8px}
#focus-dock[data-position=side] #focus-tools{flex-direction:column;max-height:94dvh}
#focus-dock[data-position=side] #focus-handle{left:auto;right:0;top:50%;transform:translateY(-50%);width:22px;height:72px}
#focus-dock[data-position=side] #focus-handle span{height:32px;width:3px}
#focus-dock[data-position=side].retracted{width:24px;height:80px}
#focus-dock[data-position=side].retracted #focus-tools{transform:translateX(110%)}
.reader-focus:has(#focus-dock[data-position=side]) aside{right:60px;width:min(336px,calc(100vw - 76px))}
.page-writing{position:absolute;z-index:3;padding:0;border:0;border-radius:0;background:transparent}
.paper .page-writing canvas{width:100%;height:auto}
.page-writing:hover{outline:1px dashed #888;background:transparent}
.placing-text .paper,.placing-text .paper *{cursor:crosshair;user-select:none}
#write-dialog{width:min(360px,94vw)}#write-dialog textarea{display:block;width:100%;margin:8px 0 16px}
@media(max-width:480px){#focus-tools button{width:32px}}
@media(prefers-reduced-motion:reduce){#focus-tools{transition:none}}

/* Shared geometry across the dashboard, library, sessions and reader. */
.card,.shelf,.art,.intro{border-radius:20px}
dialog,#options,#nav-popup,#quick-actions,#find-bar,.book .cov{border-radius:16px}
button:not(.sw1):not(.cb),input:not([type=color]):not([type=checkbox]):not([type=radio]),select,textarea,#nv a,.note{border-radius:10px}

.button-primary,button.pri,#save,#intro-open{background:var(--highlight);color:var(--on-action)}
.button-secondary,.theme-select{border:1px solid var(--rule);background:var(--surface);color:var(--ink)}
.button-ghost{border-color:transparent;background:transparent;color:var(--ink)}
.button-destructive,[data-act="del"],[data-act="clr"],#remove,#quick-delete{color:var(--danger)}
button:not(.page-writing):not(.sp):not(.cd){min-height:2.25rem}
button:active:not(:disabled){filter:brightness(.94)}button:disabled,[aria-busy=true]{opacity:.6}button[aria-busy=true]{cursor:progress}
input:not([type=checkbox]):not([type=range]),select,textarea{color:var(--ink);background-color:var(--surface);border-color:var(--rule)}
[aria-invalid=true],input:user-invalid{outline:2px solid var(--danger)}
dialog::backdrop{background:#10131880}dialog{max-height:94dvh;overflow:auto}
#tracker{overflow:hidden}
#nv,aside{overflow-y:auto;overscroll-behavior:contain}
#nav-popup,#options,#focus-dock{z-index:var(--z-menu)}
#message{z-index:var(--z-toast)}
#nv [aria-current=page]{color:var(--ink);background:var(--raised)}
#hd .ht{margin:0}#hd{height:auto;min-height:4rem}
#hd .row{min-width:0}.theme-control{display:inline-flex;align-items:center}
.art-sum,#excerpt,#results p,.comment-preview{max-width:70ch;text-align:left;line-height:1.65;overflow-wrap:anywhere}
blockquote{margin-inline:0;padding-inline-start:1rem;border-inline-start:.2rem solid var(--brand)}
pre,code,kbd{font-family:var(--mono)}pre{overflow:auto;padding:1rem;background:var(--raised)}td,th{padding:.5rem;text-align:start}
.book{position:relative}.book:not(.full) .bi>b button::after{content:"";position:absolute;inset:0}.book .row button{position:relative}
@media(max-width:680px){#hd{grid-template-columns:minmax(0,1fr) auto}#hd #clk{display:none}.theme-select{max-width:7rem}#reader~aside:not([hidden]){position:absolute;inset:0 0 0 auto;width:min(85vw,22rem);z-index:var(--z-menu);box-shadow:var(--shadow)}}

#drawer-toggle{display:none}
#mdl:not([open]){display:none}#mdl[open]{padding:0;border:0;width:min(32rem,94vw);background:var(--surface)}
#mdl #modal{position:static;display:block;padding:0;background:transparent}
#mdl form{width:100%;max-width:none;color:var(--ink);background:var(--surface)}
@media(max-width:720px){
 body:not(.focus) #drawer-toggle{display:inline-flex;margin:.5rem 1rem;background:var(--surface);color:var(--ink)}
 body .app #nv{display:none}body .app #nv.drawer-open{display:flex;flex-direction:column;align-items:stretch;position:fixed;inset:3.5rem auto .5rem .5rem;width:min(18rem,85vw);height:auto;padding:1rem;background:var(--surface);border:1px solid var(--rule);border-radius:var(--radius);box-shadow:var(--shadow);z-index:var(--z-menu)}
 #nv.drawer-open a{flex-direction:row;justify-content:flex-start;min-height:2.5rem}#nv.drawer-open .lb{display:inline}
}

:where(table){width:100%;border-collapse:collapse}tr+tr{border-block-start:1px solid var(--rule)}
:where(article,blockquote) :is(ul,ol){padding-inline-start:1.5em}
:where(article) a[download]{display:inline-flex;align-items:center;gap:var(--unit);padding:var(--unit)}
progress,input[type=checkbox],input[type=range]{accent-color:var(--highlight)}
#tracker .trackhead,#nv{scrollbar-gutter:stable}
#options kbd{margin-inline-start:auto;color:var(--secondary);font-size:var(--xs)}
#hd .row{flex-wrap:wrap}#hd .theme-control{max-width:100%}
#notes .empty,#results:empty{color:var(--secondary)}
[data-state=success]{color:var(--success)}[role=alert],[data-state=error]{color:var(--danger)}[data-state=warning]{color:var(--warning)}
#message{background:var(--raised);color:var(--ink)}

/* Page appearance is display-only: PDF bytes and the OCR canvas stay original. */
.paper canvas{filter:url(#page-tones)}
#page-theme{position:relative;display:inline-grid;place-items:center;width:2.5rem;height:2.5rem;cursor:pointer}
#page-theme .theme-select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
#page-theme:focus-within{outline:2px solid var(--brand);border-radius:var(--radius)}
#page-theme .light-icon,html:is([data-theme="warm-sepia"],[data-theme="soft-mist"],[data-theme="all-white"]) #page-theme .dark-icon{display:none}
html:is([data-theme="warm-sepia"],[data-theme="soft-mist"],[data-theme="all-white"]) #page-theme .light-icon{display:flex}
#colors button,.quick-colors button{flex:0 0 2.25rem;width:2.25rem;height:2.25rem;min-height:2.25rem;aspect-ratio:1;border-radius:50%;padding:0}
#colors button[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
#hd{display:flex;justify-content:space-between;gap:var(--unit);flex-wrap:wrap}
#hd h1{color:var(--secondary);font-weight:500}
#hd button svg{width:1.125rem;height:1.125rem;stroke-width:1.6}
.card,dialog,#options,#nav-popup,#quick-actions{border-radius:var(--radius-card);box-shadow:none}
button:not(.sw1):not(.cb):not([data-color]),input,textarea,select{border-radius:var(--radius)}
.quick-colors button:not(.sw1):not(.cb){border-radius:50%}
.card{padding:clamp(1rem,2vw,1.75rem)}
.card.tl{display:grid;align-content:center;gap:.5rem;container-type:inline-size;font-variant-numeric:tabular-nums}
.card.tl .k{font-size:clamp(1rem,12cqi,2rem);line-height:1.15;overflow-wrap:anywhere}
.tl small{color:var(--secondary)}
.book-highlights{max-width:70ch;margin:2rem auto;line-height:1.65}.book-highlights ol{list-style:none;padding:0}.book-highlights li{margin:1rem 0;padding:1rem;background:var(--surface);border-radius:var(--radius-card);overflow-wrap:anywhere}.book-highlights blockquote{border-left-width:2px;white-space:pre-wrap}.book-highlights p{white-space:pre-wrap}
.transfer-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:1rem}.transfer-grid h4{margin:0 0 1rem}.transfer input{max-width:100%}.transfer output{color:var(--secondary)}
.command-dialog{width:min(28rem,94vw);padding:1.25rem}.command-dialog input{width:100%;margin:.5rem 0;padding:.65rem}.command-list{display:grid;gap:.25rem}.command-list button{justify-content:flex-start;text-align:left;padding:.5rem}
:root{scrollbar-width:thin}.badge,.chip{background:var(--raised);color:var(--ink);border-radius:999px}
html body [hidden][hidden]{display:none}
@media(prefers-reduced-motion:reduce){html body *,html body *::after,html body *::before{animation:none;transition:none;scroll-behavior:auto}}
.reader-header{height:auto;min-height:3.5rem;flex-wrap:wrap;gap:.25rem;padding:.5rem 1rem}
.reader-header .filename{flex:1 1 6rem;opacity:.65}
.reader-header .toolbar{position:static;flex:1 1 auto;border:0;background:transparent;padding:0;height:auto;gap:.5rem}
.reader-header .tools{display:flex;flex-wrap:wrap;justify-content:center}
.reader-header #dashboard{margin:0}
.transfer-card{background:var(--raised);border-radius:var(--radius-card);padding:1rem;display:grid;gap:.5rem;align-content:start}
.transfer-card h3{display:flex;align-items:center;gap:.5rem;margin:0 0 .5rem}
html:is([data-theme=all-black],[data-theme=midnight-slate],[data-theme=deep-forest]) .marks{mix-blend-mode:screen}
@media(max-width:700px){.reader-header .toolbar{flex-basis:100%}}
.transfer-card button,.transfer-grid .card button{padding-inline:var(--space-3)}
.transfer-grid h4{display:flex;align-items:center;gap:var(--unit)}
.transfer-grid h4 svg{width:1.125rem;height:1.125rem}


.book-highlights table{width:100%;table-layout:fixed;border-collapse:collapse}
.book-highlights th,.book-highlights td{vertical-align:top;text-align:start;padding:.75rem;overflow-wrap:anywhere;white-space:pre-wrap}
.book-highlights th:first-child{width:55%}.book-highlights th{font-size:.875rem;color:var(--secondary)}
.book-highlights blockquote{margin:.25rem 0}
#quick-actions [hidden]{display:none}

#find-bar[hidden]{display:none}
.book .row{gap:.5rem;flex-wrap:wrap}.book .row button{min-height:2.5rem;padding-inline:.875rem}
#study-dialog:has(#pdf-settings:not([hidden])){width:min(28rem,94vw);padding:1.5rem;border-radius:.875rem}
#pdf-settings{display:grid;gap:.5rem}
#pdf-settings select{width:100%;min-height:2.5rem;padding-inline:.75rem}
#pdf-settings label{font-size:.875rem}
#pdf-settings label:has(input){margin:.25rem 0}

/* Explicit visibility wins over each panel's component display rules. */
#pdf-settings[hidden],#file-exports[hidden],#study-tools button[hidden]{display:none}
#nv,body.nt #nv{background:transparent;border:0;box-shadow:none}
#hd{background:transparent;border:0;min-height:2.5rem;padding-inline:0}
#nv a{background:transparent}
#nv a.on,#nv [aria-current=page]{background:transparent;color:var(--brand)}
.accent-options{border:0;padding:0;margin:1rem 0;display:flex;gap:.75rem;flex-wrap:wrap}
.accent-options legend{font-size:.875rem;color:var(--secondary);padding:0;margin-bottom:.75rem}
button:where(:not(.pri):not(.button-primary):not(#save):not(#intro-open):not(.page-writing):not([data-color]):not(#focus-handle)),.accent-options button{border-radius:1rem;background:var(--surface);box-shadow:3px 3px 8px color-mix(in srgb,var(--ground) 80%,black),-2px -2px 6px color-mix(in srgb,var(--surface) 93%,white);padding-inline:.875rem}
button:active:not(:disabled),.accent-options [aria-pressed=true]{box-shadow:inset 2px 2px 5px color-mix(in srgb,var(--ground) 80%,black);color:var(--brand)}
button.pri,#save,#intro-open{background:var(--highlight);color:var(--on-action)}
.accent-options button{min-height:2.5rem}
#quick-actions button,#colors button,.quick-colors button{box-shadow:none}
#colors button,.quick-colors button{border-radius:50%}

/* Keep action labels readable in every pointer state. */
button.pri,button.pri:hover,button.pri:active,button.button-primary,button#save,button#intro-open{
 background:var(--highlight);color:var(--on-action);opacity:1;font-weight:600
}
button:not(:disabled){opacity:1}
#nv a,#nv a:hover,#nv a[aria-current=page]{text-decoration:none;border-bottom:0}
#hd{border-bottom:0}
.row,.editactions,.editactions>form{gap:.75rem}
button{line-height:1.4}
.note-list{display:grid;gap:1rem}
.note-list li+li{border:0}
.note-list .note{padding:1rem;border-radius:.75rem}
.note .comment-preview{display:block;margin-top:.75rem;padding-top:.75rem;border-top:1px solid var(--rule)}
.book-highlights table{border-collapse:separate;border-spacing:0 .875rem}
.book-highlights tbody td{background:var(--surface);padding:1rem}
.book-highlights th:first-child{width:18%}
.book-highlights th:nth-child(2){width:42%}
.book-highlights td+td{border-inline-start:1px solid var(--rule)}
.book-highlights tbody td:first-child{border-radius:.75rem 0 0 .75rem}
.book-highlights tbody td:last-child{border-radius:0 .75rem .75rem 0}
@media(max-width:480px){.book-highlights th,.book-highlights tbody td{padding:.5rem;font-size:.875rem}}
#comment-tip{background:color-mix(in srgb,var(--annotation) 28%,var(--surface));color:var(--ink);border:1px solid color-mix(in srgb,var(--annotation) 65%,var(--surface));border-radius:1rem;padding:.875rem 1rem;line-height:1.6;box-shadow:var(--shadow)}
#comment-tip[hidden]{display:none}

#quick-color{padding:0;flex:0 0 2.25rem;width:2.25rem}
#quick-actions .quick-dot{display:inline-flex;align-items:center;justify-content:center;flex:0 0 .875rem;width:.875rem;min-width:.875rem;height:.875rem;aspect-ratio:1;border-radius:50%}

.book,.book.full{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1rem}
.book .bi,.book.full .bi{width:100%;min-width:0;text-align:center}
.book .bi>b{display:block}
.book .bi>b button{justify-content:center;text-align:center;max-width:100%;overflow-wrap:anywhere}
.book .bi>.mu{margin-top:.5rem}
.book .row{justify-content:center;margin-top:1rem}
.book .bar{width:min(100%,24rem);height:.75rem;margin:1rem auto .75rem;border-radius:999px;overflow:hidden;background:var(--raised)}
.book .bar i{display:block;height:100%;border-radius:inherit;background:var(--highlight);transition:width 240ms ease}
.session-picker fieldset{border:0;padding:0;margin:0}
.session-picker legend{margin-bottom:1rem;font-weight:500}
.session-books{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:1rem}
.session-books button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5rem;min-height:8rem;padding:1rem;text-align:center;overflow-wrap:anywhere}
.session-books button span,.session-books button small{color:var(--secondary)}
.session-books button[aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px;background:var(--raised);color:var(--ink)}
.session-picker>.row{justify-content:center;margin-top:1.5rem;gap:1rem}
@media(prefers-reduced-motion:reduce){.book .bar i{transition:none}}

#nv a svg{display:block;width:1.25rem;height:1.25rem;min-width:1.25rem;flex:0 0 1.25rem;stroke:currentColor;fill:none}
body.nm #nv a{min-width:2.5rem;min-height:2.75rem;padding:.625rem 0}
.duration-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:1rem;margin:1.5rem 0}
.duration-card{padding:1rem;background:var(--surface);border-radius:1rem;text-align:center}
.duration-card label{display:block;color:var(--ink);font-weight:500}
.duration-card small{color:var(--secondary)}
.duration-stepper{display:flex;align-items:center;justify-content:center;gap:.5rem;margin:.5rem 0}
.duration-stepper input{appearance:textfield;width:5rem;text-align:center;font-size:1.75rem;font-variant-numeric:tabular-nums;border:0;padding:.25rem}
.duration-stepper input::-webkit-inner-spin-button,.duration-stepper input::-webkit-outer-spin-button{appearance:none;margin:0}
.duration-stepper>div{display:grid;gap:.25rem}
.duration-stepper button{width:2.5rem;min-height:2.25rem;padding:0}
.duration-presets{justify-content:center;gap:.75rem}
.duration-presets [aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px}
#notes{overflow:auto;overscroll-behavior:contain}
#notes .note{width:100%;overflow-wrap:anywhere}

/* Activity color remains visible above shared button surfaces. */
:root[data-theme]{--calendar-1:color-mix(in srgb,var(--highlight) 35%,var(--ground));--calendar-2:var(--highlight);--calendar-3:color-mix(in srgb,var(--highlight) 35%,var(--ink));--calendar-ink-1:var(--ink);--calendar-ink-2:var(--on-action);--calendar-ink-3:var(--ground)}
.cal button.cd{display:flex;flex-direction:column;gap:.375rem;align-items:center;justify-content:center;min-height:4rem;padding:.5rem .25rem;border:1px solid var(--rule);border-radius:.75rem;box-shadow:none;background:var(--raised);color:var(--ink)}
.cal button.cd.l1,.wkg button.wd.l1,.calendar-key.level-1{background:var(--calendar-1);color:var(--calendar-ink-1)}
.cal button.cd.l2,.wkg button.wd.l2,.calendar-key.level-2{background:var(--calendar-2);color:var(--calendar-ink-2)}
.cal button.cd.l3,.wkg button.wd.l3,.calendar-key.level-3{background:var(--calendar-3);color:var(--calendar-ink-3)}
.cal button.cd.l4,.wkg button.wd.l4,.calendar-key.level-4{background:var(--calendar-4);color:var(--calendar-ink-4)}
.cal button.cd.l5,.wkg button.wd.l5,.calendar-key.level-5{background:var(--calendar-5);color:var(--calendar-ink-5)}


.cal button.cd small{font-size:.625rem;color:inherit;white-space:nowrap}
.cal button.cd[aria-current=date]{border:2px solid var(--ink)}
.cal button.cd[aria-pressed=true]{outline:3px solid var(--brand);outline-offset:2px}
.calendar-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem 1rem;margin-top:1rem;font-size:.75rem;color:var(--secondary)}
.calendar-legend>span{display:inline-flex;align-items:center;gap:.375rem}
.calendar-key{width:.875rem;height:.875rem;display:inline-block;border-radius:.25rem;background:var(--raised);border:1px solid var(--rule)}
.cal{grid-template-columns:repeat(7,minmax(0,1fr))}
.cal button.cd{width:100%;min-width:0}
@media(max-width:480px){.cal button.cd{min-height:3rem;aspect-ratio:auto;padding:.375rem 0}.cal button.cd small{font-size:.55rem}}

.art-sum{font-family:var(--reading-font);font-size:var(--reading-size);line-height:var(--reading-line);max-width:68ch;margin:1.5rem auto;text-align:start;white-space:pre-wrap}
.reading-preferences{display:grid;gap:1.25rem}
.reading-preferences label{display:grid;gap:.5rem}
.reading-preferences output{font-variant-numeric:tabular-nums;color:var(--secondary)}
.focus-clock{display:block;text-align:center;color:var(--secondary);font-size:1rem;font-variant-numeric:tabular-nums;margin:1rem auto}
body.focus .ringw{margin-inline:auto}
#quick-actions,#focus-tools{background:color-mix(in srgb,var(--surface) 94%,transparent);backdrop-filter:blur(12px)}
#reader-progress{display:block;width:100%;height:3px;border:0;appearance:none;flex:none;background:var(--raised)}
#reader-progress::-webkit-progress-bar{background:var(--raised)}
#reader-progress::-webkit-progress-value{background:var(--highlight)}
#reader-progress::-moz-progress-bar{background:var(--highlight)}
.reader-focus #reader-progress{display:none}

.settings-page{display:grid;gap:2.5rem;width:100%;max-width:56rem;margin:auto}
.settings-section{display:grid;grid-template-columns:minmax(10rem,1fr) minmax(0,2.4fr);gap:2rem;align-items:start}
.settings-heading h2{font-size:1.125rem;font-weight:600;letter-spacing:-.02em;margin:0 0 .5rem}
.settings-heading p{font-size:.875rem;line-height:1.6;color:var(--secondary);margin:0;max-width:24ch}
.settings-card{background:var(--surface);padding:1.5rem;border:1px solid color-mix(in srgb,var(--rule) 55%,transparent);border-radius:18px;display:grid;gap:1.5rem;min-width:0}
.settings-card label{margin:0}
.setting-row,.setting-switch{display:flex;align-items:center;justify-content:space-between;gap:1rem;line-height:1.5}
.settings-card .theme-select{max-width:none}
.setting-row select{min-width:9rem;max-width:60%;min-height:2.5rem}
.setting-range{display:grid;gap:.75rem}
.setting-range>span{display:flex;align-items:baseline;gap:.5rem}
.setting-range output{margin-inline-start:auto;color:var(--secondary);font-variant-numeric:tabular-nums}
.settings-card input[type=range]{width:100%;margin:0}
.setting-switch input[type=checkbox]{appearance:none;position:relative;flex:0 0 2.75rem;width:2.75rem;height:1.5rem;margin:0;background:var(--raised);border:1px solid var(--rule);border-radius:999px;cursor:pointer;transition:background 160ms ease}
.setting-switch input[type=checkbox]::before{content:"";position:absolute;width:1rem;height:1rem;left:.1875rem;top:.1875rem;background:var(--secondary);border-radius:50%;transition:transform 160ms ease}
.setting-switch input:checked{background:var(--highlight);border-color:var(--highlight)}
.setting-switch input:checked::before{background:var(--on-action);transform:translateX(1.25rem)}
.settings-card fieldset{border:0;padding:0;margin:0;min-width:0}
.settings-card legend{padding:0;margin-bottom:.75rem;color:var(--ink);font-size:.875rem}
.navigation-options .row{gap:.5rem;margin:0;flex-wrap:wrap}
.navigation-options [aria-pressed=true]{outline:2px solid var(--brand);outline-offset:2px}
.settings-links{display:grid;gap:1rem}
.settings-links button{justify-content:space-between;min-height:2.75rem;text-align:start}
.settings-links a{font-size:.875rem;color:var(--secondary)}
.settings-card details{min-width:0}
.settings-card summary{cursor:pointer;font-size:.875rem;padding:.375rem 0}
.settings-card details[open]>summary{margin-bottom:1rem}
.settings-card textarea{width:100%;margin:.75rem 0;padding:.75rem}
.settings-card .transfer-grid{margin-bottom:1rem;align-items:end}
.settings-card .transfer-grid h3{font-size:.875rem;border:0;margin:0 0 .75rem;padding:0}
.settings-danger summary{color:var(--danger)}
.settings-danger p{color:var(--secondary);font-size:.875rem}
.settings-card #transfer-status:empty{display:none}
@media(max-width:800px){.settings-section{grid-template-columns:1fr;gap:1rem}.settings-heading p{max-width:none}}
@media(max-width:420px){.settings-card{padding:1rem}.setting-row{flex-wrap:wrap}.setting-row select{max-width:100%;flex:1}.settings-card .accent-options{gap:.5rem}}
@media(prefers-reduced-motion:reduce){.setting-switch input,.setting-switch input::before{transition:none}}

@keyframes readtrack-enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:no-preference){
 html:not([data-motion=off]) #nv a{transition:color 160ms ease,background-color 160ms ease}
 html:not([data-motion=off]) button{transition:background-color 160ms ease,color 160ms ease,box-shadow 160ms ease}
}

.info-tooltip{position:fixed;z-index:var(--z-toast);width:max-content;max-width:min(19rem,calc(100vw - 1rem));max-height:calc(100dvh - 1rem);overflow:hidden;display:grid;gap:.375rem;padding:.875rem 1rem;color:var(--ink);background:color-mix(in srgb,var(--surface) 96%,transparent);backdrop-filter:blur(12px);border:1px solid var(--rule);border-radius:14px;box-shadow:0 .5rem 1.5rem #0002;pointer-events:none;font-size:.8125rem;line-height:1.6;overflow-wrap:anywhere}
.info-tooltip strong{font-size:.875rem;font-weight:600;letter-spacing:-.01em}
.info-tooltip span{color:var(--secondary);font-variant-numeric:tabular-nums}
.info-tooltip[hidden]{display:none}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .info-tooltip:not([hidden]){animation:readtrack-enter 140ms var(--ease)}}

.number-control{display:inline-flex;align-items:center;gap:.25rem;max-width:100%;vertical-align:middle;border:1px solid var(--rule);border-radius:12px;background:var(--surface);padding:.25rem}
.number-control input[type=number]{appearance:textfield;min-width:2.5rem;width:5rem;max-width:100%;border:0;margin:0;background:transparent;padding:.25rem;text-align:center;font-variant-numeric:tabular-nums}
.number-control input::-webkit-inner-spin-button,.number-control input::-webkit-outer-spin-button{appearance:none;margin:0}
.number-arrows{display:grid;gap:.125rem;flex:none}
.number-arrows button{padding:0;width:2.25rem;min-height:2.25rem;box-shadow:none}
.number-arrows svg{width:1rem;height:1rem;stroke:currentColor;stroke-width:1.6;fill:none}
.book .generated-cover{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;padding:0;background:hsl(var(--cover-hue) 22% 26%);color:#e3e8e2;border:1px solid #ffffff18;border-radius:3px 9px 9px 3px;box-shadow:none}
.book .generated-cover::before{content:"";position:absolute;inset:0 auto 0 5px;width:1px;background:#ffffff18}
.book .generated-cover>span{display:flex;align-items:center;justify-content:center}
.book .generated-cover svg{width:26px;height:26px;stroke:currentColor;stroke-width:1.4;fill:none;opacity:.85}
.book.full .generated-cover svg{width:32px;height:32px}
.cover-options{border:1px solid var(--rule);border-radius:12px;padding:1rem;margin:1rem 0}
.cover-options legend{padding:0 .5rem;color:var(--secondary)}
#cover-feedback:empty{display:none}
#cover-feedback{font-size:.875rem;color:var(--danger)}
#cover-upload[hidden]{display:none}

/* One compact horizontal control keeps the same height as neighboring buttons. */
.number-control{font-size:.875rem;display:inline-grid;grid-template-columns:1.75rem minmax(2.5rem,1fr) 1.75rem;align-items:center;gap:0;width:calc(4.5rem + var(--number-digits,4)*1ch + 2px);min-width:6rem;height:2.25rem;padding:0;border:0;background:transparent;border-radius:0;box-shadow:none;overflow:visible}
.number-control input[type=number]{grid-column:2;grid-row:1;width:100%;min-width:0;height:2.25rem;padding:.25rem;font-size:.875rem}
.number-control .number-arrows{display:contents}
.number-control .number-arrows button{grid-row:1;width:1.75rem;height:2.25rem;min-height:2.25rem;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;color:var(--secondary)}
.number-control [data-direction="-1"]{grid-column:1}
.number-control [data-direction="1"]{grid-column:3}
.number-control .number-arrows button:hover,.number-control .number-arrows button:active{border:0;background:transparent;box-shadow:none;color:var(--ink)}
.number-control .number-arrows svg{width:.875rem;height:.875rem}

@media(min-width:721px){
 body.nm #nv{display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:.5rem}
 body.nm #nv a{flex:none;width:2.75rem;margin:0}
 body.nt #nv{justify-content:safe center;align-items:center}
}

.document-kind{display:block;color:var(--secondary);font-size:.6875rem;line-height:1.5;margin-bottom:.5rem}
@media(min-width:721px){
 body.top-compact #nv{justify-content:safe center;gap:.75rem;padding:.5rem 1rem}
 body.top-compact #nv .lb{display:none}
 body.top-compact #nv a{display:flex;align-items:center;justify-content:center;width:2.5rem;min-height:2.5rem;padding:.5rem;margin:0}
}

#mdl[open]{width:min(34rem,calc(100vw - 1.5rem));max-height:calc(100dvh - 1.5rem);border:1px solid var(--rule);border-radius:18px;overflow:auto}
#mdl form.registration-form{display:block;padding:0;margin:0;border:0}
.registration-header{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:1rem;height:auto;min-height:4rem;padding:1rem 1.5rem;background:var(--surface);border:0}
.registration-header h2{margin:0;font-size:1.25rem;font-weight:600;letter-spacing:-.03em}
.registration-header button{width:2.25rem;min-height:2.25rem;padding:0;background:transparent;box-shadow:none}
.registration-body{display:grid;gap:1.75rem;padding:1rem 1.5rem 1.5rem}
.registration-section,.registration-body .cover-options{display:grid;gap:1rem;min-width:0;margin:0;padding:0;border:0}
.registration-section legend,.registration-body .cover-options legend{padding:0;margin-bottom:1rem;font-size:.75rem;font-weight:500;color:var(--secondary)}
.registration-body label{display:grid;gap:.5rem;margin:0;font-size:.875rem;line-height:1.5;min-width:0}
.registration-body input:not([type=checkbox]):not([type=number]),.registration-body select,.registration-body textarea{width:100%;min-width:0;min-height:2.5rem;padding:.625rem .75rem;border:1px solid var(--rule);border-radius:10px;font:inherit;background:var(--ground)}
.registration-body textarea{height:auto;min-height:7rem;resize:vertical;line-height:1.65}
.registration-body .number-control{justify-self:start}
.registration-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.registration-body small{color:var(--secondary);font-size:.75rem}
.registration-body input[type=file]{font-size:.75rem;overflow:hidden}
.registration-body input[type=file]::file-selector-button{border:0;border-radius:6px;padding:.5rem .75rem;margin-inline-end:.5rem;color:var(--ink);background:var(--raised);cursor:pointer;font:inherit}
.registration-body summary{cursor:pointer;font-size:.875rem;line-height:1.5;color:var(--secondary)}
.registration-body details[open]>summary{margin-bottom:1rem}
.registration-body .srcs{max-height:12rem;overflow:auto;padding:0;border:0;margin:1rem 0;display:grid;gap:.75rem}
.registration-body .srcs .ck{display:flex;align-items:center;gap:.5rem}
.registration-footer{position:sticky;bottom:0;display:flex;justify-content:flex-end;align-items:center;gap:.75rem;height:auto;padding:1rem 1.5rem;background:var(--surface);border:0}
.registration-footer button{min-height:2.5rem;padding:.5rem 1.25rem}
@media(max-width:420px){.registration-header,.registration-footer{padding:1rem}.registration-body{padding:1rem;gap:1.5rem}.registration-grid{gap:.75rem}}

.card,.settings-card,.duration-card,#mdl[open]{background:var(--surface);border:1px solid color-mix(in srgb,var(--ink) 5%,transparent);box-shadow:var(--soft-shadow);border-radius:18px}
.registration-header,.registration-footer{background:var(--surface)}
#mdl .registration-body input:not([type=checkbox]):not([type=number]):not([type=file]),#mdl .registration-body select,#mdl .registration-body textarea{background:var(--surface);border:1px solid transparent;box-shadow:var(--soft-inset);border-radius:14px;padding:.75rem 1rem}
.registration-upload{padding:1rem;background:var(--surface);box-shadow:var(--soft-inset);border-radius:16px}
.registration-upload>span{display:flex;align-items:center;gap:.5rem}
.registration-upload small{margin-left:auto}
.registration-upload svg{width:1.125rem;height:1.125rem;stroke:currentColor}
#mdl .registration-upload input[type=file]{border:0;padding:.5rem 0 0;background:transparent}
.registration-body .registration-section:first-child>legend{display:none}
.registration-progress>fieldset,.registration-cover>fieldset{margin-top:1rem}
.registration-progress,.registration-cover,.registration-sources{padding:.25rem 0}
#mdl .registration-footer button{box-shadow:var(--soft-shadow);border-radius:14px}
#mdl .registration-footer button:active{box-shadow:var(--soft-inset)}
.book .row button,.settings-links button,.duration-presets button{box-shadow:var(--soft-shadow)}
.book .row button:active,.settings-links button:active,.duration-presets button:active{box-shadow:var(--soft-inset)}
@media(max-width:600px){.card,.settings-card,.duration-card{box-shadow:var(--soft-shadow);border-radius:16px}.registration-body{padding:1rem 1.25rem}.registration-footer,.registration-header{padding:1rem 1.25rem}}

.book .generated-cover{background:color-mix(in srgb,var(--highlight) 24%,var(--surface));color:var(--ink);border-color:color-mix(in srgb,var(--highlight) 35%,var(--surface))}
.book[data-kind=article] .generated-cover{background:color-mix(in srgb,var(--highlight) 40%,var(--surface));border-radius:4px 16px 4px 4px}
.book[data-kind=article] .generated-cover::before{display:none}
.book[data-kind=article] .generated-cover::after{content:"";position:absolute;right:0;top:0;width:.875rem;height:.875rem;border-radius:0 12px 0 4px;background:color-mix(in srgb,var(--highlight) 65%,var(--surface))}
.document-type{display:inline-block;padding:.125rem .5rem;border-radius:999px;color:var(--ink);background:color-mix(in srgb,var(--highlight) 22%,var(--surface));font-weight:600}
.book[data-kind=article] .document-type{background:color-mix(in srgb,var(--highlight) 38%,var(--surface))}
#nv a[aria-current=page]{background:color-mix(in srgb,var(--highlight) 20%,var(--surface));color:var(--ink)}
.navigation-options [aria-pressed=true],.duration-presets [aria-pressed=true],.session-books [aria-pressed=true]{background:color-mix(in srgb,var(--highlight) 22%,var(--surface));color:var(--ink)}
.week-comparison b{font-variant-numeric:tabular-nums}
.registration-footer{flex-wrap:wrap}
#registration-status{flex-basis:100%;margin:0;color:var(--danger);font-size:.875rem;line-height:1.5}
#registration-status:empty{display:none}

/* Informa\xE7\xF5es institucionais, sem interromper a leitura. */
.settings-information-links{display:flex;flex-wrap:wrap;gap:1rem 1.5rem;align-items:center}
.settings-information-links a{color:var(--ink);font-size:.875rem;text-underline-offset:.25em}
.settings-information-note{color:var(--secondary);font-size:.75rem;margin:1rem 0 0}
@keyframes app-arrive{from{opacity:.8}to{opacity:1}}

/* A single motion rhythm, with no overlapping page/card entrance effects. */
#pg.sw,.settings-card,.session-books button{animation:none}
button{vertical-align:middle}
button:hover:not(:disabled){opacity:1}
.row>button,.settings-links>button,.tour-actions>button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;line-height:1.4}
.settings-links>button{justify-content:space-between}
button svg{flex-shrink:0;vertical-align:middle}
.settings-information-links{margin-top:1.25rem}
@media(prefers-reduced-motion:no-preference){
 html:not([data-motion=off]) button,
 html:not([data-motion=off]) #nv a{transition:background-color 180ms var(--ease),color 180ms var(--ease),box-shadow 220ms var(--ease),transform 180ms var(--ease)}
 html:not([data-motion=off]) button:active:not(:disabled){transform:translateY(1px)}
 html:not([data-motion=off]) dialog[open]:not(#tracker):not(.welcome-tour){animation:readtrack-enter 220ms var(--ease)}
 html:not([data-motion=off]) #tracker[open]{animation:app-arrive 180ms var(--ease)}
}
.welcome-tour{position:fixed;inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;padding:0;background:transparent;overflow:hidden;color:var(--ink);pointer-events:none;box-shadow:none}
.welcome-tour::backdrop{background:#0005}
.welcome-tour.tour-welcome::backdrop{backdrop-filter:blur(4px)}
.tour-spotlight{position:fixed;z-index:0;border:2px solid var(--brand);border-radius:12px;box-shadow:0 0 0 200vmax #0005;pointer-events:none}
.tour-spotlight[hidden]{display:none}
.tour-card{position:fixed;z-index:1;left:50%;top:50%;transform:translate(-50%,-50%);width:min(24rem,calc(100% - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;padding:1.5rem;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:20px;box-shadow:var(--soft-shadow);pointer-events:auto}
.welcome-tour:not(.tour-welcome) .tour-card{transform:none}
.tour-top{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.5rem}
.tour-count{font-size:.75rem;color:var(--secondary);letter-spacing:.03em}
.tour-top button,.tour-actions [data-tour=back]{border:0;background:transparent;box-shadow:none;color:var(--secondary);padding:.5rem;min-height:2.5rem}
.tour-symbol{display:grid;place-items:center;width:3rem;height:3rem;margin-bottom:1.5rem;color:var(--brand)}
.tour-symbol[hidden]{display:none}.tour-symbol svg{width:2.5rem;height:2.5rem;stroke-width:1.25}
.tour-card h2{font-size:1.5rem;line-height:1.2;font-weight:600;margin:0 0 1rem;letter-spacing:-.04em}
.tour-card p{font-size:.9375rem;line-height:1.75;color:var(--secondary);margin:0 0 1.5rem}
.tour-actions{display:flex;justify-content:flex-end;align-items:center;gap:1rem;flex-wrap:wrap}
.tour-actions [data-tour=next]{min-height:2.75rem;padding:.625rem 1rem;border-radius:12px}
.tour-actions [hidden]{display:none}
.tour-notice{position:fixed;bottom:1rem;left:1rem;right:1rem;z-index:40;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:1rem;font-size:.875rem}
@media(max-width:700px){.welcome-tour:not(.tour-welcome) .tour-card{left:1rem;right:1rem;bottom:1rem;top:auto;width:auto}.tour-card{padding:1.25rem}}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .tour-spotlight{transition:left 240ms var(--ease),top 240ms var(--ease),width 240ms var(--ease),height 240ms var(--ease)}html:not([data-motion=off]) .welcome-tour[open] .tour-card{animation:tour-reveal 240ms var(--ease)}}
@keyframes tour-reveal{from{opacity:0}to{opacity:1}}
/* Keep the empty PDF canvas out of the dashboard entrance transition. */
#tracker::backdrop{background:var(--ground)}

/* The whole day cell follows the same four-level scale in both calendars. */
.wkg button.wd{border:1px solid var(--rule);box-shadow:none}
.wkg button.wd.l0{background:var(--raised);color:var(--ink)}
.wkg .wd .mu{color:inherit}
.wkg .wd .wt{color:var(--chart-ink);background:color-mix(in srgb,currentColor 12%,transparent)}
.wkg .wd .wt i{background:currentColor;opacity:.65}
.wkg .wd .wt em{border-color:currentColor}
.wkg .wd.today{outline:2px solid var(--brand);outline-offset:2px}
.goal-summary{padding:1.25rem 1.5rem;text-align:start}
.goal-summary-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1.25rem}
.goal-summary-heading h2{font-size:1.125rem;margin:0 0 .25rem}
.goal-summary-heading p,.goal-summary-more{margin:0;color:var(--secondary);font-size:.75rem}
.goal-summary-heading button{flex-shrink:0;background:transparent;box-shadow:none}
.goal-summary-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:1.5rem}
.goal-summary-label,.goal-summary-detail{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;font-size:.8125rem}
.goal-summary-label strong{font-weight:500;overflow-wrap:anywhere}
.goal-summary-label>span{color:var(--secondary);font-variant-numeric:tabular-nums}
.goal-summary-bar{height:.375rem;border-radius:999px;background:var(--raised);overflow:hidden;margin:.75rem 0}
.goal-summary-bar i{display:block;height:100%;border-radius:inherit;background:var(--highlight)}
.goal-summary-detail{font-size:.75rem;color:var(--secondary);flex-wrap:wrap;gap:.25rem 1rem}
.goal-summary-more{margin-top:1rem}
.goal-summary-empty{margin:0;font-size:.875rem;color:var(--secondary)}
@media(max-width:480px){.goal-summary{padding:1rem}.goal-summary-heading{gap:.5rem}.goal-summary-items{gap:1.25rem}}

.goal-summary-controls{display:flex;align-items:center;gap:.5rem;flex-shrink:0}
.goal-summary-add{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-width:2.25rem;min-height:2.25rem;padding:.375rem;border:0;border-radius:10px;background:transparent;box-shadow:none}
.goal-summary-add svg{width:1.125rem;height:1.125rem}
.quick-goal-dialog{width:min(22rem,calc(100vw - 2rem));padding:1.5rem;border-radius:18px;max-height:calc(100dvh - 2rem);overflow:auto}
.quick-goal-dialog form{display:grid;gap:1.25rem}
.quick-goal-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.quick-goal-heading h2{margin:0;font-size:1.25rem}
.quick-goal-heading button{display:grid;place-items:center;width:2.25rem;height:2.25rem;padding:.375rem;background:transparent;border:0;box-shadow:none}
.quick-goal-dialog label{display:grid;gap:.5rem;font-size:.875rem}
.quick-goal-dialog select{width:100%;min-height:2.5rem}
.quick-goal-dialog .number-control{width:100%;justify-content:space-between}
.quick-goal-dialog .number-control input{flex:1;width:100%;font-size:1.25rem}
.quick-goal-presets{display:flex;gap:.75rem;flex-wrap:wrap}.quick-goal-presets[hidden]{display:none}
.quick-goal-presets button{font-size:.8125rem;border:0;background:transparent;box-shadow:none}
.quick-goal-presets [aria-pressed=true]{background:color-mix(in srgb,var(--highlight) 18%,var(--surface));color:var(--ink)}
.quick-goal-hint{font-size:.75rem;color:var(--secondary);line-height:1.6;margin:0}
.quick-goal-actions{display:flex;align-items:center;justify-content:flex-end;gap:1rem}
.quick-goal-actions button{min-height:2.5rem}
.quick-goal-error{color:var(--danger);font-size:.8125rem;margin:0}.quick-goal-error:empty{display:none}
@media(max-width:400px){.quick-goal-dialog{padding:1.25rem}.goal-summary-controls{gap:.25rem}.goal-summary-heading .sm{font-size:.75rem}}

/* Chart ink follows each day; reference lines choose their own plain color. */
.wkg .wd{--chart-ink:var(--calendar-ink-0,var(--ink))}
.wkg .wd.l1{--chart-ink:var(--calendar-ink-1)}
.wkg .wd.l2{--chart-ink:var(--calendar-ink-2)}
.wkg .wd.l3{--chart-ink:var(--calendar-ink-3)}
.wkg .wd .wt em{opacity:1;border-top-width:2px;filter:none;box-shadow:none;outline:0}
.wkg .wd:disabled{opacity:1}
.wkg .wd:disabled>span:not(.wt){opacity:.6}
.calendar-guide{margin:1rem 0 0;font-size:.75rem;color:var(--secondary)}
.calendar-guide>summary{display:flex;align-items:center;justify-content:center;gap:.375rem;width:fit-content;min-height:2rem;margin-inline:auto;padding:.25rem .5rem;cursor:pointer;list-style:none;border-radius:8px}
.calendar-guide>summary::-webkit-details-marker{display:none}
.calendar-guide>summary svg{width:.875rem;height:.875rem;stroke-width:1.5}
.calendar-guide[open]>summary svg{transform:rotate(180deg)}
.calendar-guide>summary:hover{color:var(--ink)}
.calendar-guide-note{margin:1rem 0 0;text-align:center;line-height:1.6}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .calendar-guide>summary svg{transition:transform 180ms var(--ease)}}

.study-planning{margin-top:1.5rem}
.study-planning .goal-summary{margin:0}
.goal-calendar-dialog{position:fixed;inset:auto;margin:0;padding:1.25rem;width:min(23rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;border-radius:18px;background:var(--surface);color:var(--ink)}
.goal-calendar-heading,.goal-calendar-month{display:flex;align-items:center;justify-content:space-between;gap:.75rem}
.goal-calendar-heading{margin-bottom:1rem}
.goal-calendar-heading h2{font-size:1.125rem;margin:0}
.goal-calendar-heading button,.goal-calendar-month button{display:grid;place-items:center;min-width:2rem;min-height:2rem;padding:.375rem;border:0;background:transparent;box-shadow:none}
.goal-calendar-month strong{font-size:.875rem;font-weight:500;text-transform:capitalize}
.goal-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.25rem;margin:1rem 0}
.goal-calendar-grid>span{font-size:.75rem;text-align:center;color:var(--secondary)}
.goal-calendar-day{padding:.375rem 0;min-height:2rem;border:0;border-radius:8px;box-shadow:none;background:var(--raised);color:var(--ink);font-size:.8125rem;font-variant-numeric:tabular-nums}
.goal-calendar-day.l1{background:var(--calendar-1);color:var(--calendar-ink-1)}
.goal-calendar-day.l2{background:var(--calendar-2);color:var(--calendar-ink-2)}
.goal-calendar-day.l3{background:var(--calendar-3);color:var(--calendar-ink-3)}
.goal-calendar-day[aria-current=date]{box-shadow:inset 0 0 0 1px currentColor}
.goal-calendar-day[aria-pressed=true]{outline:2px solid var(--brand);outline-offset:1px}
.goal-calendar-detail{border-top:1px solid var(--rule);padding-top:1rem}
.goal-calendar-detail h3{font-size:.875rem;font-weight:500;margin:0 0 .5rem}
.goal-calendar-stats,.goal-calendar-empty{font-size:.75rem;line-height:1.6;color:var(--secondary);margin:0 0 1rem}
.goal-calendar-comparison{display:flex;align-items:center;gap:1rem}
.goal-calendar-plot{position:relative;display:flex;align-items:flex-end;flex:none;width:2.5rem;height:5rem;border-radius:6px;overflow:hidden;background:var(--raised)}
.goal-calendar-plot>i{display:block;width:100%;background:var(--highlight)}
.goal-calendar-plot>em{position:absolute;left:0;right:0;border:0;filter:none;box-shadow:none;outline:0}
.goal-calendar-plot .daily-goal-line{border-top:2px solid currentColor}
.goal-calendar-plot .daily-average-line{border-top:2px dashed currentColor}
.goal-calendar-references{display:grid;gap:.375rem;min-width:0;font-size:.75rem;line-height:1.5}
.goal-calendar-references>strong{font-size:.875rem;font-weight:500}
.goal-calendar-references>span{display:flex;align-items:center;gap:.375rem}
.goal-calendar-references>span>i{width:.875rem;flex:none;border-top:2px solid currentColor}
.goal-calendar-references>span>.daily-average-line{border-top-style:dashed}
.goal-calendar-references small{font-size:.6875rem;color:var(--secondary)}
@media(max-width:600px){.goal-calendar-dialog{bottom:1rem;width:calc(100% - 2rem)}.goal-summary-add span{display:none}.goal-summary-heading h2{font-size:1rem}}
.goal-calendar-heading{height:auto;min-height:2rem;padding:0;border:0;background:transparent}

/* Monthly reading recap */
.recap-entry{display:flex;justify-content:flex-end;margin:0 0 16px}.recap-entry button,.recap-heading button{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:14px;min-height:40px}.recap-entry svg,.recap-heading svg,.recap-dialog button svg{width:18px;height:18px;flex-shrink:0}.recap-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px}.recap-heading h2{margin:0}.recap-dialog{width:min(1000px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink);overflow:auto;box-sizing:border-box}.recap-dialog::backdrop{background:#000a;backdrop-filter:blur(6px)}.recap-dialog-heading{height:auto;min-height:0;position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:24px;border:0;background:var(--surface)}.recap-dialog-heading p{font-size:11px;letter-spacing:.08em;color:var(--secondary);margin:0 0 8px}.recap-dialog-heading h2{font-size:24px;margin:0}.recap-dialog-heading>button{padding:8px;display:grid;place-items:center;min-width:40px;min-height:40px}.recap-body{display:grid;grid-template-columns:minmax(240px,320px) minmax(0,1fr);gap:24px;padding:0 24px 24px}.recap-controls{display:flex;flex-direction:column;gap:16px;min-width:0}.recap-controls>label,.recap-selects label,.recap-customize label:not(.recap-check){display:flex;flex-direction:column;gap:8px;font-size:14px}.recap-dialog input:not([type=checkbox]),.recap-dialog select,.recap-dialog textarea{box-sizing:border-box;width:100%;min-width:0;font:inherit;border:1px solid var(--rule);border-radius:12px;background:var(--ground);color:var(--ink);padding:12px}.recap-selects{display:grid;grid-template-columns:1fr 1fr;gap:12px}.recap-customize{font-size:14px}.recap-customize summary{cursor:pointer;padding:8px 0}.recap-customize label{margin-top:16px}.recap-check{display:flex;gap:12px;align-items:flex-start;font-size:14px}.recap-check input[type=checkbox]{width:16px;height:16px;min-width:16px;flex:0 0 16px;padding:0;margin-top:3px}.recap-explanation{color:var(--secondary);font-size:12px;line-height:1.6;margin:0}.recap-controls button{display:inline-flex;gap:8px;align-items:center;justify-content:center}.recap-preview-pane{border-radius:16px;background:var(--ground);padding:16px;min-width:0}.recap-preview{max-width:340px;margin:0 auto}.recap-preview canvas{display:block;width:100%;height:auto;border-radius:8px}.recap-size{font-size:12px;text-align:center;color:var(--secondary);margin:12px 0 0}.recap-actions{position:sticky;bottom:0;z-index:2;background:var(--surface);border-top:1px solid var(--rule);height:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;margin:0}.recap-actions>span{font-size:12px;color:var(--secondary)}.recap-actions>div{display:flex;flex-wrap:wrap;gap:12px}.recap-actions button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px}.recap-dialog [hidden]{display:none!important}#recap-feedback{font-size:12px;line-height:1.6;margin:0}#recap-caption-fallback textarea{min-height:160px;resize:vertical}@media(max-width:680px){.recap-dialog{width:calc(100vw - 16px);max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);border-radius:20px}.recap-dialog-heading{padding:16px}.recap-dialog-heading h2{font-size:20px}.recap-dialog-heading p{font-size:10px}.recap-body{grid-template-columns:1fr;gap:16px;padding:0 16px 16px}.recap-controls{gap:12px}.recap-preview{max-width:300px}.recap-actions{padding:12px 16px;display:block}.recap-actions>span{display:none}.recap-actions>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}.recap-actions button{font-size:12px;padding:10px 8px}.recap-entry{justify-content:center}.recap-selects{gap:8px}}@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .recap-dialog[open]{animation:recap-in 180ms ease-out}.recap-preview canvas{transition:opacity 150ms ease-out}}

@keyframes recap-in{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:none}}

.widget-month-day.l1,.goal-calendar-day.l1{background:var(--calendar-1);color:var(--calendar-ink-1)}

.widget-month-day.l2,.goal-calendar-day.l2{background:var(--calendar-2);color:var(--calendar-ink-2)}

.widget-month-day.l3,.goal-calendar-day.l3{background:var(--calendar-3);color:var(--calendar-ink-3)}

.widget-month-day.l4,.goal-calendar-day.l4{background:var(--calendar-4);color:var(--calendar-ink-4)}

.widget-month-day.l5,.goal-calendar-day.l5{background:var(--calendar-5);color:var(--calendar-ink-5)}

.wkg .wd.l4{--chart-ink:var(--calendar-ink-4)}.wkg .wd.l5{--chart-ink:var(--calendar-ink-5)}

/* Numeric readouts stay aligned and never interpolate their text. */
:is(.k,.big,.clk,.ws,.book,.goal-summary,.goal-calendar,.widget-number,output,input[type=number],#position,#elapsed){font-variant-numeric:tabular-nums lining-nums}
.app-dialog{width:min(440px,calc(100% - 32px));padding:24px;border:1px solid color-mix(in srgb,var(--ink) 16%,transparent);border-radius:16px;background:var(--surface);color:var(--ink)}
.app-dialog p{margin:0 0 24px;line-height:1.6}.app-dialog .row{display:flex;justify-content:flex-end;gap:8px}.app-dialog::backdrop{background:rgb(0 0 0 / .55)}
.account-card{display:grid;gap:12px}.account-card p{margin:0}.account-card small,.account-card output{font-size:12px;color:var(--secondary)}.account-card .row{flex-wrap:wrap;gap:8px}.account-identity{overflow-wrap:anywhere}.account-dialog{width:min(440px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:24px;border:1px solid var(--rule);border-radius:16px;background:var(--surface);color:var(--ink)}.account-dialog::backdrop{background:#0008}.account-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:16px}.account-dialog h2{font-size:20px;margin:0}.account-dialog>p{font-size:14px;line-height:1.6;color:var(--secondary);margin:16px 0 24px}.account-form{display:grid;gap:16px}.account-form label{display:grid;gap:8px;font-size:14px}.account-form input{width:100%;min-width:0;box-sizing:border-box}.account-form [role=status]{font-size:12px;line-height:1.5;margin:0}.account-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.account-links button,.account-dialog>header button{background:transparent;box-shadow:none;border:0;font-size:12px}.account-conflict{margin:16px 0;padding:16px 0;border-bottom:1px solid var(--rule)}.account-conflict h3{font-size:14px;overflow-wrap:anywhere}.account-conflict pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;max-height:180px;overflow:auto}
`;var $t=`/* A shared visual language for reading, planning and the PDF tools. */
:root[data-theme]{--radius-card:24px;--radius-panel:24px;--radius-control:12px;--workspace-alpha:76%;--workspace-shade:78%}
html{isolation:isolate}html[data-wallpaper=on]::before{content:"";position:fixed;inset:0;z-index:-1;background-image:linear-gradient(color-mix(in srgb,var(--ground) var(--workspace-shade),transparent),color-mix(in srgb,var(--ground) var(--workspace-shade),transparent)),var(--workspace-image);background-size:cover;background-position:center;pointer-events:none}
html[data-wallpaper=on] body,html[data-wallpaper=on] .app,html[data-wallpaper=on] main,html[data-wallpaper=on] #reader{background:transparent}
.card,.settings-card,.book,.wk,#nv{border-radius:var(--radius-card)}.card,.settings-card,.book,.wk{border:1px solid var(--rule)}
html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-block:24px!important}html[data-widget-layout=blocks] .tl{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:144px;padding:24px 16px}.kpi-symbol{display:none}html[data-widget-layout=blocks] .kpi-symbol{display:block;line-height:1;color:var(--brand)}.kpi-symbol svg{width:22px;height:22px;stroke-width:1.5}html[data-widget-layout=blocks] .tl .k{font-size:clamp(24px,2.8vw,36px);font-weight:600;letter-spacing:-.04em;line-height:1.25;overflow-wrap:anywhere}html[data-widget-layout=blocks] .tl .mu{font-size:13px}.study-planning{margin-block:24px}.activity-widget{margin-block:24px;padding:24px;min-width:0}html[data-year-map=off] [data-activity-widget]{display:none}
html[data-surface-style=solid] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);box-shadow:none}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv,.registration-header,.registration-footer,.recap-dialog-heading,.recap-actions){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px) saturate(1.1);-webkit-backdrop-filter:blur(18px) saturate(1.1);border-color:color-mix(in srgb,var(--ink) 18%,transparent);box-shadow:0 8px 32px #00000012}
html[data-surface-style=glass] :is(.wd,.cd,.goal-calendar-day,.goal-calendar-plot,.paper){backdrop-filter:none;-webkit-backdrop-filter:none}#tracker{border-radius:0}#focus-dock{border-radius:24px}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface)}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
.workspace-settings{display:grid;gap:16px}.workspace-settings .setting-range,.workspace-settings .setting-row{margin:0}.workspace-note{font-size:12px;color:var(--secondary);line-height:1.6;margin:0}.wallpaper-options{border:0;padding:0;margin:0}.wallpaper-options legend{font-size:14px;margin-bottom:12px}.wallpaper-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.wallpaper-grid button{display:grid;gap:8px;width:100%;min-width:0;padding:6px;border:1px solid var(--rule);border-radius:16px;background:var(--ground);box-shadow:none;font-size:12px}.wallpaper-grid button[aria-pressed=true]{border-color:var(--highlight);outline:1px solid var(--highlight);outline-offset:1px}.wallpaper-grid img,.wallpaper-none{display:block;width:100%;height:64px;object-fit:cover;border-radius:10px}.wallpaper-none{background:var(--surface)}.workspace-upload{display:grid;gap:12px}.workspace-upload label{display:grid;gap:8px;font-size:14px}.workspace-upload input{width:100%;min-width:0;font-size:12px}.workspace-upload button{justify-self:start}.workspace-check{display:flex;align-items:flex-start;gap:12px;font-size:14px}.workspace-check input[type=checkbox]{width:16px;height:16px;flex:0 0 16px;min-width:16px;padding:0;margin-top:3px}#workspace-feedback{font-size:12px;line-height:1.6}.workspace-settings [hidden]{display:none!important}
.activity-heading{display:flex;align-items:center;justify-content:space-between;gap:16px}.activity-heading h2{font-size:20px;line-height:1.25;margin:0}.activity-heading select{min-height:40px;border:1px solid var(--rule);background:var(--surface);color:var(--ink);border-radius:12px;padding:8px;max-width:100px}.widget-eyebrow{font-size:10px;letter-spacing:.12em;color:var(--secondary);margin:0 0 8px}.activity-totals{font-size:13px;color:var(--secondary);margin:16px 0 24px}.activity-scroll{overflow-x:auto;overscroll-behavior-x:contain;min-width:0;padding:4px 3px 8px;scrollbar-width:thin}.activity-chart{--activity-cell:14px;position:relative;width:max-content;min-width:0}.activity-months{display:grid;grid-template-columns:repeat(var(--activity-weeks),var(--activity-cell));gap:3px;margin-bottom:8px;font-size:10px;color:var(--secondary)}.activity-grid{display:grid;grid-template-rows:repeat(7,var(--activity-cell));grid-template-columns:repeat(var(--activity-weeks),var(--activity-cell));grid-auto-flow:column;gap:3px}.activity-day{appearance:none;display:block;aspect-ratio:1;min-width:0;min-height:0;width:100%;height:auto;padding:0!important;margin:0;border:0;border-radius:0;box-shadow:none!important;cursor:pointer}.activity-day.level-0,.activity-legend .level-0{background:var(--raised)}.activity-day.level-1,.activity-legend .level-1{background:var(--calendar-1,var(--highlight))}.activity-day.level-2,.activity-legend .level-2{background:var(--calendar-2,var(--highlight))}.activity-day.level-3,.activity-legend .level-3{background:var(--calendar-3,var(--highlight))}.activity-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}.activity-day:disabled{opacity:.25;cursor:default}.activity-grid>span{width:var(--activity-cell);height:var(--activity-cell);aspect-ratio:1}.activity-bottom{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:16px}.activity-legend{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--secondary)}.activity-legend i{display:block;width:12px;height:12px;border-radius:3px}.activity-widget .activity-legend i{border-radius:0}.activity-bottom input{min-width:0;max-width:160px;font-size:12px;color:var(--ink);background:var(--surface);border:1px solid var(--rule);border-radius:10px;padding:8px}.activity-detail{font-size:12px;color:var(--secondary);line-height:1.6;margin:16px 0 0;min-height:20px}
@media(max-width:720px){html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.activity-widget{padding:16px}.activity-heading h2{font-size:18px}.wallpaper-grid{grid-template-columns:repeat(2,minmax(0,1fr))}html[data-widget-layout=blocks] .tl{padding:16px 12px;min-height:136px}html[data-widget-layout=blocks] .tl .mu{font-size:12px}}

:root[data-theme][data-wallpaper=on]{--secondary:var(--ink);--mu:var(--ink)}.workspace-upload>span{font-size:14px}.workspace-upload>div{display:flex;gap:12px;flex-wrap:wrap}
html[data-wallpaper=on] :is(.public-header,.public-article,.public-footer){background:var(--surface);border:1px solid var(--rule);border-radius:24px;padding:24px}html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px)}html[data-wallpaper=on] .public-header{margin-top:16px}html[data-wallpaper=on] .public-article{width:min(76ch,calc(100% - 32px))}html[data-wallpaper=on] .public-footer{margin-bottom:16px}@media(prefers-reduced-transparency:reduce){html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:var(--surface);backdrop-filter:none}}
:root[data-theme]{--radius:12px}#pg .activity-widget .activity-grid button.activity-day{box-sizing:border-box;min-height:0;height:var(--activity-cell);min-width:0;width:var(--activity-cell);aspect-ratio:1;padding:0;border-radius:0}

/* Overview composition shares the same spacing, surfaces and controls as the reader. */
.overview-title,.section-title{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}.overview-title h2,.section-title h2{margin:0}.overview-title button,.overview-editor-heading button{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:transparent;box-shadow:none;border:0;padding:8px;font-size:12px}.overview-title svg,.overview-editor-heading svg,.reading-share-menu svg{width:18px;height:18px;stroke-width:1.5}.overview-editor{display:grid;gap:16px;margin-bottom:24px}.overview-editor[hidden]{display:none!important}.overview-editor-heading{display:flex;align-items:center;justify-content:space-between;gap:16px}.overview-editor-heading h3{font-size:16px;margin:0}.overview-editor .setting-row{margin:0}.overview-toggles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.overview-toggles .workspace-check{margin:0;line-height:1.5}.workspace-subtitle{font-size:16px;margin:8px 0 0}.workspace-feedback{font-size:12px;line-height:1.6}
.overview-context{display:grid;grid-template-columns:repeat(auto-fit,minmax(184px,1fr));gap:24px;margin-bottom:24px}.overview-context:has(>[data-overview-block]:not([hidden])){min-width:0}.overview-context .card{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:144px;position:relative;padding:24px}.widget-number{font-size:clamp(32px,4vw,48px);font-weight:500;letter-spacing:-.05em;line-height:1.1;font-variant-numeric:tabular-nums}.widget-label{font-size:12px;color:var(--secondary)}.date-widget .widget-label:first-child,.date-widget .widget-label:last-child{text-transform:capitalize}.widget-clock-icon{position:absolute;right:16px;top:16px;color:var(--secondary)}.widget-clock-icon svg{width:18px;height:18px;stroke-width:1.5}
.overview-layout{display:grid;grid-template-columns:minmax(0,1fr) 304px;grid-template-areas:"main calendar";gap:24px;align-items:start;margin-bottom:24px}.overview-main{grid-area:main;min-width:0;display:grid;gap:24px}.overview-layout .overview-metrics{margin:0!important}.overview-layout .study-planning{margin:0}.overview-calendar{grid-area:calendar;min-width:0;margin:0;padding:24px}.overview-main:has(>[data-overview-block=metrics]):has(>[data-overview-block=goals]){min-width:0}html[data-calendar-position=left] .overview-layout{grid-template-columns:304px minmax(0,1fr);grid-template-areas:"calendar main"}html[data-calendar-position=bottom] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-show-calendar=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main"}html[data-show-week=off][data-show-goals=off] .overview-main{display:none}html[data-show-week=off][data-show-goals=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"calendar"}html[data-show-week=off][data-show-goals=off][data-show-calendar=off] .overview-layout{display:none}
html[data-widget-layout=blocks] .overview-layout .tl{min-height:120px;padding:24px 16px}html[data-widget-layout=blocks] .kpi-symbol{color:var(--ink)}.widget-calendar-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}.widget-calendar-heading h2{font-size:14px;font-weight:500;text-transform:capitalize;margin:0;text-align:center}.widget-calendar-heading button,.widget-calendar-footer button{border:0;background:transparent;box-shadow:none;padding:8px;min-height:36px;font-size:12px}.widget-calendar-heading svg{width:16px;height:16px}.widget-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:24px 0 16px}.widget-month-grid>span{font-size:10px;color:var(--secondary);text-align:center;margin-bottom:4px}#pg .widget-month-grid .widget-month-day{min-height:0;min-width:0;width:100%;aspect-ratio:1;padding:0;border:0;border-radius:6px;box-shadow:none;font-size:12px;font-variant-numeric:tabular-nums}.widget-month-day.l0{background:var(--raised);color:var(--ink)}.widget-month-day[aria-current=date]{box-shadow:inset 0 0 0 1px currentColor!important}.widget-month-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}.widget-month-day[data-future=true]{opacity:.5}.widget-calendar-footer{display:flex;justify-content:space-between;align-items:center;gap:8px}.widget-calendar-footer .activity-legend{gap:4px}.widget-calendar-footer .activity-legend i{width:10px;height:10px;border-radius:2px}.widget-month-detail{font-size:11px;line-height:1.6;color:var(--secondary);margin:16px 0 0;min-height:36px}html[data-calendar-position=bottom] .overview-calendar{width:100%;max-width:none}html[data-calendar-position=bottom] .widget-month-grid{max-width:448px;margin-inline:auto}html[data-calendar-position=bottom] .widget-month-detail{text-align:center}
html[data-show-date=off] [data-overview-block=date],html[data-show-clock=off] [data-overview-block=clock],html[data-show-time=off] [data-overview-block=time],html[data-show-calendar=off] [data-overview-block=calendar],html[data-show-week=off] [data-overview-block=week],html[data-show-metrics=off] [data-overview-block=metrics],html[data-show-goals=off] [data-overview-block=goals],html[data-show-last=off] [data-overview-block=last],html[data-show-continue=off] [data-overview-block=continue]{display:none!important}html[data-show-date=off][data-show-clock=off][data-show-time=off] .overview-context{display:none}html[data-show-metrics=off] .overview-metrics,html[data-show-goals=off] .study-planning{margin:0!important}
.reading-share-menu{position:relative;flex:none}.reading-share-menu>summary{list-style:none;display:grid;place-items:center;width:40px;min-height:40px;cursor:pointer;border-radius:12px}.reading-share-menu>summary::-webkit-details-marker{display:none}.reading-share-menu>summary:hover{background:var(--raised)}.reading-share-menu>summary:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.reading-share-menu>div{position:absolute;z-index:6;right:0;top:calc(100% + 8px);min-width:240px;max-width:calc(100vw - 48px);padding:8px;border:1px solid var(--rule);border-radius:16px;background:var(--surface);box-shadow:0 8px 24px #0002}.reading-share-menu button{display:flex;align-items:center;gap:12px;border:0;background:transparent;box-shadow:none;width:100%;text-align:left;font-size:14px;padding:12px}
.activity-day.level-4,.activity-legend .level-4{background:var(--calendar-4)}.activity-day.level-5,.activity-legend .level-5{background:var(--calendar-5)}
@media(max-width:1100px){.overview-layout,html[data-calendar-position=left] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-calendar-position=left] .overview-layout{grid-template-areas:"calendar" "main"}.widget-month-grid{max-width:448px;margin-inline:auto}.widget-month-detail{text-align:center}}
@media(max-width:480px){.overview-title{gap:8px}.overview-title button{padding:8px 0}.overview-toggles{gap:16px 8px;font-size:12px}.overview-toggles .workspace-check{font-size:12px;gap:8px}.overview-calendar{padding:16px}.overview-context{grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:16px}.overview-context .card{padding:24px 16px;min-height:128px}.overview-editor{padding:16px}.widget-number{font-size:36px}}
.overview-title:empty{display:none}#hd [data-overview-customize]{display:inline-flex;align-items:center;gap:8px;border:0;box-shadow:none;background:transparent;padding:8px;font-size:12px;margin-left:auto}#hd [data-overview-customize] svg{width:16px;height:16px}html[data-widget-layout=blocks] .overview-layout .overview-metrics{margin:0!important}html[data-widget-layout=blocks] .overview-layout .card.tl{margin:0;box-shadow:none;min-height:120px;padding:24px 16px}.overview-layout .goal-summary{margin:0}.overview-context .card{box-shadow:none}
.library-title{display:none}#hd .reading-share-menu{margin-left:auto}#hd .reading-share-menu button{font-size:14px}#hd .reading-share-menu summary svg{width:20px;height:20px}
.time-widget .widget-number{font-size:clamp(22px,3vw,36px);white-space:nowrap;letter-spacing:-.04em}@media(max-width:480px){.overview-context .time-widget{grid-column:1/-1;min-height:104px}}
#hd .library-share{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-left:auto;background:transparent;box-shadow:none;border:0;padding:8px;font-size:14px}#hd .library-share svg{width:18px;height:18px}@media(max-width:480px){#hd .library-share{font-size:12px;max-width:200px}}

.overview-main>[data-overview-block=week] .wk{margin:0}
html[data-show-week=off][data-show-goals=off] .overview-calendar{width:100%;max-width:448px;justify-self:center}
.manual-reading-entry{display:flex;justify-content:center;margin-block:16px}.manual-reading-entry button{display:inline-flex;align-items:center;gap:8px;font-size:14px}.manual-reading-entry svg{width:16px;height:16px}.manual-reading-dialog{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:24px;border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink)}.manual-reading-dialog::backdrop{background:#0008;backdrop-filter:blur(4px)}.manual-reading-dialog [hidden]{display:none!important}.manual-reading-dialog form{margin:0}.manual-reading-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;height:auto;min-height:0;padding:0;margin:0 0 24px;border:0;background:transparent}.manual-reading-heading h2{font-size:20px;margin:0}.manual-reading-book{font-size:12px;color:var(--secondary);margin:8px 0 0;overflow-wrap:anywhere}.manual-reading-heading>button{border:0;box-shadow:none;background:transparent;padding:8px;display:grid;place-items:center}.manual-reading-heading svg{width:18px;height:18px}.manual-reading-fields{display:grid;gap:16px}.manual-reading-dialog label{display:grid;gap:8px;font-size:14px;min-width:0}.manual-reading-dialog input{box-sizing:border-box;width:100%;min-width:0;background:var(--ground);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:12px;font:inherit}.manual-reading-quantities{display:grid;grid-template-columns:1fr 1fr;gap:16px}.manual-reading-hint{font-size:12px;line-height:1.6;color:var(--secondary);margin:0}.manual-reading-position summary{font-size:12px;cursor:pointer;padding:8px 0}.manual-reading-position label{margin:8px 0 16px}.manual-reading-actions{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0;margin:24px 0 0;border:0;background:transparent;height:auto}.manual-reading-actions>div,.manual-reading-delete>div{display:flex;gap:12px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto}.manual-reading-dialog button{font-size:14px}.manual-reading-error{font-size:12px;line-height:1.6;margin:16px 0 0}.manual-reading-delete{display:grid;gap:16px}.manual-reading-delete>p{margin:0}@media(max-width:420px){.manual-reading-dialog{padding:16px;border-radius:20px}.manual-reading-quantities{gap:12px}.manual-reading-actions{gap:8px}.manual-reading-dialog button{font-size:12px}}
`;var St=`/* Palette values are shared by the landing page, reader and dashboard. */
:root,html[data-theme="all-black"] {color-scheme:dark;--ground:#000000;--surface:#121212;--ink:#E4E4E7;--highlight:#3B82F6;--on-action:#101114}
html[data-theme="midnight-slate"]{color-scheme:dark;--ground:#0F172A;--surface:#1E293B;--ink:#F8FAFC;--highlight:#38BDF8;--on-action:#101114}
html[data-theme="deep-forest"]{color-scheme:dark;--ground:#141E1B;--surface:#1F2E29;--ink:#E2E8F0;--highlight:#34D399;--on-action:#101114}
html[data-theme="warm-sepia"]{color-scheme:light;--ground:#F5EFE6;--surface:#EAE0D5;--ink:#2C2621;--highlight:#D97706;--on-action:#19120a}
html[data-theme="soft-mist"]{color-scheme:light;--ground:#F8FAFC;--surface:#FFFFFF;--ink:#1E293B;--highlight:#2563EB;--on-action:#fff}
html[data-theme="all-white"]{color-scheme:light;--ground:#FFFFFF;--surface:#F4F4F5;--ink:#09090B;--highlight:#18181B;--on-action:#fff}
:root[data-theme]{
 --success:light-dark(#17623a,#4ade80);--danger:light-dark(#982e36,#f87171);--warning:light-dark(#795000,#e8bc75);
 --raised:color-mix(in srgb,var(--surface) 92%,var(--ink));--secondary:color-mix(in srgb,var(--ink) 76%,var(--surface));
 --rule:color-mix(in srgb,var(--ink) 25%,var(--surface));--brand:color-mix(in srgb,var(--highlight) 65%,var(--ink));--neutral:var(--on-action);
 --bg:var(--ground);--card:var(--surface);--card2:var(--raised);--tx:var(--ink);--mu:var(--secondary);--bd:var(--rule);--ac:var(--highlight);
 --rt-bg:var(--bg);--rt-card:var(--card);--rt-card2:var(--card2);--rt-tx:var(--tx);--rt-mu:var(--mu);--rt-bd:var(--bd);--rt-ac:var(--ac);
 --space-1:.25rem;--unit:.5rem;--space-3:.75rem;--space-4:1rem;--space-6:1.5rem;--space-8:2rem;
 --radius:.375rem;--radius-card:.625rem;--shadow:0 .5rem 2rem #0002;--fast:160ms;
 --z-base:0;--z-bar:5;--z-menu:16;--z-modal:24;--z-toast:32;
 --sans:Inter,"Segoe UI",system-ui,sans-serif;--mono:ui-monospace,monospace;--xs:.75rem;--sm:.875rem;--base:1rem;--lg:1.25rem;--xl:clamp(1.25rem,2vw,1.75rem);
 accent-color:var(--highlight);background:var(--ground);color:var(--ink)
}
*,*::before,*::after{box-sizing:border-box}
:where(main,section,article,aside,header,nav,.row,.grid,.bgrid,.bi)>*{min-width:0}
:focus-visible{outline:3px solid var(--brand);outline-offset:2px}
.skip-link,.sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
.skip-link:focus{position:fixed;inset:.5rem auto auto .5rem;width:auto;height:auto;clip-path:none;padding:.75rem;background:var(--surface);color:var(--ink);z-index:var(--z-toast)}
.theme-select{min-height:2.25rem;max-width:11rem;padding:.25rem .5rem;border:1px solid var(--rule);border-radius:var(--radius);background:var(--surface);color:var(--ink)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

:root{--ease:cubic-bezier(.22,1,.36,1);--reading-font:var(--sans);--reading-size:18px;--reading-line:1.75;--radius-control:10px;--radius-panel:18px;--duration-fast:160ms}
html[data-motion=off] *,html[data-motion=off] *::before,html[data-motion=off] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}

html[data-theme="paper-light"]{color-scheme:light;--ground:#f7f4ed;--surface:#efebe3;--ink:#30332f;--highlight:#426d62;--on-action:#f3f5f1}
html[data-theme="editorial-sepia"]{color-scheme:light;--ground:#eee3cf;--surface:#e5d8bd;--ink:#3d3429;--highlight:#795734;--on-action:#f7f0e4}
html[data-theme="soft-night"]{color-scheme:dark;--ground:#1b1e20;--surface:#24282b;--ink:#e4e5df;--highlight:#93bfb0;--on-action:#19221e}

:root[data-theme]{--soft-shadow:5px 5px 12px light-dark(#00000018,#00000048),-4px -4px 10px light-dark(#ffffffb0,#ffffff08);--soft-inset:inset 3px 3px 7px light-dark(#00000018,#00000040),inset -3px -3px 7px light-dark(#ffffffa0,#ffffff08)}
`;var Ct=`<!doctype html>
<html lang="pt-BR" data-readtrack>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>ReadTrack</title>
    <link
      rel="icon"
      type="image/svg+xml"
      href="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2032%2032%27%3E%3Crect%20width=%2732%27%20height=%2732%27%20rx=%277%27%20fill=%27%23000%27/%3E%3Cpath%20d=%27M16%209.5c-2-1.6-5-2.2-8-2v14.5c3-.2%206%20.4%208%202%202-1.6%205-2.2%208-2V7.5c-3-.2-6%20.4-8%202z%27%20fill=%27none%27%20stroke=%27%23fff%27%20stroke-width=%271.8%27%20stroke-linejoin=%27round%27/%3E%3Cpath%20d=%27M16%209.5V24%27%20stroke=%27%23fff%27%20stroke-width=%271.8%27/%3E%3C/svg%3E"
    />
    <link
      rel="icon"
      type="image/png"
      sizes="64x64"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAEVklEQVR4nOyb3UtUWxjGH+eoh+NR/IBzlIPgEel4rNRUMCUVo7uCLgpM0gzEiK4FPyChQhHRC/8A0QsvnIsuSqjbRFEUTEfJ1LALwY8M/Bg0DS3tfdc0shu3zp41k+le+wePsz/Wnj3r2e9a273evYJhjCukq6Rs0j+kWNKfOFl8Ii2RFkhDpBekV94OCjpiXzCpglQHV6VPI2zGY1I76YteAT0DbKQi0hPSGZiDd6SHpKekPe0OPQNukTpIf8BcbJJuk55rN/7mUegmyU4KhfkIgSuyp0kT7o3aCEgjDcJ8V96TLdIl0iivuA3gSBgnnYUavCFdIH21fd9wD+pUnjkPV51FBESQ3pP+glp8JJ3hez13fKpVnvmbdIMNKIS65LAB/0Jd/lfdgDjuBD+TfoePJCYmora2FtnZ2YiLi0NsbCzW19fhdDqFlpeXMTMzA4fDgeHhYfG5tbVl6LvDwsKQkZGBrKws8ZmUlISYmBhERkYKRUREYGlpCYuLixgaGkJjYyNmZ2chgZMN2IMEnZ2dKC0tNVx+e3sbdrsdra2tGB0d1S2TmpqK6upqFBUVISQkBEbp6OhAeXk5ZLBBkpSUFJ/Kh4aGoqysDCMjI+jt7UVeXt7+voKCAvT392N8fBwlJSU+VZ5JS0uDLMEIABsbG+KqRkVFITo6WoQrh/Fh5Ofno6+vD21tbWK9oqLC6zk2NzexsrKC1dVVrK2tiaYRHh4OfwmIAdPT0+IqamET+Crn5uaisLAQOTk5B447quIDAwPo6enB4OCgiA6uvBbuV7iP8JeAGKAH/+Du7m4hJj4+HsXFxaLSycnJusdMTk6ivb0dXV1dmJ+fx3Eg3QcEBQX5VH5ubg4tLS2ivTY3Nx/Y39TUhPT0dFHGSOV9Pf9hSBuwtyd18xB3g6qqKkxNTe1v4+Wamhrs7OwY/h7Z83si3QT8vQLcceotH9f53UhHgFmwDIDiWAZAcSwDoDiWAVAcywAojmUAFMcyAIpjGQDFsQyA4ihvgPSgqHZUlhMUvK6XHOWMEafD+NPX5GhmZqaQXnI0UAR0VJh/GIuTIIw2W/Qzk6P+IN0ExsbGfCrvmRzV5vV42Z/kKKfJZJFOjyckJKCysnI/M2uz2QwnR2XwTI7u7u6K7RMTE2hoaMDCwgJkkDbAG0aSo0fhLTkaKH6aAZ6c1OTosRnghvuC+vp60Xy42TAczpwwraur8yk/GAiO3QA3fIfghCjDbZjD/Fcg/ZKUSXByDH6AunywDKA/DqiLgw14BnWxcyfIek3KgFrw//IXOAL4NvgE6vGI/7gf6VSLAnH1ecH9NMhRwC/bGntgP91wHcvcK9rHYb4b3IW54UfIO3BNEBN4zht8C5cR1+GaZ2cm+Mrz9KAfJk4e9rId9wU8gfI/mAOeOsuTJg+M4hw2IsRjVudI9+GagHxa4d/+AK666A5hGX3d8jLpGukiTv70eR5IGCC9JPV6O+gbAAAA//+1qKcwAAAABklEQVQDAM79hW8GFQIfAAAAAElFTkSuQmCC"
    />
    
  <script src="src/theme.js"><\/script><meta name="robots" content="noindex,follow"></head>
  <body><a class="skip-link" href="#principal">Pular para o conte\xFAdo principal</a>
    <div class="app">
      <button type="button" id="drawer-toggle" aria-expanded="false" aria-controls="nv">Menu</button><nav aria-label="Se\xE7\xF5es do ReadTrack" id="nv"></nav>
      <main id="principal" tabindex="-1">
        <header id="hd"></header>
        <section id="pg"></section>
      </main>
    </div>
    <dialog id="mdl" aria-labelledby="form-title"></dialog>

  </body>
</html>
`;var Mt=`"use strict";(()=>{var Se=(e,t,a)=>()=>{if(a)throw a[0];try{return e&&(t=e(e=0)),t}catch(n){throw a=[n],n}};var St=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(a){throw t=0,a}};var we,W=Se(()=>{we={share:\`<svg aria-hidden="true"
  class="lucide lucide-share-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="18" cy="5" r="3" />
  <circle cx="6" cy="12" r="3" />
  <circle cx="18" cy="19" r="3" />
  <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
  <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
</svg>
\`,copy:\`<svg aria-hidden="true"
  class="lucide lucide-copy"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
</svg>
\`,download:\`<svg aria-hidden="true"
  class="lucide lucide-download"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 15V3" />
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <path d="m7 10 5 5 5-5" />
</svg>
\`,scale:\`<svg aria-hidden="true"
  class="lucide lucide-scale"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 3v18" />
  <path d="m19 8 3 8a5 5 0 0 1-6 0zV7" />
  <path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" />
  <path d="m5 8 3 8a5 5 0 0 1-6 0zV7" />
  <path d="M7 21h10" />
</svg>
\`,brain:\`<svg aria-hidden="true"
  class="lucide lucide-brain"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 18V5" />
  <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" />
  <path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294" />
  <path d="M17.996 5.125a4 4 0 0 1 2.526 5.77" />
  <path d="M18 18a4 4 0 0 0 2-7.465" />
  <path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517" />
  <path d="M6 18a4 4 0 0 1-2-7.465" />
  <path d="M6.004 5.125a4 4 0 0 0-2.526 5.77" />
</svg>
\`,compass:\`<svg aria-hidden="true"
  class="lucide lucide-compass"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
</svg>
\`,landmark:\`<svg aria-hidden="true"
  class="lucide lucide-landmark"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 18v-7" />
  <path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z" />
  <path d="M14 18v-7" />
  <path d="M18 18v-7" />
  <path d="M3 22h18" />
  <path d="M6 18v-7" />
</svg>
\`,flask:\`<svg aria-hidden="true"
  class="lucide lucide-flask-conical"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
  <path d="M6.453 15h11.094" />
  <path d="M8.5 2h7" />
</svg>
\`,heart:\`<svg aria-hidden="true"
  class="lucide lucide-heart-pulse"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
  <path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
</svg>
\`,leaf:\`<svg aria-hidden="true"
  class="lucide lucide-leaf"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20" />
  <path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13" />
</svg>
\`,code:\`<svg aria-hidden="true"
  class="lucide lucide-code-xml"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 16 4-4-4-4" />
  <path d="m6 8-4 4 4 4" />
  <path d="m14.5 4-5 16" />
</svg>
\`,sigma:\`<svg aria-hidden="true"
  class="lucide lucide-sigma"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2" />
</svg>
\`,briefcase:\`<svg aria-hidden="true"
  class="lucide lucide-briefcase-business"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 12h.01" />
  <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
  <path d="M22 13a18.15 18.15 0 0 1-20 0" />
  <rect width="20" height="14" x="2" y="6" rx="2" />
</svg>
\`,coins:\`<svg aria-hidden="true"
  class="lucide lucide-coins"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" />
  <path d="M15 6h1v4" />
  <path d="m6.134 14.768.866-.5 2 3.464" />
  <circle cx="16" cy="8" r="6" />
</svg>
\`,megaphone:\`<svg aria-hidden="true"
  class="lucide lucide-megaphone"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
  <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />
  <path d="M8 6v8" />
</svg>
\`,graduation:\`<svg aria-hidden="true"
  class="lucide lucide-graduation-cap"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
  <path d="M22 10v6" />
  <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
</svg>
\`,feather:\`<svg aria-hidden="true"
  class="lucide lucide-feather"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14.086 18.412A2 2 0 0 1 12.67 19H5v-7.672a2 2 0 0 1 .586-1.414L11.75 3.75a6 6 0 1 1 8.49 8.49z" />
  <path d="M16 8 2 22" />
  <path d="M17.488 15H9" />
</svg>
\`,palette:\`<svg aria-hidden="true"
  class="lucide lucide-palette"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
  <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
  <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
  <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
  <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
</svg>
\`,flower:\`<svg aria-hidden="true"
  class="lucide lucide-flower-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1" />
  <circle cx="12" cy="8" r="2" />
  <path d="M12 10v12" />
  <path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5" />
  <path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5" />
</svg>
\`,sparkles:\`<svg aria-hidden="true"
  class="lucide lucide-sparkles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
  <path d="M20 2v4" />
  <path d="M22 4h-4" />
  <circle cx="4" cy="20" r="2" />
</svg>
\`,person:\`<svg aria-hidden="true"
  class="lucide lucide-contact-round"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M16 2v2" />
  <path d="M17.915 21a6 6 0 1 0-12 0" />
  <path d="M8 2v2" />
  <circle cx="12" cy="11" r="4" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
</svg>
\`,globe:\`<svg aria-hidden="true"
  class="lucide lucide-globe"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
  <path d="M2 12h20" />
</svg>
\`,languages:\`<svg aria-hidden="true"
  class="lucide lucide-languages"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m5 8 6 6" />
  <path d="m4 14 6-6 2-3" />
  <path d="M2 5h12" />
  <path d="M7 2h1" />
  <path d="m22 22-5-10-5 10" />
  <path d="M14 18h6" />
</svg>
\`,ruler:\`<svg aria-hidden="true"
  class="lucide lucide-ruler"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
  <path d="m14.5 12.5 2-2" />
  <path d="m11.5 9.5 2-2" />
  <path d="m8.5 6.5 2-2" />
  <path d="m17.5 15.5 2-2" />
</svg>
\`,music:\`<svg aria-hidden="true"
  class="lucide lucide-music-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18" />
  <circle cx="9" cy="18" r="4" />
</svg>
\`,activity:\`<svg aria-hidden="true"
  class="lucide lucide-activity"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
</svg>
\`,chef:\`<svg aria-hidden="true"
  class="lucide lucide-chef-hat"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 11v5" />
  <path d="M14 11v5" />
  <path d="M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" />
  <path d="M6 16h12" />
</svg>
\`,sprout:\`<svg aria-hidden="true"
  class="lucide lucide-sprout"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3" />
  <path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4" />
  <path d="M5 21h14" />
</svg>
\`,"bookmark-cover":\`<svg aria-hidden="true"
  class="lucide lucide-bookmark"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />
</svg>
\`,layers:\`<svg aria-hidden="true"
  class="lucide lucide-layers"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
</svg>
\`,"library-cover":\`<svg aria-hidden="true"
  class="lucide lucide-library-big"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="8" height="18" x="3" y="3" rx="1" />
  <path d="M7 3v18" />
  <path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z" />
</svg>
\`,notebook:\`<svg aria-hidden="true"
  class="lucide lucide-notebook-pen"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
  <path d="M2 6h4" />
  <path d="M2 10h4" />
  <path d="M2 14h4" />
  <path d="M2 18h4" />
  <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
</svg>
\`,up:\`<svg aria-hidden="true"
  class="lucide lucide-chevron-up"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 15-6-6-6 6" />
</svg>
\`,down:\`<svg aria-hidden="true"
  class="lucide lucide-chevron-down"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m6 9 6 6 6-6" />
</svg>
\`,write:\`<svg aria-hidden="true"
  class="lucide lucide-type"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 4v16" />
  <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" />
  <path d="M9 20h6" />
</svg>
\`,outline:\`<svg aria-hidden="true"
  class="lucide lucide-list-tree"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 5h13" />
  <path d="M13 12h8" />
  <path d="M13 19h8" />
  <path d="M3 10a2 2 0 0 0 2 2h3" />
  <path d="M3 5v12a2 2 0 0 0 2 2h3" />
</svg>
\`,savePdf:\`<svg aria-hidden="true"
  class="lucide lucide-save"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
  <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
  <path d="M7 3v4a1 1 0 0 0 1 1h7" />
</svg>
\`,exit:\`<svg aria-hidden="true"
  class="lucide lucide-minimize-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m14 10 7-7" />
  <path d="M20 10h-6V4" />
  <path d="m3 21 7-7" />
  <path d="M4 14h6v6" />
</svg>
\`,sun:\`<svg aria-hidden="true"
  class="lucide lucide-sun"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 2v2" />
  <path d="M12 20v2" />
  <path d="m4.93 4.93 1.41 1.41" />
  <path d="m17.66 17.66 1.41 1.41" />
  <path d="M2 12h2" />
  <path d="M20 12h2" />
  <path d="m6.34 17.66-1.41 1.41" />
  <path d="m19.07 4.93-1.41 1.41" />
</svg>
\`,moon:\`<svg aria-hidden="true"
  class="lucide lucide-moon"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
</svg>
\`,search:\`<svg aria-hidden="true"
  class="lucide lucide-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21 21-4.34-4.34" />
  <circle cx="11" cy="11" r="8" />
</svg>
\`,bubble:\`<svg aria-hidden="true"
  class="lucide lucide-message-square-text"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
  <path d="M7 11h10" />
  <path d="M7 15h6" />
  <path d="M7 7h8" />
</svg>
\`,trash:\`<svg aria-hidden="true"
  class="lucide lucide-trash-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 11v6" />
  <path d="M14 11v6" />
  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  <path d="M3 6h18" />
  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
</svg>
\`,eye:\`<svg aria-hidden="true"
  class="lucide lucide-eye"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
  <circle cx="12" cy="12" r="3" />
</svg>
\`,book:\`<svg aria-hidden="true"
  class="lucide lucide-book-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
</svg>
\`,folder:\`<svg aria-hidden="true"
  class="lucide lucide-folder-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
</svg>
\`,file:\`<svg aria-hidden="true"
  class="lucide lucide-file-text"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M10 9H8" />
  <path d="M16 13H8" />
  <path d="M16 17H8" />
</svg>
\`,left:\`<svg aria-hidden="true"
  class="lucide lucide-chevron-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 18-6-6 6-6" />
</svg>
\`,right:\`<svg aria-hidden="true"
  class="lucide lucide-chevron-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 18 6-6-6-6" />
</svg>
\`,minus:\`<svg aria-hidden="true"
  class="lucide lucide-minus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
</svg>
\`,plus:\`<svg aria-hidden="true"
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
\`,panel:\`<svg aria-hidden="true"
  class="lucide lucide-panel-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M15 3v18" />
</svg>
\`,marker:\`<svg aria-hidden="true"
  class="lucide lucide-highlighter"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 11-6 6v3h9l3-3" />
  <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
</svg>
\`,close:\`<svg aria-hidden="true"
  class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg>
\`,disk:\`<svg aria-hidden="true"
  class="lucide lucide-hard-drive"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 16h.01" />
  <path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  <path d="M21.946 12.013H2.054" />
  <path d="M6 16h.01" />
</svg>
\`,check:\`<svg aria-hidden="true"
  class="lucide lucide-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 6 9 17l-5-5" />
</svg>
\`,note:\`<svg aria-hidden="true"
  class="lucide lucide-bookmark"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />
</svg>
\`,reader:\`<svg aria-hidden="true"
  class="lucide lucide-book-open"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
</svg>
\`,dash:\`<svg aria-hidden="true"
  class="lucide lucide-layout-dashboard"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="7" height="9" x="3" y="3" rx="1" />
  <rect width="7" height="5" x="14" y="3" rx="1" />
  <rect width="7" height="9" x="14" y="12" rx="1" />
  <rect width="7" height="5" x="3" y="16" rx="1" />
</svg>
\`,lib:\`<svg aria-hidden="true"
  class="lucide lucide-library"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 6 4 14" />
  <path d="M12 6v14" />
  <path d="M8 8v12" />
  <path d="M4 4v16" />
</svg>
\`,read:\`<svg aria-hidden="true"
  class="lucide lucide-timer"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <line x1="10" x2="14" y1="2" y2="2" />
  <line x1="12" x2="15" y1="14" y2="11" />
  <circle cx="12" cy="14" r="8" />
</svg>
\`,goals:\`<svg aria-hidden="true"
  class="lucide lucide-flag"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
</svg>
\`,stats:\`<svg aria-hidden="true"
  class="lucide lucide-chart-column"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 3v16a2 2 0 0 0 2 2h16" />
  <path d="M18 17V9" />
  <path d="M13 17V5" />
  <path d="M8 17v-3" />
</svg>
\`,hist:\`<svg aria-hidden="true"
  class="lucide lucide-calendar-days"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
  <path d="M8 13h.01" />
  <path d="M12 13h.01" />
  <path d="M16 13h.01" />
  <path d="M8 17h.01" />
  <path d="M12 17h.01" />
  <path d="M16 17h.01" />
</svg>
\`,set:\`<svg aria-hidden="true"
  class="lucide lucide-settings"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
  <circle cx="12" cy="12" r="3" />
</svg>
\`,more:\`<svg aria-hidden="true"
  class="lucide lucide-ellipsis"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="1" />
  <circle cx="19" cy="12" r="1" />
  <circle cx="5" cy="12" r="1" />
</svg>
\`}});function Ue(e){let{KEY:t,GT:a,PER:n,uid:r,dk:l,nonnegative:u,activityLevel:h,dailyCalendarGoal:b,clock:v,rdMs:M,tNew:G,tStart:m,tPause:y,tSave:C,render:$,go:L,save:O,findItem:w,V:A,bcard:U}=e,D=c=>[...e.S.books,...e.S.articles].find(o=>o.pdfKey===c),ce=!1;async function Ce(c){if(ce)throw Error("Aguarde a grava\\xE7\\xE3o do registro.");ce=!0;try{let o=parent.readTrackManualTransition(e.S,c,new Date,e.T?.bookId);try{await parent.records.setItemAsync(t,JSON.stringify(o))}catch{throw Error("N\\xE3o foi poss\\xEDvel salvar. Verifique o espa\\xE7o dispon\\xEDvel e tente novamente.")}e.S=o,$()}finally{ce=!1}}window.pdfReader={findPdf:D,readingActions:fe,refreshFromRecords(){let c=parent.records.getItem(t);if(c){let d=parent.validateReadTrack(JSON.parse(c),!1);e.S={...d,set:{...e.S.set,...d.set}}}document.querySelector("dialog[open]")||document.activeElement?.matches("input,textarea,select")||$()},manualReadingSnapshot(c,o){let d=o?e.S.sessions.find(f=>f.id===o&&f.source==="manual"):null;if(o&&!d)throw Error("Registro manual n\\xE3o encontrado.");let g=w(d?.bookId||c);if(!g&&!d)throw Error("Livro n\\xE3o encontrado.");return{book:{id:g?.id||d.bookId,title:g?.title||"Livro removido",totalPages:g?.totalPages||0,currentPage:g?.currentPage||0,exists:!!g},session:d?{id:d.id,manualDate:d.manualDate,startTime:d.startTime,pagesRead:d.pagesRead,duration:d.duration}:null}},saveManualReading(c,o,d){return Ce({type:d?"edit":"create",id:d||r(),bookId:c,input:o})},removeManualReading(c){return Ce({type:"remove",id:c})},monthlyShareSnapshot(){let c=d=>({id:d.id,title:d.title,author:d.author,category:d.category,status:d.status,finishDate:d.finishDate,cover:d.cover}),o=d=>({id:d.id,bookId:d.bookId,startTime:d.startTime,pagesRead:d.pagesRead,duration:d.duration,source:d.source,pomodoroCycles:d.pomodoroCycles});return{books:e.S.books.map(c),articles:e.S.articles.map(c),sessions:e.S.sessions.map(o)}},goalCalendarSnapshot(){let c={};for(let d of e.S.sessions){let g=l(d.startTime),f=c[g]||(c[g]={p:0,ms:0,n:0,pomodoroSessions:0});f.p+=u(d.pagesRead),f.ms+=u(d.duration),f.n++,d.source!=="manual"&&f.pomodoroSessions++}for(let d of Object.values(c))d.level=h(d.ms,d.p);let o=b();return{today:l(Date.now()),days:c,goal:o?{type:o.type,target:o.target}:null}},goalTypes:()=>Object.entries(a),async createQuickGoal(c,o){if(!Object.hasOwn(a,c)||!Number.isFinite(o)||o<=0||o>1e6||(c==="hoursWeek"?o%.5!==0:!Number.isInteger(o)))throw Error("Meta inv\\xE1lida.");let d={id:r(),type:c,target:o,name:"",deadline:"",manual:!1,period:n[c]},g={...e.S,goals:[d,...e.S.goals],set:{...e.S.set,...["pagesDay","minDay"].includes(c)?{calendarGoal:d.id}:{}}};await parent.records.setItemAsync(t,JSON.stringify(g)),e.S=g,$()},refreshLibrary(){e.cur==="lib"&&$()},currentView:()=>e.cur,navigate(c){["dash","lib","read","stats","hist","set"].includes(c)&&L(c)},focusActive:()=>e.focus,startDate(c){return D(c)?.startDate||""},position(c){return D(c)?.pdfPage||1},visit(c,o,d,g){let f=D(c);f||(f={id:r(),pdfKey:c,title:o.replace(/\\.pdf$/i,""),author:"",category:"",totalPages:d,currentPage:0,status:"doing",startDate:l(Date.now()),finishDate:"",createdAt:Date.now(),cover:"",notes:""},e.S.books.push(f)),(!f.startDate||e.S.lastPdf!==f.id||!f.lastReadAt||f.pdfPage!==g||f.currentPage!==g||f.totalPages!==d)&&(f.startDate||=l(Date.now()),e.S.lastPdf=f.id,f.lastReadAt=Date.now(),f.pdfPage=g,f.totalPages=d,f.currentPage=g,O())},status(c){let o=!!e.T&&!!D(c)&&e.T.bookId===D(c).id;return{same:o,busy:!!e.T,running:o&&e.T.running,done:o&&e.T.done,elapsed:o?v(M()):"",remaining:o?v(e.T.running?e.T.end-Date.now():e.T.rem,!0):"",phase:o?e.T.done?"Conclu\\xEDdo":e.T.mode==="work"?"Leitura":"Descanso":""}},start(c){let o=D(c);!o||e.T&&e.T.bookId!==o.id||(e.T||G(o.id),m(),$())},pause(){y(),$()},finish(c){C(c),$()},dashboard(){$()}};let R=window.pdfReader,ae=new Map;R.persistBook=async c=>{let o=e.S.books.slice(),d=o.findIndex(f=>f.id===c.id);d<0?o.push(c):o[d]=c;let g={...e.S,books:o};try{await parent.records.setItemAsync(t,JSON.stringify(g))}catch{delete c.pdfData;try{await parent.records.setItemAsync(t,JSON.stringify(g))}catch{throw Error("Armazenamento local cheio. N\\xE3o foi poss\\xEDvel salvar o cadastro.")}}e.S=g,c.pdfData&&ae.delete(c.pdfKey)},R.cacheOpenFile=async(c,o,d)=>{let g=D(c);if(!g)return!1;if(g.pdfData)return!g.cover&&g.coverMode!=="generated"&&(g.cover=d,O()),!0;ae.set(c,o);let f=await R.encode(o),E=D(c);if(!E)return!1;let pe={...E,cover:E.coverMode==="generated"?"":E.cover||d,pdfName:o.name,pdfData:f};return await R.persistBook(pe),!!pe.pdfData},R.prepare=async(c,o)=>{let d;try{d=await R.inspect(c)}catch{throw Error("PDF inv\\xE1lido ou protegido. Escolha outro arquivo.")}let g=D(d.pdfKey);if(g&&g.id!==o)throw Error("Este PDF j\\xE1 est\\xE1 vinculado a "+g.title+". Edite a ficha desse livro.");let f=await R.encode(c);return ae.set(d.pdfKey,c),{...d,pdfData:f}};function fe(c,o=!1){return o?c?.pdfKey?'<div class="row" style="justify-content:center"><button id="resume-pdf">Abrir leitor de PDF</button></div>':"":c?.pdfKey?'<section class="card"><div class="row"><button class="pri" id="resume-pdf">Abrir leitor de PDF</button></div><p class="mu" role="status" id="pdf-status">'+(c.pdfData?"":"PDF vinculado por refer\\xEAncia. Pode ser necess\\xE1rio localiz\\xE1-lo novamente.")+'</p><label id="locate-pdf" hidden>Vincular ou localizar PDF<input id="locate-file" type="file" accept=".pdf,application/pdf"></label></section>':""}let Re=A.book,Q=A.dash;A.book=()=>fe(w(e.ob))+Re(),A.dash=()=>{let c=[...e.S.books,...e.S.articles].filter(o=>o.lastReadAt).sort((o,d)=>d.lastReadAt-o.lastReadAt)[0];return Q(c?'<section class="last"><h2>\\xDAltima leitura</h2>'+U(c,!1)+"</section>":"")};let Z=!1;function De(){return w(!e.focus&&e.cur==="book"?e.ob:e.T?.bookId)}function ue(c){let o=ae.get(c.pdfKey);R.onRead?.(c,o,Z)||(document.querySelector("#pdf-status")||(e.ob=c.id,e.focus=!1,L("book")),document.querySelector("#pdf-status").textContent="PDF n\\xE3o encontrado. Selecione o arquivo para continuar.",document.querySelector("#locate-pdf").hidden=!1)}document.addEventListener("click",c=>{let o=c.target.closest("#resume-pdf,#outside-pdf");if(!o)return;Z=o.id==="outside-pdf";let d=De();if(d){if(Z&&!d.pdfKey){e.sel=d.id,L("read");return}ue(d)}}),document.addEventListener("change",async c=>{if(c.target.id!=="locate-file")return;let o=c.target.files[0],d=De(),g=document.querySelector("#pdf-status");if(!(!o||!d))try{let f=await R.prepare(o,d.id);if(d.pdfKey&&d.pdfKey!==f.pdfKey)throw Error("Este PDF n\\xE3o corresponde ao livro. Use Editar para trocar o v\\xEDnculo.");let E={...d,...f,pdfPage:d.currentPage||1};if(await R.persistBook(E),Z){$(),document.querySelector("#pdf-status")||(e.ob=d.id,e.focus=!1,L("book")),document.querySelector("#pdf-status").textContent="Arquivo localizado. Clique em Ler fora.";return}ue(E)}catch(f){g.textContent=f.message,c.target.value=""}}),R.resumeReader=()=>{let c=[...e.S.books,...e.S.articles].filter(o=>o.pdfKey).sort((o,d)=>(d.lastReadAt||0)-(o.lastReadAt||0))[0];c&&ue(c)},R.readerOpened=()=>{parent.records.setItem("reader.seen","true")},R.readingPace=c=>{let o=D(c),d=o?e.S.sessions.filter(E=>E.bookId===o.id):[],g=d.reduce((E,pe)=>E+u(pe.duration),0)/6e4,f=d.reduce((E,pe)=>E+u(pe.pagesRead),0);return{rate:g>0?f/g:0}}}var Qe=Se(()=>{"use strict";W()});function Ie(e,t=0){let a=Math.max(0,Number(e)||0),n=Math.max(0,Number(t)||0);if(!a&&!n)return 0;let r=a/6e4;return r<15?1:r<30?2:r<60?3:r<120?4:5}var Ze,Xe=Se(()=>{"use strict";W();Ze=["Sem leitura","Menos de 15 min","15\\u201329 min","30\\u201359 min","60\\u2013119 min","120 min ou mais"]});function Pt(e,t,a){return new Promise(n=>{let r=t.activeElement,l=t.createElement("dialog");l.className="app-dialog",l.setAttribute("aria-label",a?"Confirmar a\\xE7\\xE3o":"Aviso");let u=t.createElement("p");u.textContent=e;let h=t.createElement("div");h.className="row";let b=!1;if(a){let M=t.createElement("button");M.type="button",M.textContent="Cancelar",M.onclick=()=>l.close(),h.append(M)}let v=t.createElement("button");v.type="button",v.textContent=a?"Confirmar":"Entendi",v.onclick=()=>{b=!0,l.close()},h.append(v),l.append(u,h),t.body.append(l),l.addEventListener("close",()=>{l.remove(),r?.isConnected&&r.focus({preventScroll:!0}),n(b)},{once:!0}),l.showModal(),(a?h.firstChild:v).focus()})}function et(e,t=document){return Pt(e,t,!0)}var tt=Se(()=>{"use strict";W()});var ca=St(()=>{W();Qe();Xe();tt();var k=e=>document.querySelector(e),le="readtrack_v1",Oe="readtrack_timer",i={books:[],articles:[],sessions:[],goals:[],set:{}},s=null;try{let e=parent.records.getItem(le);e&&(i=Object.assign(i,parent.validateReadTrack(JSON.parse(e),!1))),s=parent.validateReadTrackTimer(JSON.parse(parent.records.getItem(Oe)))}catch{}i.articles=i.articles.map(e=>({...e,kind:"article"}));var j=()=>{try{parent.records.setItem(le,JSON.stringify(i))}catch{}},q=()=>{try{s?parent.records.setItem(Oe,JSON.stringify(s)):parent.records.removeItem(Oe)}catch{}};i.set=Object.assign({bg:"preto",ac:"#efb28c",ct:70,work:25,short:5,long:15,cycles:4,shelf:"claro",nav:"lado"},i.set);var ge=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),x=e=>{let t=new Date(e);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")},p=e=>String(e??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),F=e=>{let t=parent.readTrackNumbers.minutes(e);return t>=60?Math.floor(t/60)+"h"+String(t%60).padStart(2,"0"):t+" min"},Fe=(e,t=!1)=>parent.readTrackNumbers.clock(e,t),ee=e=>parent.readTrackNumbers.percent(e.currentPage,e.totalPages),Ke={todo:"Quero ler",doing:"Lendo",paused:"Pausado",done:"Conclu\\xEDdo",dropped:"Abandonado"},st={c:"Personalizado",365:"\\xDAltimos 12 meses",7:"\\xDAltimos 7 dias",30:"\\xDAltimos 30 dias",90:"\\xDAltimos 90 dias",y:"Este ano",all:"Todo o per\\xEDodo"},oe={pagesDay:"P\\xE1ginas por dia",minDay:"Minutos por dia",hoursWeek:"Horas por semana",booksMonth:"Livros por m\\xEAs",booksYear:"Livros por ano"},jt=[["dash","","Vis\\xE3o geral"],["lib","","Biblioteca"],["read","","Pomodoro"],["reader","","Leitor de PDF"],["stats","","Estat\\xEDsticas"],["hist","","Hist\\xF3rico"],["set","","Configura\\xE7\\xF5es"]],At={dash:"Vis\\xE3o geral",lib:"Minha biblioteca",read:"Pomodoro e leitura",pomo:"Pomodoro e leitura",stats:"Estat\\xEDsticas",hist:"Hist\\xF3rico",goals:"Metas",set:"Configura\\xE7\\xF5es",book:"Livro",bookhist:"Hist\\xF3rico do livro",artd:"Artigo"},qe="book",re="all",T=0,I="dash",Y="30",Te="day",J="",ye=!1,X=!1,V=null,ie="",B=!1,je=!1,ve="",te="",Ae="rec",K="",$e="",de="",se="",H=e=>Number.isFinite(Number(e))?Math.max(0,Number(e)):0,me=e=>({p:e.reduce((t,a)=>t+H(a.pagesRead),0),ms:e.reduce((t,a)=>t+H(a.duration),0),n:e.length,c:e.reduce((t,a)=>t+H(a.pomodoroCycles),0)}),Ee=(e,t)=>{let a=new Date(e);return t==="month"?x(e).slice(0,7):t==="week"?(a.setDate(a.getDate()-(a.getDay()+6)%7),x(a)):x(e)},ot=()=>Y==="c"&&de?new Date(de+"T23:59:59").getTime():1/0,Je=e=>{if(e==="c"&&$e)return new Date($e+"T00:00").getTime();if(e==="c"&&(e="all"),e==="all")return i.sessions.length?Math.min(...i.sessions.map(a=>a.startTime)):Date.now();let t=new Date;return e==="y"?t.setMonth(0,1):t.setDate(t.getDate()-(e-1)),t.setHours(0,0,0,0),t.getTime()};function Et(){let e=new Set(i.sessions.map(n=>x(n.startTime))),t=new Date,a=0;for(e.has(x(t))||t.setDate(t.getDate()-1);e.has(x(t));)a++,t.setDate(t.getDate()-1);return a}function Bt(){try{let e=new(window.AudioContext||window.webkitAudioContext),t=e.createOscillator(),a=e.createGain();t.connect(a),a.connect(e.destination),t.frequency.value=880,a.gain.setValueAtTime(.25,e.currentTime),a.gain.exponentialRampToValueAtTime(.001,e.currentTime+1),t.start(),t.stop(e.currentTime+1)}catch{}}var z=e=>i.books.find(t=>t.id===e)||i.articles.find(t=>t.id===e),_=e=>Math.max(1,+i.set[e]||25)*6e4,Ye=()=>s.readMs+(s.running&&s.mode==="work"?Date.now()-s.wStart:0);function He(e){let t=z(e);s={bookId:t?t.id:null,startPage:t?t.currentPage:0,startedAt:Date.now(),mode:"work",running:!1,rem:_("work"),phaseDuration:_("work"),cycleTarget:Math.max(1,Math.round(+i.set.cycles||4)),readMs:0,cycles:0,wStart:null,end:null}}function rt(){s&&(!s.running&&s.mode==="work"&&s.wStart===null&&!s.readMs&&!s.cycles&&(s.rem=_("work"),s.phaseDuration=s.rem,s.cycleTarget=Math.max(1,Math.round(+i.set.cycles||4))),q())}function Pe(){if(s.running||s.done)return;s.mode==="work"&&s.wStart===null&&!s.readMs&&!s.cycles&&(s.rem=_("work"),s.phaseDuration=s.rem,s.cycleTarget=Math.max(1,Math.round(+i.set.cycles||4)));let e=Date.now();s.running=!0,s.end=e+s.rem,s.mode==="work"&&(s.wStart=e),q()}function ke(){if(!s||!s.running)return;let e=Date.now();s.rem=Math.max(0,s.end-e),s.mode==="work"&&(s.readMs+=e-s.wStart),s.running=!1,q()}function Be(){if(!s){document.title!=="ReadTrack"&&(document.title="ReadTrack");return}s.phaseDuration||=_(s.mode),s.cycleTarget||=Math.max(1,Math.round(+i.set.cycles||4));let e=s.running?Math.max(0,s.end-Date.now()):s.rem,t=Fe(e,!0),a=k("#tmr"),n=k("#rd"),r=k("#ring");a&&a.textContent!==t&&(a.textContent=t);let l=Fe(Ye());if(n&&n.textContent!==l&&(n.textContent=l),r){let h=parent.readTrackNumbers.ring(e,s.phaseDuration,s.done);parseFloat(r.style.strokeDashoffset)!==h&&(r.style.strokeDashoffset=String(h))}let u=s.running?t+" \\xB7 ReadTrack":"ReadTrack";document.title!==u&&(document.title=u)}function Lt(){if(!s||s.done)return;let e=Date.now();if(s.mode==="work"){if(Ye()<1e3)return;if(s.running&&(s.readMs+=e-s.wStart),s.cycles++,s.cycles>=(s.cycleTarget||+i.set.cycles||4)){s.done=!0,s.running=!1,s.rem=0,q();return}s.mode=s.cycles%4===0?"long":"short"}else s.mode="work";s.rem=_(s.mode),s.phaseDuration=s.rem,s.running&&(s.end=e+s.rem,s.wStart=s.mode==="work"?e:null),q()}function it(e){ke();let t=z(s.bookId);if(t){e=t.totalPages?Math.min(t.totalPages,Math.max(0,+e||0)):Math.max(0,+e||0);let a=Math.max(0,e-s.startPage),n=s.readMs;(n>0||a>0)&&i.sessions.push({id:ge(),bookId:t.id,startPage:s.startPage,endPage:e,pagesRead:a,startTime:s.startedAt,endTime:Date.now(),duration:n,pomodoroCycles:s.cycles,completed:s.cycles>=1}),t.currentPage=e,t.lastReadAt=Date.now(),t.pdfKey&&(t.pdfPage=Math.max(1,e)),t.totalPages>0&&e>=t.totalPages?(t.status="done",t.finishDate=t.finishDate||x(Date.now())):e>0&&(t.status="doing",t.startDate=t.startDate||x(Date.now())),j()}s=null,q(),ye=!1}function lt(){if(!s||!s.running)return;let e=!1;for(;Date.now()>=s.end;){if(s.mode==="work"){if(s.readMs+=s.end-s.wStart,s.cycles++,s.cycles>=(s.cycleTarget||+i.set.cycles||4)){s.done=!0,s.running=!1,s.rem=0,e=!0;break}s.mode=s.cycles%4===0?"long":"short"}else s.mode="work";let t=s.end;s.mode==="work"&&(s.wStart=t),s.phaseDuration=_(s.mode),s.end=t+s.phaseDuration,e=!0}e&&(Bt(),q(),(I==="read"||B)&&N()),Be(),xe()}setInterval(lt,500);var dt=matchMedia("(prefers-reduced-motion:reduce)"),ne=0;function ct(){let e=window.frameElement?.closest("dialog");return!!s?.running&&!s.done&&!!k("#tmr")&&!document.hidden&&(!e||e.open)&&!dt.matches&&document.documentElement.dataset.motion!=="off"}function ut(){ne=0,ct()&&(Be(),ne=requestAnimationFrame(ut))}function xe(){ct()?ne||(ne=requestAnimationFrame(ut)):ne&&(cancelAnimationFrame(ne),ne=0)}dt.addEventListener("change",xe);new MutationObserver(xe).observe(document.documentElement,{attributes:!0,attributeFilter:["data-motion"]});document.addEventListener("visibilitychange",()=>{lt(),Be(),xe()});var Me=(e,t)=>\`<div class="card book\${t?" full c":""}" data-kind="\${e.kind==="article"?"article":"book"}" data-status="\${p(e.status)}"><div class="cov\${e.cover?"":" generated-cover"}" style="--cover-hue:\${parent.readTrackCover(e).hue}">\${e.cover?\`<img src="\${p(parent.safeReadTrackCover(e.cover))}" alt="Capa de \${p(e.title)}" loading="lazy" decoding="async">\`:\`<span aria-hidden="true">\${parent.readTrackCover(e).symbol}</span>\`}</div><div class="bi"><small class="document-kind"><span class="document-type">\${e.kind==="article"?"Artigo":"Livro"}</span>\${e.category?" \\xB7 "+p(e.category):""}</small><b><button data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${p(e.id)}" style="cursor:pointer">\${p(e.title)}</button></b><div class="mu">\${p(e.author)}</div><div class="bar" role="progressbar" aria-label="Progresso de leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${ee(e)}"><i style="width:\${ee(e)}%"></i></div>
<div class="mu">\${ee(e)}% \\xB7 \${t?\`<input class="pg" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}" data-id="\${p(e.id)}">\`:e.currentPage} / \${e.totalPages||"\\u2014"} p\\xE1g.\${t?" \\xB7 "+Ke[e.status]:""}</div>
<div class="row"><button class="sm pri" data-act="go" data-id="\${p(e.id)}">\${t?"Ler":"Continuar leitura"}</button>\${t?\`<button class="sm" data-act="\${e.kind==="article"?"edita":"edit"}" data-id="\${p(e.id)}">Editar</button><button class="sm" data-act="hist" data-id="\${p(e.id)}">Hist\\xF3rico</button><button class="sm" data-act="del" data-id="\${p(e.id)}">Excluir</button>\`:""}</div></div></div>\`,P=(e,t,a="")=>\`<div class="card tl"><span class="kpi-symbol" aria-hidden="true">\${/Tempo|hora/i.test(t)?S.read:/P\xE1ginas/i.test(t)?S.file:/Dias|sequ\xEAncia/i.test(t)?S.hist:/Metas/i.test(t)?S.goals:S.book}</span><div class="mu">\${t}</div><div class="k">\${e}</div>\${a?\`<small>\${a}</small>\`:""}</div>\`;function Rt(e=""){let t=[...i.books,...i.articles].filter(a=>a.status==="doing");return\`<div class="overview-title"><button type="button" data-overview-customize aria-expanded="false" aria-controls="overview-editor">\${S.set}<span>Personalizar</span></button></div><section id="overview-editor" class="card overview-editor" hidden aria-label="Personalizar vis\\xE3o geral"></section>
<div class="overview-context"><section class="card date-widget" data-overview-block="date" aria-label="Data atual"></section><section class="card clock-widget" data-overview-block="clock" aria-label="Hor\\xE1rio local"></section><section class="card time-widget" data-overview-block="time" aria-label="Tempo de leitura acumulado"></section></div>
<div class="overview-layout"><div class="overview-main"><div class="study-planning" data-overview-block="goals">\${na()}</div><section data-overview-block="week">\${la()}</section></div><section class="card overview-calendar" data-overview-block="calendar" aria-label="Calend\\xE1rio de leitura"></section></div>
<section class="card activity-widget" data-activity-widget aria-label="Mapa anual de leitura"></section><section data-overview-block="last">\${e}</section><section data-overview-block="continue"><h2>Continuar lendo</h2>\${t.length?\`<div class="bgrid">\${t.map(a=>Me(a,!1)).join("")}</div>\`:'<div class="card mu">Nada em andamento. Cadastre um livro ou artigo na biblioteca.</div>'}</section>\`}var It=[["all","Tudo"],["book"," Livros"],["art"," Artigos"]],Nt=e=>Ae==="rec"?e.slice().reverse():Ae==="title"?e.slice().sort((t,a)=>t.title.localeCompare(a.title)):e.slice().sort((t,a)=>ee(a)-ee(t)),pt=(e="Outros")=>\`<label>Categoria<select name="cat" required><option value="" disabled\${e?"":" selected"}>Escolha uma categoria</option>\${e&&!parent.readTrackCategories.includes(e)?\`<option value="" selected disabled>\${p(e)} \\xB7 escolha uma categoria</option>\`:""}\${parent.readTrackCategories.map(t=>\`<option value="\${p(t)}"\${t===e?" selected":""}>\${p(t)}</option>\`).join("")}</select></label>\`,Vt=e=>\`<button type="button" class="shelf-book" data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${p(e.id)}" aria-label="Abrir \${p(e.title)}\${e.author?" \\xB7 "+p(e.author):""}" data-tip-heading="\${p(e.title)}" data-tip="\${p(e.author||"")}\${e.author?" \\xB7 ":""}\${ee(e)}% lido"><span class="cov\${e.cover?"":" generated-cover"}" style="--cover-hue:\${parent.readTrackCover(e).hue}">\${e.cover?\`<img src="\${p(parent.safeReadTrackCover(e.cover))}" alt="" loading="lazy" decoding="async">\`:\`<span aria-hidden="true">\${parent.readTrackCover(e).symbol}</span>\`}</span></button>\`,ht=()=>{let e=Nt([...re==="art"?[]:ra(),...re==="book"?[]:ea().map(a=>({...a,kind:"article"}))]);return e.length?document.documentElement.dataset.libraryView==="cards"?\`<div class="bgrid">\${e.map(a=>Me(a,!0)).join("")}</div>\`:\`<div class="shelf-room">\${[["doing","Lendo agora"],["todo","Pr\\xF3ximas leituras"],["done","Conclu\\xEDdos"],["paused","Em pausa"],["dropped","Interrompidos"]].map(([a,n])=>{let r=e.filter(l=>l.status===a);return r.length?\`<section class="book-shelf" aria-label="\${n}"><div class="shelf-heading"><h3>\${n}</h3>\${te?\`<span>\${r.length} leituras</span>\`:\`<button class="shelf-more" data-act="shelf-status" data-id="\${a}" aria-label="Ver estante \${n.toLowerCase()}">Ver estante \${S.right}</button>\`}</div><div class="shelf-track">\${r.map(Vt).join("")}</div></section>\`:""}).join("")}</div>\`:'<p class="card mu">Nenhuma leitura encontrada. Adicione um livro ou artigo ou ajuste os filtros.</p>'},Ot=()=>\`<details class="reading-share-menu"><summary aria-label="Op\\xE7\\xF5es de compartilhamento">\${S.more}</summary><div><button type="button" data-reading-recap>\${S.share} Compartilhar suas leituras</button></div></details>\`;function Le(){let e=(h,b)=>h.map(([v,M])=>\`<option value="\${v}"\${b===v?" selected":""}>\${M}</option>\`).join(""),t=i.books.length,a=i.articles.length,n={all:t+a,book:t,art:a},r=re!=="art",l=re!=="book",u=It.map(([h,b])=>\`<button class="tb\${re===h?" on":""}" data-act="lt" data-id="\${h}">\${b}<span>\${n[h]}</span></button>\`).join("");return\`<div class="section-title library-title"><h2>Biblioteca</h2><button type="button" class="library-share" data-reading-recap>\${S.share} Compartilhar suas leituras</button></div><div class="library-toolbar"><div class="library-view-switch" role="group" aria-label="Visual da biblioteca"><button type="button" data-library-view-choice="shelves" aria-pressed="\${document.documentElement.dataset.libraryView!=="cards"}">Estantes</button><button type="button" data-library-view-choice="cards" aria-pressed="\${document.documentElement.dataset.libraryView==="cards"}">Todos os livros</button></div><label class="library-search"><span class="sr-only">Buscar na biblioteca</span>\${S.search}<input id="q" placeholder="Buscar na biblioteca" value="\${p(ve)}"></label>\${r?'<button class="library-add" data-act="add">+ Livro</button>':""}\${l?'<button class="library-add" data-act="adda">+ Artigo</button>':""}</div><output class="library-persistence" data-library-persistence role="status"></output><div class="library-filters"><div class="tabs">\${u}</div><label class="sr-only" for="fs">Filtrar por status</label><select id="fs"><option value="">Todos os status</option>\${e(Object.entries(Ke),te)}</select><label class="sr-only" for="so">Ordenar biblioteca</label><select id="so">\${e([["rec","Mais recentes"],["title","T\\xEDtulo"],["prog","Progresso"]],Ae)}</select></div><div id="library-items">\${ht()}</div>\`}var mt=e=>\`<header class="registration-header"><h2 id="form-title">\${e}</h2><button type="button" data-act="close" aria-label="Fechar cadastro">\${S.close}</button></header>\`,gt=()=>'<footer class="registration-footer"><p id="registration-status" role="alert"></p><button type="button" data-act="close">Cancelar</button><button type="submit" class="pri">Salvar</button></footer>',vt=e=>\`<details class="registration-progress"><summary>Progresso e datas</summary><fieldset class="registration-section"><legend class="sr-only">Leitura</legend><div class="registration-grid"><label>Total de p\\xE1ginas (opcional)<input name="total" type="number" min="1" value="\${e.totalPages||""}"></label><label>P\\xE1gina atual<input name="cur" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}"></label></div><label>Status<select name="st">\${Object.entries(Ke).map(([t,a])=>\`<option value="\${t}"\${e.status===t?" selected":""}>\${a}</option>\`).join("")}</select></label><details class="registration-dates"\${e.startDate||e.finishDate?" open":""}><summary>Datas de leitura</summary><div class="registration-grid"><label>In\\xEDcio<input name="sd" type="date" value="\${e.startDate||""}"></label><label>Conclus\\xE3o<input name="fd" type="date" value="\${e.finishDate||""}"></label></div></details></fieldset></details>\`;function Ft(){if(qe==="art")return aa();let e=V?i.books.find(t=>t.id===V):{title:"",author:"",totalPages:"",currentPage:0,startDate:"",finishDate:"",status:"todo"};return\`<div id="modal"><form id="bf" class="registration-form">\${mt(V?"Editar livro":"Novo livro")}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o livro</legend><label class="registration-upload"><span>\${S.folder} Adicionar PDF <small>Opcional</small></span><input name="pdf" type="file" accept="application/pdf,.pdf"></label><small id="pdf-info" role="status">\${p(e.pdfName||"")}</small><label>T\\xEDtulo<input name="title" required value="\${p(e.title)}" placeholder="Nome do livro"></label><label>Autor<input name="author" value="\${p(e.author)}" placeholder="Nome do autor"></label>\${pt(e.category||"Outros")}</fieldset><section class="online-covers" data-online-covers aria-label="Capas online"><div class="online-cover-heading"><label><input type="checkbox" data-cover-auto aria-label="Buscar capas automaticamente">Busca autom\\xE1tica</label><button type="button" data-cover-search aria-label="Buscar capas online">\${S.search} Buscar</button></div><small>Open Library: apenas t\\xEDtulo e autor s\\xE3o consultados online. Escolha a sua edi\\xE7\\xE3o.</small><p data-cover-status role="status"></p><div class="online-cover-results" data-cover-results></div></section><details class="registration-cover"><summary>Outras op\\xE7\\xF5es de capa</summary><fieldset class="cover-options"><legend class="sr-only">Capa do livro</legend><label for="cover-mode">Estilo<select id="cover-mode" name="coverMode">\${e.cover?'<option value="current">Manter capa atual</option>':""}<option value="online"\${!e.cover&&(!e.coverMode||e.coverMode==="online")?" selected":""}>Buscar capa online</option><option value="generated"\${e.coverMode==="generated"?" selected":""}>Capa simples do ReadTrack</option><option value="custom"\${e.coverMode==="custom"?" selected":""}>Escolher uma imagem</option><option value="pdf"\${e.coverMode==="pdf"?" selected":""}>Usar primeira p\\xE1gina do PDF</option></select></label><label id="cover-upload"\${e.coverMode==="custom"?"":" hidden"}>Imagem da capa<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label><p id="cover-feedback" role="status"></p></fieldset></details>
<details class="registration-bibliography"><summary>Dados bibliogr\\xE1ficos</summary><fieldset class="registration-section"><legend class="sr-only">Cita\\xE7\\xE3o acad\\xEAmica</legend><label>Editora<input name="publisher" value="\${p(e.publisher||"")}"></label><div class="registration-grid"><label>Ano<input name="publicationYear" inputmode="numeric" pattern="[1-9][0-9]{3}" maxlength="4" value="\${p(e.publicationYear||"")}"></label><label>Edi\\xE7\\xE3o<input name="edition" value="\${p(e.edition||"")}"></label></div><label>ISBN<input name="isbn" value="\${p(e.isbn||"")}"></label></fieldset></details>\${vt(e)}</div>\${gt()}</form></div>\`}function qt(){let e=z(s.bookId),t={work:"Foco",short:"Pausa curta",long:"Pausa longa"};return\`<div class="card c\${B?" fc":""}"><div class="mu">\${e?p(e.title)+" \\u2014 "+p(e.author):"Pomodoro livre (nada \\xE9 salvo)"}</div>\${e?\`<div class="bar" style="max-width:320px;margin:8px auto"><i style="width:\${ee(e)}%"></i></div><div class="mu">P\\xE1g. \${e.currentPage}/\${e.totalPages||"\\u2014"} \\xB7 in\\xEDcio da sess\\xE3o: \${s.startPage}</div>\`:""}
<div class="ringw"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--bd)" stroke-width="8"/><circle id="ring" cx="100" cy="100" r="90" fill="none" stroke="var(--ac)" stroke-width="8" stroke-linecap="round" stroke-dasharray="565.5" transform="rotate(-90 100 100)"/></svg><div class="ringi"><div id="tmr" class="big">--:--</div><div class="badge">\${s.done?"Sess\\xE3o conclu\\xEDda":t[s.mode]}</div></div></div>
<div class="mu">Leitura efetiva: <b id="rd"></b> \\xB7 Ciclos: <b>\${s.cycles}/\${s.cycleTarget||i.set.cycles}</b></div><div class="row">\${s.done?"":\`<button class="pri" data-act="tog">\${s.running?"Pausar":s.readMs||s.cycles||s.rem<_(s.mode)?"Continuar":"Iniciar"}</button><button data-act="rst">Reiniciar</button><button data-act="skp"\${s.mode==="work"&&!s.readMs&&!s.running?" disabled":""} data-tip="\${s.mode==="work"?\`Encerra o foco agora e come\\xE7a o descanso.
O tempo lido at\\xE9 aqui \\xE9 contado.\`:"Encerra o descanso e volta para o foco."}">\${s.mode==="work"?"Ir para o descanso":"Pular descanso"}</button>\`}<button class="\${s.done?"pri":""}" data-act="fin">Finalizar sess\\xE3o</button></div>
\${ye&&e?\`<div class="row"><label>Em que p\\xE1gina voc\\xEA parou?<input id="ep" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}"></label><button class="pri" data-act="fok">Salvar sess\\xE3o</button><button data-act="fno">Cancelar</button></div>\`:""}</div>\`+(e&&window.pdfReader?window.pdfReader.readingActions(e,!0):"")}function Ht(){let e=[...i.books,...i.articles].filter(t=>t.status!=="done"&&t.status!=="dropped");return e.some(t=>t.id===ie)||(ie=e[0]?.id||""),\`<div class="card session-picker">\${e.length?\`<fieldset><legend>Escolha sua leitura</legend><div class="session-books">\${e.map(t=>\`<button type="button" data-act="choose-reading" data-id="\${p(t.id)}" aria-pressed="\${ie===t.id}"><strong>\${p(t.title)}</strong>\${t.author?\`<span>\${p(t.author)}</span>\`:""}<small>\${p(t.category||"Sem categoria")}</small><small>P\\xE1gina \${t.currentPage} \\xB7 \${ee(t)}%</small></button>\`).join("")}</div></fieldset><div class="row"><button class="pri" data-act="start">Come\\xE7ar sess\\xE3o</button><button data-act="free">Pomodoro livre</button></div>\`:'<p class="mu">Cadastre um livro na biblioteca para iniciar uma sess\\xE3o.</p>'}</div>\`}function zt(){let e=(t,a,n)=>\`<div class="duration-card"><label for="duration-\${t}">\${a}</label><div class="duration-stepper"><input id="duration-\${t}" type="number" min="1" max="\${t==="cycles"?24:240}" data-set="\${t}" value="\${i.set[t]}" aria-label="\${a}"><div><button type="button" data-step="1" data-target="\${t}"\${+i.set[t]>=(t==="cycles"?24:240)?" disabled":""} aria-label="Aumentar \${a.toLowerCase()}">\${S.up}</button><button type="button" data-step="-1" data-target="\${t}"\${+i.set[t]<=1?" disabled":""} aria-label="Diminuir \${a.toLowerCase()}">\${S.down}</button></div></div><small>\${n}</small></div>\`;return\`<div class="row"><h3>Pomodoro</h3><button type="button" data-act="foc" aria-pressed="\${B}">Entrar no modo foco</button></div><div class="row duration-presets">\${[25,45,50,60].map(t=>\`<button class="sm" aria-pressed="\${i.set.work==t}" data-act="pre" data-id="\${t}">\${t} min</button>\`).join("")}</div><div class="duration-grid">\${e("work","Foco","minutos")}\${e("short","Pausa curta","minutos")}\${e("long","Pausa longa","minutos")}\${e("cycles","Ciclos","por sess\\xE3o")}</div>\${s&&!s.done&&(s.wStart!==null||s.readMs||s.cycles)?'<p class="mu">A etapa atual mant\\xE9m seu tempo. Novas dura\\xE7\\xF5es valem nas pr\\xF3ximas etapas; ciclos, na pr\\xF3xima sess\\xE3o.</p>':""}\`}var ft=()=>(B?'<h1 class="sr-only">Pomodoro em modo foco</h1>':"")+(s?qt():Ht());function at(){return\`<section class="session-layout"><h2>Sess\\xF5es</h2>\${ft()}\${zt()}</section>\`}function ze(e,t,a){let n=Math.max(...t,1),r=600/e.length,l="";return t.forEach((u,h)=>{let b=u/n*120;l+=\`<rect x="\${h*r+1}" y="\${140-b}" width="\${Math.max(r-2,1)}" height="\${b}" rx="2" fill="var(--ac)" tabindex="0" role="img" aria-label="\${p(e[h])}: \${u}\${a}" data-tip-heading="\${p(e[h])}" data-tip="\${u}\${a}"></rect>\`}),\`<svg viewBox="0 0 600 170" width="100%" role="group" aria-label="Hist\\xF3rico de leitura"><text x="0" y="12" font-size="11" fill="var(--mu)">m\\xE1x \${n}\${a}</text>\${l}<text x="0" y="162" font-size="11" fill="var(--mu)">\${e[0]}</text><text x="600" y="162" font-size="11" text-anchor="end" fill="var(--mu)">\${e[e.length-1]}</text></svg>\`}function Kt(){let e=Je(Y),t=i.sessions.filter(m=>m.startTime>=e&&m.startTime<=ot()),a=me(t),n=Math.max(1,Math.round((Date.now()-e)/864e5)+1),r=[],l=new Date(e);for(;l<=new Date;){let m=Ee(l.getTime(),Te);r[r.length-1]!==m&&r.push(m),l.setDate(l.getDate()+1)}let u=r.slice(-60),h={},b={},v={};t.forEach(m=>{let y=Ee(m.startTime,Te);h[y]=(h[y]||0)+H(m.pagesRead),b[y]=(b[y]||0)+H(m.duration)/6e4;let C=x(m.startTime);v[C]=(v[C]||0)+H(m.pagesRead)});let M=Object.entries(v).sort((m,y)=>y[1]-m[1])[0],G=t.filter(m=>!J||m.bookId===J).sort((m,y)=>y.startTime-m.startTime);return\`<div class="section-title"><h2>Minha evolu\\xE7\\xE3o</h2>\${Ot()}</div><div class="row"><label class="sr-only" for="rg">Per\\xEDodo</label><select id="rg">\${Object.entries(st).map(([m,y])=>\`<option value="\${m}"\${Y==m?" selected":""}>\${y}</option>\`).join("")}</select>
\${wt()}<label class="sr-only" for="gp">Per\\xEDodo da meta</label><select id="gp">\${[["day","Por dia"],["week","Por semana"],["month","Por m\\xEAs"]].map(([m,y])=>\`<option value="\${m}"\${Te===m?" selected":""}>\${y}</option>\`).join("")}</select></div>
<div class="grid" style="margin-top:12px">\${P(a.p,"P\\xE1ginas no per\\xEDodo")}\${P(i.sessions.reduce((m,y)=>m+H(y.pagesRead),0),"P\\xE1ginas acumuladas")}\${P(F(a.ms),"Tempo no per\\xEDodo")}\${P(a.n?F(a.ms/a.n):"\\u2013","Tempo m\\xE9dio por sess\\xE3o")}
\${P(a.ms?(a.p/(a.ms/36e5)).toFixed(1):"\\u2013","P\\xE1ginas por hora")}\${P(a.n?(a.p/a.n).toFixed(1):"\\u2013","P\\xE1ginas por sess\\xE3o")}\${P((a.p/n).toFixed(1),"P\\xE1ginas por dia")}\${P(Et(),"Dias consecutivos")}\${P(M?M[1]:"\\u2013","Melhor dia",M?"p\\xE1ginas \\xB7 "+M[0].split("-").reverse().join("/"):"")}\${P(a.c,"Ciclos Pomodoro")}\${P(Jt(),"Maior sequ\\xEAncia")}\${P(i.goals.filter(m=>m.manual||$t(m)>=m.target).length,"Metas conclu\\xEDdas")}</div>
<h3>P\\xE1ginas lidas</h3><div class="card">\${ze(u,u.map(m=>h[m]||0)," p\\xE1g.")}</div><h3>Minutos de leitura</h3><div class="card">\${ze(u,u.map(m=>Math.round(b[m]||0))," min")}</div>
<h3>Tempo por livro</h3><div class="card">\${Yt(t)}</div><h3>Livros conclu\\xEDdos por m\\xEAs</h3><div class="card">\${Gt()}</div><h3>Metas \\xD7 resultados</h3><div class="card">\${Ut()}</div>\`}function Jt(){let e=[...new Set(i.sessions.map(r=>x(r.startTime)))].sort(),t=0,a=0,n=null;return e.forEach(r=>{let l=new Date(r+"T00:00");a=n&&Math.round((l-n)/864e5)===1?a+1:1,n=l,t=Math.max(t,a)}),t}var Yt=e=>{let t={};e.forEach(r=>t[r.bookId]=(t[r.bookId]||0)+r.duration);let a=Object.entries(t).sort((r,l)=>l[1]-r[1]),n=a.length?a[0][1]:1;return a.map(([r,l])=>{let u=z(r);return\`<div class="mu">\${p(u?u.title:"(removido)")} \\xB7 \${F(l)}</div><div class="bar"><i style="width:\${l/n*100}%"></i></div>\`}).join("")||'<span class="mu">Sem sess\\xF5es no per\\xEDodo.</span>'},Gt=()=>{let e={};i.books.forEach(a=>{if(a.status==="done"&&a.finishDate){let n=a.finishDate.slice(0,7);e[n]=(e[n]||0)+1}});let t=Object.keys(e).sort();return t.length?ze(t,t.map(a=>e[a])," livros"):'<span class="mu">Nenhum livro conclu\\xEDdo com data registrada.</span>'},Wt=()=>\`<div class="calendar-legend" aria-label="Tempo de leitura por dia">\${Ze.map((e,t)=>\`<span><i class="calendar-key level-\${t}" aria-hidden="true"></i>\${e}</span>\`).join("")}</div>\`;function _t(){let e=Je(Y),t=i.sessions.filter(a=>a.startTime>=e&&a.startTime<=ot()&&(!J||a.bookId===J)).sort((a,n)=>n.startTime-a.startTime);return\`<h2>Hist\\xF3rico</h2>\${xt()}<details id="session-history"><summary>Hist\\xF3rico de sess\\xF5es</summary><div class="row"><label class="sr-only" for="rg">Per\\xEDodo</label><select id="rg">\${Object.entries(st).map(([a,n])=>\`<option value="\${a}"\${Y==a?" selected":""}>\${n}</option>\`).join("")}</select>\${wt()}</div><label class="sr-only" for="hb">Filtrar hist\\xF3rico por livro</label><select id="hb"><option value="">Todos os livros e artigos</option>\${[...i.books,...i.articles].map(a=>\`<option value="\${p(a.id)}"\${J===a.id?" selected":""}>\${p(a.title)}</option>\`).join("")}</select>
<div class="card" style="margin-top:8px">\${t.map(a=>{let n=z(a.bookId);return\`<div class="hi"><span><b>\${p(n?n.title:"(livro removido)")}</b><br><span class="mu">\${kt(a)} \\xB7 \${a.source==="manual"?"Registro manual":\`p\\xE1gs. \${a.startPage}\\u2192\${a.endPage}\`}</span></span><span class="mu">\${F(a.duration)} \\xB7 \${a.pagesRead} p\\xE1g. \\xB7 \${a.source==="manual"?"Manual":(a.pomodoroCycles||0)+" ciclos"}\${a.completed===!1?" \\xB7 interrompida":""} \${a.source==="manual"?yt(a):\`<button class="sm" data-act="dels" data-id="\${p(a.id)}">\\xD7</button>\`}</span></div>\`}).join("")||'<span class="mu">Nenhuma sess\\xE3o registrada neste per\\xEDodo.</span>'}</div></details><h3>Livros e metas</h3><div class="card">\${Qt()}</div>\`}var wt=()=>Y==="c"?\`<input type="date" id="rf" value="\${$e}"><input type="date" id="rt" value="\${de}">\`:"",be=()=>i.goals.find(e=>e.id===se)||{},bt={pagesDay:"day",minDay:"day",hoursWeek:"week",booksMonth:"month",booksYear:"year"};function Ut(){return i.goals.map(e=>{let{value:t,percent:a}=_e(e);return\`<div class="mu">\${p(e.name||oe[e.type])}: \${t} de \${e.target} (\${a}%)</div><div class="bar"><i style="width:\${a}%"></i></div>\`}).join("")||'<span class="mu">Defina metas para compar\\xE1-las com os resultados.</span>'}function Qt(){let e=x(Je(Y)),t=Y==="c"&&de?de:"9999",a=[];return i.books.forEach(n=>{J&&n.id!==J||(n.startDate&&n.status!=="todo"&&a.push({d:n.startDate,t:"In\\xEDcio da leitura",n:n.title}),n.status==="done"&&n.finishDate&&a.push({d:n.finishDate,t:"Livro conclu\\xEDdo",n:n.title}))}),J||i.goals.forEach(n=>{n.doneAt&&a.push({d:n.doneAt,t:"Meta alcan\\xE7ada",n:n.name||oe[n.type]})}),a.filter(n=>n.d>=e&&n.d<=t).sort((n,r)=>r.d.localeCompare(n.d)).map(n=>\`<div class="hi"><span><b>\${p(n.n)}</b></span><span class="mu">\${n.t} \\xB7 \${n.d.split("-").reverse().join("/")}</span></div>\`).join("")||'<span class="mu">Nenhum evento no per\\xEDodo.</span>'}function Ge(e){let a=(e.pdfKey?parent.readTrackHighlights(e.pdfKey):[]).slice().sort((n,r)=>n.page-r.page||n.rects[0][1]-r.rects[0][1]).map(n=>\`<tr><td>P\\xE1gina \${p(String(n.page))}</td><td><blockquote>\${p(n.text)}</blockquote></td><td>\${p(n.comment||"\\u2014")}</td></tr>\`);return\`<section class="book-highlights"><h3>Destaques e coment\\xE1rios</h3>\${a.length?'<table><thead><tr><th scope="col">Refer\\xEAncia</th><th scope="col">Destaque</th><th scope="col">Coment\\xE1rio</th></tr></thead><tbody>'+a.join("")+"</tbody></table>":'<p class="mu">Nenhum destaque neste documento.</p>'}</section>\`}var We=e=>\`<div class="manual-reading-entry"><button type="button" data-manual-reading data-book-id="\${p(e.id)}">\${S.plus} Registrar leitura</button></div>\`,kt=e=>new Date(e.startTime).toLocaleString("pt-BR",e.source==="manual"?{dateStyle:"short"}:{dateStyle:"short",timeStyle:"short"}),yt=e=>e.source==="manual"?\`<button type="button" class="sm" data-manual-edit="\${p(e.id)}">Editar registro</button>\`:"";function Zt(){let e=z(K);if(!e)return Le();let t=i.sessions.filter(a=>a.bookId===e.id).sort((a,n)=>n.startTime-a.startTime);return\`<div class="row"><button data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${p(e.id)}">Voltar ao documento</button></div>
    <h2>\${p(e.title)}</h2>\${We(e)}\${Ge(e)}
    <details id="session-history"><summary>Sess\\xF5es deste documento</summary>
    \${t.map(a=>\`<div class="card"><time>\${kt(a)}</time><p>\${a.source==="manual"?\`\${a.pagesRead} p\\xE1ginas \\xB7 Registro manual\`:\`P\\xE1ginas \${a.startPage}\\u2013\${a.endPage}\`} \\xB7 \${F(a.duration)}</p>\${yt(a)}</div>\`).join("")||'<p class="mu">Nenhuma sess\\xE3o registrada para este documento.</p>'}</details>\`}function Xt(){let e=z(K);if(!e)return Le();let t=i.sessions.filter(n=>n.bookId===e.id).sort((n,r)=>r.startTime-n.startTime),a=me(t);return\`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\\u2039 Biblioteca</button></div>\${Me(e,!0)}\${We(e)}<div class="bst">\${P(a.p,"P\\xE1ginas em sess\\xF5es")}\${P(F(a.ms),"Tempo de leitura")}\${P(a.n,"Sess\\xF5es")}\${P(p(e.category||"\\u2013"),"Categoria")}</div>\${Ge(e)}\`}var nt=e=>[...(e.sources||[]).map(t=>(i.books.find(a=>a.id===t)||{}).title),...(e.otherSources||"").split(",").map(t=>t.trim())].filter(Boolean).map(t=>\`<span class="chip">\${p(t)}</span>\`).join(""),ea=()=>i.articles.filter(e=>(!te||e.status===te)&&(!ve||[e.title,e.author,e.category,e.summary].join(" ").toLowerCase().includes(ve.toLowerCase())));function ta(){let e=i.articles.find(n=>n.id===K);if(!e)return Le();let t=i.sessions.filter(n=>n.bookId===e.id).sort((n,r)=>r.startTime-n.startTime),a=me(t);return\`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\\u2039 Biblioteca</button></div>
\${Me({...e,kind:"article"},!0)}\${We(e)}
<article class="article-reading">
\${nt(e)?\`<div class="art-src">Baseado em \${nt(e)}</div>\`:""}
\${e.summary?\`<p class="art-sum">\${p(e.summary)}</p>\`:""}</article>
<div class="bst">\${P(a.p,"P\\xE1ginas em sess\\xF5es")}\${P(F(a.ms),"Tempo de leitura")}\${P(a.n,"Sess\\xF5es")}\${P(p(e.category||"\\u2013"),"Categoria")}</div>
\${Ge(e)}\`}function aa(){let e=V?i.articles.find(t=>t.id===V):{title:"",category:"",summary:"",otherSources:"",sources:[],totalPages:"",currentPage:0,startDate:"",finishDate:"",status:"todo"};return\`<div id="modal"><form id="bf" class="registration-form" data-k="art">\${mt(V?"Editar artigo":"Novo artigo")}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o artigo</legend><label>T\\xEDtulo<input name="title" required value="\${p(e.title)}" placeholder="Nome do artigo"></label>\${pt(e.category||"Outros")}<label>Resumo<textarea name="sum" rows="4" placeholder="Ideias principais do artigo">\${p(e.summary||"")}</textarea></label></fieldset><details class="registration-sources"\${(e.sources||[]).length||e.otherSources?" open":""}><summary>Fontes e livros de origem <small>Opcional</small></summary><fieldset class="srcs"><legend class="sr-only">Livros de origem</legend>\${i.books.length?i.books.map(t=>\`<label class="ck"><input type="checkbox" name="src" value="\${p(t.id)}"\${(e.sources||[]).includes(t.id)?" checked":""}>\${p(t.title)}</label>\`).join(""):'<p class="mu">Nenhum livro cadastrado.</p>'}</fieldset><label>Outras fontes<input name="osrc" value="\${p(e.otherSources||"")}" placeholder="Separe as fontes por v\\xEDrgula"></label></details>\${vt(e)}</div>\${gt()}</form></div>\`}function $t(e){let t=Date.now(),a=i.sessions;if(e.type==="pagesDay")return me(a.filter(l=>x(l.startTime)===x(t))).p;if(e.type==="minDay")return me(a.filter(l=>x(l.startTime)===x(t))).ms/6e4;if(e.type==="hoursWeek")return me(a.filter(l=>Ee(l.startTime,"week")===Ee(t,"week"))).ms/36e5;let n=e.type==="booksMonth"?7:4,r=x(t).slice(0,n);return i.books.filter(l=>l.status==="done"&&(l.finishDate||"").slice(0,n)===r).length}function _e(e){return parent.readTrackNumbers.goal(e,$t(e))}function na(){let e={pagesDay:"Hoje",minDay:"Hoje",hoursWeek:"Esta semana",booksMonth:"Este m\\xEAs",booksYear:"Este ano"},t={pagesDay:"p\\xE1g.",minDay:"min",hoursWeek:"h",booksMonth:"livros",booksYear:"livros"},a=i.goals.map(n=>({goal:n,..._e(n)})).sort((n,r)=>+(n.percent>=100)-+(r.percent>=100));return\`<section class="card goal-summary" aria-labelledby="goal-summary-title"><div class="goal-summary-heading"><div><h2 id="goal-summary-title">Suas metas</h2><p>Progresso do per\\xEDodo atual</p></div><div class="goal-summary-controls"><button type="button" class="goal-summary-add" data-goal-calendar aria-label="Calend\\xE1rio das metas" title="Calend\\xE1rio das metas">\${S.hist}</button>\${a.length?'<button type="button" class="sm" data-act="manage-goals">Ver todas</button>':""}<button type="button" class="goal-summary-add" data-quick-goal aria-label="Criar meta" title="Criar meta">\${S.plus}\${a.length?"":"<span>Criar meta</span>"}</button></div></div>\${a.length?\`<div class="goal-summary-items">\${a.slice(0,3).map(({goal:n,value:r,percent:l})=>{let u=n.name||oe[n.type],h=n.manual?"Conclu\\xEDda manualmente":l>=100?"Conclu\\xEDda":n.deadline&&n.deadline<x(Date.now())?"Prazo encerrado":e[n.type];return\`<div class="goal-summary-item"><div class="goal-summary-label"><strong>\${p(u)}</strong><span>\${l}%</span></div><div class="goal-summary-bar" role="progressbar" aria-label="\${p(u)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${l}" aria-valuetext="\${r} de \${n.target} \${t[n.type]}. \${h}"><i style="width:\${l}%"></i></div><div class="goal-summary-detail"><span>\${r} de \${n.target} \${t[n.type]}</span><span>\${h}</span></div></div>\`}).join("")}</div>\${a.length>3?\`<p class="goal-summary-more">Mostrando 3 de \${a.length} metas</p>\`:""}\`:'<p class="goal-summary-empty">Defina uma meta simples para acompanhar seu ritmo de leitura.</p>'}</section>\`}function xt(){return\`<section class="goals" id="goals"><h2 tabindex="-1">Metas</h2><div class="row"><label class="sr-only" for="gt">Tipo de meta</label><select id="gt">\${Object.entries(oe).map(([e,t])=>\`<option value="\${e}"\${be().type===e?" selected":""}>\${t}</option>\`).join("")}</select><label class="sr-only" for="gname">Nome da meta</label><input id="gname" placeholder="Nome da meta" value="\${p(be().name||"")}"><label class="sr-only" for="gdl">Prazo</label><input id="gdl" type="date" title="Prazo" value="\${be().deadline||""}"><label class="sr-only" for="gn">Valor da meta</label><input id="gn" type="number" min="1" placeholder="Valor" style="width:90px" value="\${be().target||""}"><button class="pri" data-act="addg">\${se?"Salvar meta":"Adicionar"}</button>\${se?'<button data-act="ceg">Cancelar</button>':""}</div>
<div style="margin-top:14px;display:grid;gap:10px">\${i.goals.map(e=>{let{value:t,percent:a}=_e(e);return a>=100&&!e.doneAt&&(e.doneAt=x(Date.now()),j()),\`<div class="card"><b>\${p(e.name||oe[e.type])}</b> <span class="mu">\${oe[e.type]}\${e.deadline?" \\xB7 prazo "+e.deadline.split("-").reverse().join("/"):""} \\xB7 \${a>=100?"Conclu\\xEDda":e.deadline&&e.deadline<x(Date.now())?"Vencida":"Em andamento"}</span><div class="row"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ac)" stroke-width="6" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="\${163.4*(1-a/100)}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" fill="var(--tx)">\${a}%</text></svg><div class="mu">\${t} / \${e.target}<div class="row" style="margin-top:4px"><button class="sm" data-act="edg" data-id="\${p(e.id)}">Editar</button>\${a>=100?"":\`<button class="sm" data-act="cmp" data-id="\${p(e.id)}">Concluir</button>\`}<button class="sm" data-act="delg" data-id="\${p(e.id)}">Remover</button></div></div></div></div>\`}).join("")||'<div class="card mu">Nenhuma meta definida.</div>'}</div></section>\`}function sa(){return\`<div class="settings-page"><section class="settings-section" id="account-settings"></section>
    <section class="settings-section"><div class="settings-heading"><h2>Apar\\xEAncia</h2><p>Seu espa\\xE7o de leitura.</p></div><div class="settings-card">
      <label class="setting-row"><span>Tema</span><select class="theme-select" aria-label="Tema da interface"></select></label>

      <fieldset class="navigation-options"><legend>Posi\\xE7\\xE3o do menu</legend><div class="row">\${[["lado","Lateral"],["mini","Lateral compacta"],["topo","Topo"],["topo-mini","Topo compacto"]].map(([t,a])=>\`<button type="button" data-act="nv" data-id="\${t}" aria-pressed="\${i.set.nav===t}">\${a}</button>\`).join("")}</div></fieldset>
    </div></section>
    <section class="settings-section" id="workspace-settings"></section><section class="settings-section"><div class="settings-heading"><h2>Leitura</h2><p>Ajuste o conforto do texto e do PDF.</p></div><div class="settings-card">
      <label class="setting-row"><span>Fonte dos artigos</span><select data-experience="font"><option value="sans">Moderna</option><option value="serif">Editorial</option></select></label>
      <label class="setting-range"><span>Tamanho do texto <output></output> px</span><input data-experience="size" type="range" min="16" max="28" step="1"></label>
      <label class="setting-range"><span>Entrelinhas <output></output></span><input data-experience="line" type="range" min="1.65" max="1.8" step=".05"></label>
      <label class="setting-switch" for="keep-reader"><span>Manter atalho do leitor ap\\xF3s a primeira leitura</span><input id="keep-reader" type="checkbox" \${parent.records.getItem("reader.keepActive")==="true"?"checked":""}></label>
      <div class="settings-links"><button data-tools="PDF">Configurar leitor de PDF \${S.right}</button><a href="demo.html" target="_blank" rel="noopener">Experimentar leitura de demonstra\\xE7\\xE3o</a></div>
    </div></section>
    <section class="settings-section"><div class="settings-heading"><h2>Foco e movimento</h2><p>Encontre seu ritmo.</p></div><div class="settings-card">
      <label class="setting-switch"><span>Anima\\xE7\\xF5es suaves</span><input type="checkbox" data-experience="motion"></label>
      <div class="setting-row"><span>Modo foco em tela cheia</span><button data-act="foc">Entrar no modo foco</button></div>
    </div></section>
    <section class="settings-section transfer"><div class="settings-heading"><h2>Seus dados</h2><p>Guarde uma c\\xF3pia da sua biblioteca.</p></div><div class="settings-card">
      <div class="settings-links"><button data-tools="Exporta\\xE7\\xF5es">Exporta\\xE7\\xF5es e backup \${S.right}</button></div>
      <details id="settings-json"><summary>Importar ou exportar JSON do ReadTrack</summary><div class="transfer-grid"><div><h3>Exportar</h3><button data-act="exp">Gerar JSON</button></div><div><label for="jf">Importar arquivo</label><input id="jf" type="file" accept=".json,application/json"></div></div>
      <label for="js">Dados JSON</label><textarea id="js" rows="5"></textarea><button data-act="imp">Importar texto</button></details>
      <output id="transfer-status" role="status"></output>
      <details class="settings-danger"><summary>Apagar dados</summary><p>\${parent.readTrackAccount?.user?"Apaga os estudos desta conta tamb\\xE9m nos outros aparelhos. As configura\\xE7\\xF5es e a conta s\\xE3o mantidas.":"Remove os dados salvos neste navegador."}</p><button class="button-destructive" data-act="clr">Apagar tudo</button></details>
    </div></section>
    <section class="settings-section settings-information"><div class="settings-heading"><h2>Sobre o ReadTrack</h2><p>Informa\\xE7\\xF5es do projeto e de uso dos seus dados.</p></div><div><div class="settings-links"><button type="button" data-onboarding>Conhecer o ReadTrack novamente</button></div><nav class="settings-information-links" aria-label="Informa\\xE7\\xF5es do projeto"><a href="sobre.html" target="_blank" rel="noopener noreferrer">Sobre e acessibilidade</a><a href="privacidade.html" target="_blank" rel="noopener noreferrer">Privacidade</a><a href="termos.html" target="_blank" rel="noopener noreferrer">Termos de uso</a><a href="contato.html" target="_blank" rel="noopener noreferrer">Contato e suporte</a></nav><p class="settings-information-note">Os links abrem em uma nova aba.</p></div></section></div>\`}var Mt={dash:Rt,lib:Le,read:at,pomo:at,stats:Kt,hist:_t,book:Xt,bookhist:Zt,artd:ta,goals:xt,set:sa};function Ct(){window.refreshReadTrackTheme?.()}var oa=()=>\`<div><h1 class="ht">\${B?"Modo foco":At[I]}</h1></div><div class="row" style="margin:0;justify-content:flex-end">\${B?'<button class="sm" data-act="foc">Sair do foco</button>':""}</div>\`,S=we,Ne=!1,Ve=!1;function N(){if(Ne){Ve=!0;return}Ne=!0;try{Ct(),document.body.classList.toggle("focus",B),document.body.classList.toggle("nt",["topo","topo-mini"].includes(i.set.nav)),document.body.classList.toggle("top-compact",i.set.nav==="topo-mini"),document.body.classList.toggle("nm",i.set.nav==="mini"),k("#nv").innerHTML=jt.filter(([n])=>n!=="reader"||parent.records.getItem("reader.seen")==="true"&&parent.records.getItem("reader.keepActive")==="true").map(([n,r,l])=>\`<a href="#\${n}" data-nav="\${n}" title="\${l}" aria-label="\${l}" class="\${I===n||I==="pomo"&&n==="read"||["book","bookhist"].includes(I)&&n==="lib"||I==="artd"&&n==="lib"?"on":""}">\${S[n]}<span class="lb">\${l}</span></a>\`).join(""),k("#hd").innerHTML=oa(),window.refreshReadTrackTheme?.(),k("#nv .on")?.setAttribute("aria-current","page");let e=k("#pg"),t=!!e.querySelector("#session-history[open]");e.innerHTML=B?ft():Mt[I](),window.refreshReadTrackTheme?.(),t&&e.querySelector("#session-history")&&(e.querySelector("#session-history").open=!0);let a=k("#mdl");a.innerHTML=X?Ft():"",X&&!a.open&&a.showModal(),!X&&a.open&&a.close(),a.oncancel=n=>{n.preventDefault(),X=!1,N()};for(let n of document.querySelectorAll("label input,label select,label textarea"))!n.id&&n.name&&(n.id="field-"+n.name),n.id&&(n.closest("label").htmlFor=n.id);je&&(e.classList.remove("sw"),e.offsetWidth,e.classList.add("sw"),je=!1),Be(),xe(),document.dispatchEvent(new CustomEvent("readtrack:render",{detail:{view:I}}))}finally{Ne=!1,Ve&&(Ve=!1,queueMicrotask(N))}}var he=e=>{e==="art"&&(e="lib",re="art"),e==="dash"&&I!=="dash"&&(T=0),I=e,ye=!1,N(),scrollTo(0,0)},ra=()=>i.books.filter(e=>(!te||e.status===te)&&(!ve||(e.title+" "+e.author+" "+(e.category||"")).toLowerCase().includes(ve.toLowerCase())));function ia(){let e=i.goals.filter(t=>["pagesDay","minDay"].includes(t.type)&&(!t.deadline||t.deadline>=x(Date.now())));return e.find(t=>t.id===i.set.calendarGoal)||e.find(t=>t.type==="pagesDay")||e[0]}function la(){let t=new Date,a=(t.getDay()+6)%7,n=o=>new Date(t.getFullYear(),t.getMonth(),t.getDate()-a+T*7+o),r=n(0).getTime(),l={};i.sessions.forEach(o=>{let d=x(o.startTime),g=l[d]||(l[d]={ms:0,p:0});g.ms+=H(o.duration),g.p+=H(o.pagesRead)});let u=o=>o<1?"\\u2013":o>=60?Math.floor(o/60)+"h"+String(o%60).padStart(2,"0"):o+"m",b=["Seg","Ter","Qua","Qui","Sex","S\\xE1b","Dom"].map((o,d)=>{let g=n(d),f=x(g.getTime()),E=l[f]||{ms:0,p:0};return{n:o,k:f,d:g.getDate(),m:parent.readTrackNumbers.minutes(E.ms),ms:E.ms,p:E.p,f:T===0&&d>a,t:T===0&&d===a}}),v=b.filter(o=>!o.f).reduce((o,d)=>o+d.ms,0),M=b.filter(o=>!o.f).reduce((o,d)=>o+d.p,0),G=b.filter(o=>!o.f&&(o.ms>0||o.p>0)).length,m=T===0?a+1:7,y=v/6e4,C=y/m,$=0;for(let o=0;o<m;o++){let d=l[x(n(o-7).getTime())];d&&($+=d.ms)}let L=new Date(i.sessions.length?Math.min(...i.sessions.map(o=>o.startTime)):r),O=new Date(L.getFullYear(),L.getMonth(),L.getDate()).getTime(),w=Math.max(O,r-28*864e5),A=Math.round((r-w)/864e5),U=0;A>0&&i.sessions.forEach(o=>{o.startTime>=w&&o.startTime<r&&(U+=H(o.duration))});let D=A>0?U/6e4/A:0,ce=T===0?"nas \\xFAltimas semanas":"nas 4 semanas anteriores",Ce=new Date(L.getFullYear(),L.getMonth(),L.getDate()-(L.getDay()+6)%7).getTime(),R=i.sessions.length>0&&r>Ce,ae=o=>o.toLocaleDateString("pt-BR",{day:"numeric",month:"short"}).replace(".",""),fe=ae(n(0))+" \\u2013 "+ae(n(6)),Re=T===0?"Esta semana":T===-1?"Semana passada":fe,Q;if(y<1&&M<1)Q={c:"none",t:"Nenhuma leitura nesta semana",s:T===0?"Uma sess\\xE3o curta hoje j\\xE1 come\\xE7a o seu mapa.":"Nenhuma sess\\xE3o registrada nessa semana."};else if(D>0){let o=C/D;Q=o>=1.15?{c:"strong",t:"Semana forte",s:\`M\\xE9dia de \${Math.round(C)} min por dia, \${Math.round(C-D)} min acima da m\\xE9dia \${ce}.\`}:o>=.85?{c:"normal",t:"Semana no seu ritmo",s:\`Sua m\\xE9dia di\\xE1ria \${T===0?"est\\xE1":"foi"} parecida com a \${T===0?"das \\xFAltimas semanas":"das 4 semanas anteriores"}.\`}:{c:o>=.5?"low":"weak",t:o>=.5?"Semana abaixo do seu ritmo":"Semana fraca",s:\`M\\xE9dia de \${Math.round(C)} min por dia, \${Math.round(D-C)} min abaixo da m\\xE9dia \${ce}.\`}}else Q=C>=30?{c:"strong",t:"Semana forte",s:\`M\\xE9dia de \${Math.round(C)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`}:C>=10?{c:"normal",t:"Semana moderada",s:\`M\\xE9dia de \${Math.round(C)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`}:{c:"low",t:"Semana leve",s:\`M\\xE9dia de \${Math.round(C)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`};let Z=v-$,De=$>0?Math.abs(Z)<3e4?"Mesmo tempo":(Z>0?"+":"\\u2212")+F(Math.abs(Z)):"Sem base anterior",ue=Math.max(45,...b.map(o=>o.m),Math.round(D*1.5)),c=o=>\`<button class="wd l\${o.f?0:Ie(o.ms,o.p)}\${o.t?" today":""}" data-act="wkd" data-id="\${o.k}"\${o.f?" disabled":""} data-tip="\${o.p} p\\xE1ginas \\xB7 \${o.m} min \\xB7 \${i.sessions.filter(d=>x(d.startTime)===o.k&&d.source!=="manual").length} sess\\xF5es de Pomodoro" aria-label="\${o.n} \${o.d}: \${o.m} minutos, \${o.p} p\\xE1ginas"><span class="wv">\${o.f?"":u(o.m)}</span><span class="wt"><i style="height:\${o.f||!o.ms?0:Math.max(4,Math.min(100,o.m/ue*100))}%"></i>\${D>0?\`<em style="bottom:\${Math.min(100,D/ue*100)}%" aria-hidden="true"></em>\`:""}</span><span>\${o.n}</span><span class="mu">\${o.d}</span></button>\`;return\`<div class="card wk"><div class="wkn"><button class="sm" data-act="wp"\${R?"":" disabled"} aria-label="Semana anterior">\\u2039</button><b>\${Re}</b>\${T>=-1?\`<span class="mu">\${fe}</span>\`:""}<button class="sm" data-act="wn"\${T<0?"":" disabled"} aria-label="Pr\\xF3xima semana">\\u203A</button>\${T<0?'<button class="sm" data-act="w0">Esta semana</button>':""}</div><div class="wkh"><div><div class="wkt" data-tip="\${D>0?\`A linha pontilhada nas barras marca o seu dia normal (\${Math.round(D)} min).
\`:""}Compara a sua m\\xE9dia por dia nesta semana com a das \\xFAltimas 4 semanas."><span class="dot \${Q.c}"></span>\${Q.t}</div><div class="mu">\${Q.s}</div></div><span class="badge">Leu em \${G} de \${m} \${m>1?"dias":"dia"}</span></div>
<div class="wkg">\${b.map(c).join("")}</div><details class="calendar-guide"><summary>Como ler o calend\\xE1rio \${S.down}</summary><div>\${Wt()}\${D>0?\`<p class="calendar-guide-note">A linha pontilhada marca o seu dia normal nas \\xFAltimas semanas (\${Math.round(D)} min).</p>\`:""}</div></details>
<div class="ws"><div><b>\${F(v)}</b><span class="mu">lidos na semana</span></div><div><b>\${M}</b><span class="mu">p\\xE1ginas</span></div><div><b>\${F(v/m)}</b><span class="mu">\${T===0?"por dia, at\\xE9 hoje":"por dia"}</span></div><div class="week-comparison" data-tip-heading="Compara\\xE7\\xE3o semanal" data-tip="\${T===0?"Segunda-feira at\\xE9 hoje nas duas semanas":"Duas semanas completas"} \\xB7 Per\\xEDodo selecionado: \${F(v)} \\xB7 Per\\xEDodo anterior: \${F($)}"><b>\${De}</b><span class="mu">vs. semana anterior\${T===0?" \\xB7 mesmos dias":""}</span></div></div>

</div>\`}document.addEventListener("click",async e=>{let t=e.target.closest("[data-tools]");if(t){parent.dispatchEvent(new CustomEvent("study-settings",{detail:t.dataset.tools}));return}let a=e.target.closest("[data-nav]");if(a&&e.preventDefault(),a)return a.dataset.nav==="reader"?parent.document.getElementById("back").click():he(a.dataset.nav);let n=e.target.closest("[data-act]");if(!n)return;let r=n.dataset.act,l=n.dataset.id;if(r==="shelf-status"){te=l,N(),document.querySelector("#fs")?.focus();return}if(r==="manage-goals"){he("hist"),k("#goals").scrollIntoView({block:"start"}),k("#goals h2").focus({preventScroll:!0});return}if(r==="del"||r==="clr"){if(!n.dataset.c){n.dataset.c=1,n.textContent="Confirmar?",setTimeout(()=>{delete n.dataset.c,n.textContent=r==="del"?"Excluir":"Apagar tudo"},3e3);return}if(r==="clr"&&parent.readTrackAccount?.user)try{let u=i.set;return await parent.records.eraseStudiesAsync(),i=parent.validateReadTrack(JSON.parse(parent.records.getItem(le))),i.set={...u,...i.set},s=null,N()}catch{n.textContent="N\\xE3o foi poss\\xEDvel apagar. Tente novamente.";return}return r==="del"?(i.books=i.books.filter(u=>u.id!==l),i.articles=i.articles.filter(u=>u.id!==l),I==="artd"&&(I="lib"),i.sessions=i.sessions.filter(u=>u.bookId!==l),s&&s.bookId===l&&(s=null,q())):(i.books=[],i.articles=[],i.sessions=[],i.goals=[],s=null,q()),j(),N()}if(r==="reader")return parent.document.getElementById("back").click();if(r==="add"||r==="adda")V=null,X=!0,qe=r==="add"?"book":"art";else if(r==="edit"||r==="edita")V=l,X=!0,qe=r==="edit"?"book":"art";else if(r==="close")X=!1;else{if(r==="go")return ie=l,he("read");if(r==="hist")return K=l,he("bookhist");if(r==="choose-reading")ie=l;else if(r==="start"){let u=ie;u&&(He(u),Pe())}else if(r==="free")He(null),Pe();else if(r==="tog")s.running?ke():Pe();else if(r==="rst")ke(),s.rem=_(s.mode),s.phaseDuration=s.rem,q();else if(r==="fin")ke(),s.bookId?ye=!0:(s=null,q());else if(r==="fno")ye=!1;else if(r==="fok")it(k("#ep").value);else if(r==="skp")Lt();else if(r==="foc")B=!B,parent.readTrackFullscreen(B),je=!0;else if(r==="lt")re=l;else if(r==="nv")i.set.nav=l,j();else if(r==="wp")T--;else if(r==="wn")T=Math.min(0,T+1);else if(r==="w0")T=0;else if(r==="bg")i.set.bg=l,j();else if(r==="tone")i.set.tone=l,j();else if(r==="acc")i.set.ac=l,j();else if(r==="pre")i.set.work=+l,j(),rt();else if(r==="wkd"){Y="c",$e=l,de=l,J="",he("hist"),document.querySelector("#session-history").open=!0,document.querySelector("#session-history summary").focus();return}else if(r==="open")K=l,I="book",B=!1;else if(r==="opena")K=l,I="artd",B=!1;else if(r==="addn"){let u=z(K),h=k("#nt").value.trim();u&&h&&((u.notes=u.notes||[]).push({id:ge(),at:Date.now(),page:+k("#np").value||0,text:h}),j())}else if(r==="deln"){let u=z(K);u&&(u.notes=(u.notes||[]).filter(h=>h.id!==l),j())}else if(r==="edg")se=l;else if(r==="ceg")se="";else if(r==="cmp"){let u=i.goals.find(h=>h.id===l);u.manual=!0,u.doneAt=u.doneAt||x(Date.now()),j()}else if(r==="dels")i.sessions=i.sessions.filter(u=>u.id!==l),j();else if(r==="addg"){let u=+k("#gn").value,h=k("#gt").value;if(u>0&&se){let b=be();Object.assign(b,{name:k("#gname").value.trim(),deadline:k("#gdl").value,type:h,target:u,period:bt[h]}),b.manual=!1,b.doneAt="",se="",j()}else u>0&&(i.goals.push({id:ge(),name:k("#gname").value.trim(),deadline:k("#gdl").value,type:h,target:u,period:{pagesDay:"day",minDay:"day",hoursWeek:"week",booksMonth:"month",booksYear:"year"}[h]}),j())}else if(r==="delg")i.goals=i.goals.filter(u=>u.id!==l),j();else if(r==="exp"){let u=k("#js");u.value=JSON.stringify({books:i.books,articles:i.articles,sessions:i.sessions,goals:i.goals,set:i.set}),u.select(),k("#transfer-status").textContent="JSON pronto para copiar.";return}else if(r==="imp")return Dt(k("#js").value)}N()});async function Dt(e){try{let t=parent.validateReadTrack(JSON.parse(e));if(!await et("Substituir os dados do ReadTrack pelos dados importados?",document))return;let a={books:t.books,articles:Array.isArray(t.articles)?t.articles.map(n=>({...n,kind:"article"})):[],sessions:t.sessions,goals:t.goals||[],set:Object.assign(i.set,t.set||{})};await parent.records.setItemAsync(le,JSON.stringify(a)),i=a,s=null,q(),N(),k("#settings-json").open=!0,k("#transfer-status").textContent="Dados importados."}catch{k("#transfer-status").textContent="N\\xE3o foi poss\\xEDvel importar. Confira o arquivo e o espa\\xE7o dispon\\xEDvel."}}document.addEventListener("click",e=>{let t=e.target.closest("[data-step]");if(!t)return;let a=document.getElementById("duration-"+t.dataset.target),n=Math.min(+a.max,Math.max(+a.min,(+a.value||1)+ +t.dataset.step));+a.value!==n&&(a.value=n,a.dispatchEvent(new Event("change",{bubbles:!0})),document.getElementById("duration-"+t.dataset.target)?.focus())});document.addEventListener("change",async e=>{let t=e.target;if(t.name==="cat"&&t.setCustomValidity(""),t.name==="coverMode"){k("#cover-upload").hidden=t.value!=="custom",k("#cover-feedback").textContent="";return}if(t.name==="pdf"){let a=t.files[0];if(!a)return;let n=t.form,r=n.querySelector("#pdf-info"),l=n.elements.title.value,u=n.elements.author?.value;r.textContent="Lendo informa\\xE7\\xF5es do PDF\\u2026";let h=n.querySelector("[type=submit]");h.disabled=!0;try{let b=await pdfReader.inspect(a);if(t.files[0]===a&&n.isConnected){n.elements.total.value=b.totalPages,n.elements.cur.max=b.totalPages;let v=n.elements.title,M=n.elements.author;!l.trim()&&v.value===l&&(v.value=b.suggestedTitle||a.name.replace(/\\.pdf$/i,"").replace(/[_-]+/g," ")),M&&!u?.trim()&&M.value===u&&(M.value=b.suggestedAuthor||""),r.textContent=b.totalPages+" p\\xE1ginas \\xB7 "+(b.suggestedAuthor?"autor encontrado":"confira os dados do livro"),n.dataset.pdfInspected="true",!parent.readTrackOnlineCover(n)&&(v.value!==l||M?.value!==u)&&v.dispatchEvent(new Event("input",{bubbles:!0}))}}catch{t.files[0]===a&&(r.textContent="PDF inv\\xE1lido ou protegido. Escolha outro arquivo.")}finally{t.files[0]===a&&n.isConnected&&(h.disabled=!1)}return}if(t.id==="keep-reader"){parent.records.setItem("reader.keepActive",String(t.checked)),N();return}if(t.classList.contains("pg")){let a=z(t.dataset.id),n=Math.floor(a.totalPages?Math.min(a.totalPages,Math.max(0,+t.value||0)):Math.max(0,+t.value||0));if(a.currentPage===n)return;a.currentPage=n,a.pdfKey&&(a.pdfPage=Math.max(1,a.currentPage)),a.totalPages>0&&a.currentPage>=a.totalPages?(a.status="done",a.finishDate=a.finishDate||x(Date.now())):a.currentPage>0&&a.status!=="doing"&&(a.status="doing",a.finishDate="",a.startDate=a.startDate||x(Date.now())),j()}else if(t.dataset.set){let a=t.dataset.set==="theme"?t.value:Math.min(t.max?+t.max:1/0,Math.max(1,Math.round(+t.value||1)));if(i.set[t.dataset.set]===a)return;i.set[t.dataset.set]=a,j(),rt()}else if(t.id==="fs")te=t.value;else if(t.id==="so")Ae=t.value;else{if(t.id==="ct")return;if(t.id==="rf")$e=t.value;else if(t.id==="rt")de=t.value;else if(t.id==="rg")Y=t.value;else if(t.id==="gp")Te=t.value;else if(t.id==="hb")J=t.value;else if(t.id==="jf"){let a=t.files[0];if(a){let n=new FileReader;n.onload=()=>Dt(n.result),n.readAsText(a)}return}else return}N()});function da(e){return new Promise(t=>{if(!e)return t(null);let a=new FileReader;a.onload=()=>{let n=new Image;n.onload=()=>{let r=Math.min(1,240/n.width,360/n.height),l=document.createElement("canvas");l.width=n.width*r,l.height=n.height*r,l.getContext("2d").drawImage(n,0,0,l.width,l.height),t(l.toDataURL("image/jpeg",.75))},n.onerror=()=>t(null),n.src=a.result},a.onerror=()=>t(null),a.readAsDataURL(e)})}document.addEventListener("keydown",e=>{e.key==="Escape"&&B&&(B=!1,je=!0,N())});document.addEventListener("input",e=>{let t=e.target;t.name==="title"&&t.setCustomValidity(""),t.name==="total"&&t.form?.elements.cur&&(t.form.elements.cur.max=t.value||""),t.id==="ct"?(i.set.ct=+t.value,j(),Ct()):t.id==="q"&&(ve=t.value,((n,r)=>{let l=k(n);l&&(l.innerHTML=r)})("#library-items",ht()))});document.addEventListener("submit",async e=>{e.preventDefault();let t=e.target;if(t.id!=="bf"||t.dataset.saving)return;if(!t.elements.title.value.trim()){t.elements.title.setCustomValidity("Informe um t\\xEDtulo."),t.elements.title.reportValidity();return}if(!parent.readTrackCategories.includes(t.elements.cat.value)){t.elements.cat.setCustomValidity("Escolha uma categoria da lista."),t.elements.cat.reportValidity();return}let a={};try{t.elements.publisher&&(a=parent.readTrackBibliography(Object.fromEntries(["publisher","publicationYear","edition","isbn"].map(w=>[w,t.elements[w].value]))))}catch(w){t.querySelector("#registration-status").textContent=w.message;return}let n=parent.records.getItem(le),r=t.elements.pdf?.files[0],l=t.querySelector('[type="submit"]'),u={};if(t.dataset.saving="1",l.disabled=!0,l.textContent="Salvando\\u2026",r){try{u=await pdfReader.prepare(r,V),t.elements.total.value=u.totalPages}catch(w){k("#pdf-info").textContent=w.message,delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}if(!t.isConnected)return}let h=t.dataset.k==="art",b=[...t.querySelectorAll("input[name=src]:checked")].map(w=>w.value),v=w=>t.elements[w].value,M=Math.max(0,+v("total")||0),G=M>0?Math.min(M,Math.max(0,+v("cur")||0)):Math.max(0,+v("cur")||0),m=v("st");M>0&&G>=M?m="done":G>0&&m==="todo"&&(m="doing");let y=null,C=h?null:v("coverMode");if(!h){if(C==="online")y=parent.readTrackOnlineCover(t)?.image||null;else if(C==="custom"){if(y=await da(t.elements.cover.files[0]),!y&&(t.elements.cover.files.length||!i.books.find(w=>w.id===V)?.cover)){k("#cover-feedback").textContent="Escolha uma imagem v\\xE1lida para a capa.",delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}}else if(C==="pdf"){let w=i.books.find(U=>U.id===V),A=r||(w?.pdfData?new File([Uint8Array.from(atob(w.pdfData),U=>U.charCodeAt(0))],w.pdfName||"livro.pdf",{type:"application/pdf"}):null);if(!A){k("#cover-feedback").textContent="Vincule um PDF para usar sua primeira p\\xE1gina.",delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}try{y=await pdfReader.cover(A)}catch{k("#cover-feedback").textContent="N\\xE3o foi poss\\xEDvel gerar a capa desse PDF.",delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}}}if(!t.isConnected)return;let $={...a,title:v("title").trim(),author:h?[...b.map(w=>(i.books.find(A=>A.id===w)||{}).title),v("osrc").trim()].filter(Boolean).join(" + "):v("author").trim(),category:v("cat").trim(),totalPages:M,currentPage:G,startDate:v("sd"),finishDate:v("fd"),status:m};if(h||(C!=="current"&&($.coverMode=C),C==="generated"?$.cover="":y&&($.cover=y),C==="online"&&y?($.coverSource="Open Library",$.coverWork=parent.readTrackOnlineCover(t)?.work||""):(C==="generated"||y)&&($.coverSource="",$.coverWork="")),m==="done"&&!$.finishDate&&($.finishDate=x(Date.now())),m!=="todo"&&!$.startDate&&($.startDate=x(Date.now())),h&&Object.assign($,{kind:"article",sources:b,otherSources:v("osrc").trim(),summary:v("sum").trim()}),!parent.readTrackCategories.includes($.category))return;let L=h?i.articles:i.books,O=V?L.find(w=>w.id===V):null;if(r){Object.assign($,u,{pdfPage:Math.max(1,G)});let w={...O||{id:ge(),cover:""},...$};y&&(w.cover=y);try{await pdfReader.persistBook(w)}catch(A){k("#pdf-info").textContent=A.message,delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}}else O?(Object.assign(O,$),O.pdfKey&&(O.pdfPage=Math.max(1,O.currentPage)),y&&(O.cover=y)):L.push({id:ge(),cover:y,...$});try{await parent.records.setItemAsync(le,JSON.stringify(i))}catch{n?i=parent.validateReadTrack(JSON.parse(n),!1):i={books:[],articles:[],sessions:[],goals:[],set:i.set};let A=t.querySelector("#registration-status");A.textContent="N\\xE3o foi poss\\xEDvel salvar. Verifique o espa\\xE7o dispon\\xEDvel no navegador.",delete t.dataset.saving,l.disabled=!1,l.textContent="Salvar";return}if(X=!1,N(),r&&!window.pdfReader.findPdf(u.pdfKey)?.pdfData){let w=document.createElement("p");w.setAttribute("role","status"),w.className="card",w.textContent="Livro salvo. O PDF excede o espa\\xE7o local dispon\\xEDvel. Ao reabrir o aplicativo, selecione novamente o arquivo.",k("#pg").prepend(w)}});Ue({get S(){return i},set S(e){i=e},get T(){return s},get cur(){return I},get ob(){return K},set ob(e){K=e},get focus(){return B},set focus(e){B=e},set sel(e){ie=e},KEY:le,GT:oe,PER:bt,uid:ge,dk:x,nonnegative:H,activityLevel:Ie,dailyCalendarGoal:ia,clock:Fe,rdMs:Ye,tNew:He,tStart:Pe,tPause:ke,tSave:it,render:N,go:he,save:j,findItem:z,V:Mt,bcard:Me});N()});ca();})();
`;C();C();var se=e=>JSON.stringify(String(e??"")),de=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/([\\`*_\[\]#!|~])/g,"\\$1");function Gt(e,s){let a=String(e||"documento.pdf").split("/").map(encodeURIComponent).join("/").replace(/[!'()*]/g,o=>"%"+o.charCodeAt(0).toString(16));return`[P\xE1gina ${s}](<${a}#page=${s}>)`}function Dt({name:e,items:s=[],metadata:a={}}){let o=a.title||e,t=a.pdfName||e,n=Array.isArray(a.tags)?a.tags:a.category?[a.category]:[],i=["---","title: "+se(o),"author: "+se(a.author),"year: "+se(a.publicationYear),"pdf: "+se(t),"tags: "+JSON.stringify(n.map(String)),"---","","# "+de(o),""],u;for(let l of[...s].sort((p,c)=>p.page-c.page||(p.rects?.[0]?.[1]||0)-(c.rects?.[0]?.[1]||0)||(p.rects?.[0]?.[0]||0)-(c.rects?.[0]?.[0]||0)))l.page!==u&&(u=l.page,i.push("## "+Gt(t,u),"")),i.push(...de(l.text).split(/\r?\n/).map(p=>"> "+p),"","**Cor:** "+de(l.color),""),l.comment&&i.push("**Coment\xE1rio**","",...de(l.comment).split(/\r?\n/).map(p=>"> "+p),"");return i.join(`
`)}var _t=e=>String(e??"").replace(/[\\{}%&#_$^~]/g,s=>({"\\":"\\textbackslash{}","~":"\\textasciitilde{}","^":"\\textasciicircum{}"})[s]||"\\"+s).replace(/[\r\n]+/g," ");function At(e){return e.map(({name:s,metadata:a={}},o)=>{let t={title:a.title||s,author:a.author?.split(/;\s*/).join(" and "),year:a.publicationYear,publisher:a.publisher,edition:a.edition,isbn:a.isbn,pages:a.totalPages,file:a.pdfName||s};return"@book{readtrack"+(o+1)+`,
`+Object.entries(t).filter(([,n])=>n!==void 0&&n!=="").map(([n,i])=>"  "+n+" = {"+_t(i)+"}").join(`,
`)+`
}`}).join(`

`)+`
`}function zt(e){for(let s of e)J(s.name.replace(/\.pdf$/i,"")+" \u2014 destaques.md",Dt(s),"text/markdown;charset=utf-8")}function Tt(e){J("ReadTrack \u2014 refer\xEAncias.bib",At(e),"application/x-bibtex;charset=utf-8")}C();var le="knowledge-os.highlights.v1.";function $e(e,s){return window.records.setItem(le+e,JSON.stringify(s)),s}function jt(){return Array.from(crypto.getRandomValues(new Uint32Array(4)),e=>e.toString(16).padStart(8,"0")).join("")}function te(e){let s=je(JSON.parse(window.records.getItem(le+e)||"[]"));if(!Array.isArray(s))throw Error("Dados locais inv\xE1lidos");if(s.some(a=>!a.id)){for(let a of s)a.id||=jt();$e(e,s)}return s}function yr(e,s){return $e(e,[...te(e),{...s,id:jt()}])}function kr(e,s,a,o){let t=te(e),n=t.findIndex(i=>i.id===s);if(n<0)throw Error("Destaque indispon\xEDvel");return a===null?t.splice(n,1):(a!==void 0&&(t[n].comment=a),o!==void 0&&(t[n].color=o)),$e(e,t)}function Er(e,s){window.records.setItem("knowledge-os.filename."+e,s)}function qt(){return window.records.keys().filter(e=>e.startsWith(le)).map(e=>{let s=e.slice(le.length);return{name:window.records.getItem("knowledge-os.filename."+s)||"PDF "+s,metadata:ae(s,window.records.getItem("knowledge-os.filename."+s)||"documento.pdf",window.records),items:te(s)}}).filter(e=>e.items.length)}var B=e=>document.querySelector(e);window.readTrackHighlights=te;window.readTrackNumbers={clock:Ve,ring:He,percent:Ye,minutes:Ke,goal:We};window.readTrackOnlineCover=Qe;window.readTrackManualTransition=Ae;window.validateReadTrack=Te;window.readTrackBibliography=De;window.validateReadTrackTimer=qe;window.safeReadTrackCover=ze;window.readTrackCover=it;window.readTrackCategories=ot;ke(document);ge(document);he(document);var L=B("#rt-frame");dt(L);var Pt=new Promise(e=>{L.addEventListener("load",()=>{ct(B("#tracker"),B("#startup")),ge(L.contentDocument),he(L.contentDocument),kt(L.contentDocument),ke(L.contentDocument),lt(L.contentDocument),pt(L.contentDocument),ut(L.contentDocument,L.contentWindow.pdfReader),vt(L.contentDocument,L.contentWindow.pdfReader),et(L.contentDocument,L.contentWindow.pdfReader),Xe(L.contentDocument,window.records),yt(L.contentDocument,window.records,L.contentWindow.pdfReader),Oe(L.contentDocument),rt(L.contentDocument,L.contentWindow.pdfReader),mt(L.contentDocument,L.contentWindow.pdfReader),xt(L.contentDocument,L.contentWindow.pdfReader),document.documentElement.dataset.demo&&import("./demo-ZKHTVWS7.js").then(s=>s.showDemoRecap(L.contentDocument,L.contentWindow.pdfReader)),e()},{once:!0}),L.srcdoc=Ct.replace('<script src="src/theme.js"><\/script>',()=>"<script>"+Lt.default+"<\/script>").replace("</head>",()=>"<style>"+Ee.split("/* Dashboard components */")[1].split("/* Shared components */")[0]+St+Ee.split("/* Shared components */")[1]+$t+Ze+"</style></head>").replace("</body>",()=>"<script>"+Mt+"<\/script></body>")});function _(){return L.contentWindow.pdfReader}function eo(e,s){let a=B("#more-wrap"),o=B("#options"),t=B("#more");function n(c){o.hidden=!c,t.setAttribute("aria-expanded",c)}let i=!1;function u(){i=!1,n(!1)}t.onclick=()=>{i=!i,n(i)},a.onpointerenter=c=>{c.pointerType==="mouse"&&n(!0)},a.onpointerleave=()=>{!i&&!a.contains(document.activeElement)&&u()},a.addEventListener("focusout",c=>{a.contains(c.relatedTarget)||u()}),document.addEventListener("pointerdown",c=>{a.contains(c.target)||u()}),document.addEventListener("keydown",c=>{c.key==="Escape"&&!o.hidden&&(u(),t.focus())});for(let c of["#layout","#fit"]){let d=B(c),r="knowledge-os.view."+d.id;try{let m=window.records.getItem(r);Array.from(d.options).some(g=>g.value===m)&&(d.value=m)}catch{}d.onchange=()=>{try{window.records.setItem(r,d.value)}catch{}s(),u()}}B("#full").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{e().notice("Tela cheia indispon\xEDvel neste navegador.")}u()},document.addEventListener("fullscreenchange",()=>B("#full").textContent=document.fullscreenElement?"Sair da tela cheia":"Tela cheia");function l(c){let d=e();try{let r=c?qt():[{name:d.name,items:d.items,metadata:ae(d.id,d.name,window.records)}];r.some(m=>m.items.length)?zt(r):d.notice("Nenhum destaque para exportar.")}catch{d.notice("Falha ao exportar os destaques.")}u()}B("#export").onclick=()=>l(!1),B("#export-all").onclick=()=>l(!0),B("#export-bibtex").onclick=()=>{try{let c=JSON.parse(window.records.getItem("readtrack_v1")||"{}"),d=[...c.books||[],...c.articles||[]].map(r=>({name:r.pdfName||r.title,metadata:r}));d.length?Tt(d):e().notice("Cadastre uma leitura para exportar refer\xEAncias.")}catch{e().notice("N\xE3o foi poss\xEDvel exportar as refer\xEAncias.")}};function p(){let c=e(),d=_();if(!c.id||!d)return;let r=d.status(c.id),m=B("#elapsed");m.hidden=!r.same,m.disabled=r.done,m.dataset.tip=r.same?(r.running?"Pausar":"Continuar")+" \xB7 Tempo lido: "+r.elapsed:"";let g=r.same?(r.running?"\u25CF ":"\u2161 ")+r.phase+" \xB7 "+r.remaining:"";m.textContent!==g&&(m.textContent=g),B("#session").disabled=r.done;let y=r.same?r.running?"Pausar sess\xE3o":"Continuar sess\xE3o":"Iniciar sess\xE3o de leitura";B("#session").textContent!==y&&(B("#session").textContent=y),B("#end-session").hidden=!r.same}B("#session").onclick=async()=>{await Pt;let c=e(),d=_(),r=d.status(c.id);if(r.busy&&!r.same){c.notice("Finalize a sess\xE3o atual no ReadTrack antes de iniciar outra.");return}d.visit(c.id,c.name,c.total,c.page),r.running?d.pause():d.start(c.id),p(),u()},B("#elapsed").onclick=()=>B("#session").click(),B("#end-session").onclick=()=>{_().finish(e().page),p(),u()},B("#dashboard").onclick=async()=>{u(),await Pt,_().dashboard(),B("#tracker").showModal()},B("#back").onclick=()=>{if(!document.querySelector("#reader .paper")){_()?.resumeReader();return}B("#tracker").close(),_()?.focusActive()&&!document.body.classList.contains("reader-focus")&&B("#reader-focus").click()},setInterval(p,500)}export{Z as a,J as b,Ya as c,Ka as d,ht as e,te as f,yr as g,kr as h,Er as i,Pt as j,_ as k,eo as l};
