import{b as He}from"./chunk-VHY3TGG7.js";import{a as Oe,b as Ve}from"./chunk-6GMH6PKM.js";import{a as ze,c as oe,d as me,e as Te,f as Pe,g as je,h as qe,i as Le,j as ie}from"./chunk-DC7B4A7R.js";import{a as Ne,d as Ie,e as Fe,f as Be,g as ge,h as Re}from"./chunk-EB4UETDB.js";import{b as Vt,c as Ht,d as E,e as A}from"./chunk-4X62DC5A.js";var Ct=Vt((br,_t)=>{_t.exports=`// All three documents share the same origin. A custom event covers srcdoc
// updates in this tab; storage events keep other tabs in sync.
(() => {
  const themes=new Map(Object.entries({'all-black':'Preto OLED','midnight-slate':'Ard\xF3sia','warm-sepia':'S\xE9pia','all-white':'Branco'}));
  const aliases={'deep-forest':'midnight-slate','soft-night':'midnight-slate','soft-mist':'all-white','paper-light':'all-white','editorial-sepia':'warm-sepia'};
  window.normalizeReadTrackTheme=value=>themes.has(value)?value:aliases[value]||'all-black';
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
`});E();var Ye=`/* Primitivas compartilhadas pelo painel e pelo leitor. */
/* Controles compactos preservam as dimens\xF5es espec\xEDficas de cada ferramenta. */
:where(button:not([hidden])){display:inline-flex;align-items:center;justify-content:center;text-align:center;vertical-align:middle}
button.ui-button,.recap-actions button{
  display:inline-flex;gap:var(--unit);min-height:var(--control-height);
  padding:var(--unit) var(--space-4);border:var(--hairline) solid var(--rule);
  border-radius:var(--radius-control);background:var(--surface);color:var(--ink);
  font:var(--weight-medium) var(--sm)/1.3 var(--sans);box-shadow:var(--control-shadow);
  transition:background var(--fast),color var(--fast),border-color var(--fast);
}
button.ui-button--primary,.recap-actions button.pri{background:var(--highlight);color:var(--on-action);border-color:var(--highlight)}
button.ui-button--ghost{background:transparent;border-color:transparent}
button.ui-button:hover:not(:disabled),.recap-actions button:hover:not(:disabled){background:var(--raised);color:var(--ink);border-color:var(--secondary)}
button.ui-button:focus-visible,.recap-actions button:focus-visible,:where(input,select,textarea):focus-visible{outline:var(--focus-width) solid var(--brand);outline-offset:var(--focus-width)}
button.ui-button:disabled,.recap-actions button:disabled{color:var(--secondary);background:var(--surface);border-color:var(--rule);cursor:not-allowed}
.ui-button svg,.recap-actions svg{width:var(--lg);height:var(--lg);flex:none}
.ui-card,.card,.settings-card{background-color:var(--surface);color:var(--ink);border-radius:var(--radius-card)}
.ui-list-item,.hi,.setting-row{gap:var(--space-3);align-items:center}
.ui-input,:where(.settings-page,.registration-dialog,.goals,.story-actions) :is(select,textarea,input:not([type=range],[type=checkbox],[type=radio],[type=file],[type=color])){
  background:var(--raised);color:var(--ink);border:var(--hairline) solid var(--rule);border-radius:var(--radius);padding:var(--unit) var(--space-3);font-size:var(--sm);max-width:100%
}
.ui-badge,.badge{display:inline-flex;align-items:center;justify-content:center;padding:var(--space-1) var(--unit);border-radius:var(--radius);background:var(--raised);color:var(--ink);font-size:var(--xs);font-weight:var(--weight-medium)}
.ui-section-header,.section-title,.settings-heading{gap:var(--unit);align-items:center}
.ui-section-header h2,.settings-heading h2{margin:0;font-size:var(--lg);color:var(--ink)}
.ui-section-header p,.settings-heading p{margin:var(--space-1) 0 0;color:var(--secondary);font-size:var(--sm)}
.story-actions,.recap-actions>div,.account-card .row,.book .bi>.row,.goals>.row,.tview>.row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:var(--unit)}
.story-actions{padding-block-start:var(--space-4);margin-block-start:var(--space-4);border-top:var(--hairline) solid var(--rule)}
.story-actions label{display:inline-flex;align-items:center;gap:var(--unit);font-size:var(--sm);color:var(--secondary)}
.settings-page{row-gap:var(--space-8)}
.settings-page .settings-section{display:grid;gap:var(--space-3)}
.settings-card{padding:var(--space-4)}
.settings-card>summary{cursor:pointer;color:var(--ink);font-weight:var(--weight-medium)}
.settings-page>.settings-section .settings-card>form{gap:var(--space-4)}
.settings-card .settings-links,.recap-actions{gap:var(--unit)}
@media(max-width:600px){.ui-button,.recap-actions button{min-height:var(--touch-height)}.story-actions label{flex-wrap:wrap;justify-content:center}}

.recap-dialog .recap-actions{justify-content:center}
`;E();var Y=e=>Number.isFinite(Number(e))?Math.max(0,Number(e)):0;function Ke(e,d=!1){let a=(d?Math.ceil:Math.floor)(Y(e)/1e3);return String(Math.floor(a/60)).padStart(2,"0")+":"+String(a%60).padStart(2,"0")}function Ue(e,d,a=!1){return 565.5*(1-(a?0:Math.min(1,Y(e)/Math.max(1,Y(d)))))}function We(e,d){let a=Y(d);return a?Math.max(0,Math.min(100,Math.round(Y(e)/a*100))):0}var Je=e=>Math.floor(Y(e)/6e4);function Ge(e,d){let a=Y(d),o=Math.max(1e-9,Y(e.target)),t=e.type==="minDay"?Math.floor(a):e.type==="hoursWeek"?Math.floor(a*10+1e-9)/10:a,s=e.manual||a>=o?100:Math.min(99,Math.max(0,Math.round(a/o*100)));return{value:t,percent:s}}E();E();var K=e=>String(e||"").trim().replace(/\s+/g," ").slice(0,160);function _e(e,d=""){let a=K(e);if(!a)throw Error("Digite o t\xEDtulo do livro.");let o=new URL("https://openlibrary.org/search.json");return o.search=new URLSearchParams({title:a,...K(d)?{author:K(d)}:{},fields:"key,title,author_name,cover_i",limit:"12"}).toString(),o.href}function he(e){if(!Number.isSafeInteger(e)||e<1||e>1e9)throw Error("Identificador de capa inv\xE1lido.");return`https://covers.openlibrary.org/b/id/${e}-M.jpg?default=false`}function Qe(e){let d=new Set;return(Array.isArray(e?.docs)?e.docs:[]).flatMap(a=>!a||!Number.isSafeInteger(a.cover_i)||a.cover_i<1||a.cover_i>1e9||d.has(a.cover_i)||typeof a.title!="string"||!a.title.trim()?[]:(d.add(a.cover_i),[{id:a.cover_i,title:K(a.title),author:(Array.isArray(a.author_name)?a.author_name:[]).filter(o=>typeof o=="string").slice(0,3).map(K).join(", "),work:typeof a.key=="string"&&/^\/works\/OL\d+W$/.test(a.key)?a.key:""}])).slice(0,6)}var Z=new WeakMap,X=new Map,Xe=0,Ze=0,et=e=>Z.get(e)||null;async function Kt(e,d,a){let o=_e(e,d),t=X.get(o);if(t&&Date.now()-t.time<6e5)return t.results;if(Date.now()<Ze)throw Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");let s=Math.max(0,Xe-Date.now());s&&await new Promise((c,p)=>{let l=setTimeout(n,s);function n(){a.removeEventListener("abort",r),c()}function r(){clearTimeout(l),p(new DOMException("Cancelado","AbortError"))}a.addEventListener("abort",r,{once:!0})}),a.throwIfAborted(),Xe=Date.now()+1100;let i=await fetch(o,{signal:a,credentials:"omit",referrerPolicy:"no-referrer"});if(i.status===429)throw Ze=Date.now()+6e4,Error("A busca est\xE1 ocupada. Aguarde um minuto e tente novamente.");if(!i.ok)throw Error("N\xE3o foi poss\xEDvel consultar as capas agora. Tente novamente.");let u=Qe(await i.json());return X.set(o,{time:Date.now(),results:u}),X.size>30&&X.delete(X.keys().next().value),u}async function Ut(e,d,a){let o=await fetch(he(e),{signal:d,credentials:"omit",referrerPolicy:"no-referrer"});if(!o.ok)throw Error("Essa capa n\xE3o est\xE1 dispon\xEDvel. Escolha outra.");let t=await o.blob();if(!/^image\/(jpeg|png|webp)$/i.test(t.type)||!t.size||t.size>5*1024*1024)throw Error("A imagem da capa n\xE3o \xE9 v\xE1lida. Escolha outra.");let s=URL.createObjectURL(t),i=new Image;try{if(i.src=s,await i.decode(),d.throwIfAborted(),!i.naturalWidth||!i.naturalHeight||i.naturalWidth*i.naturalHeight>16e6)throw Error("Imagem muito grande. Escolha outra capa.");let u=Math.min(1,360/i.naturalWidth,540/i.naturalHeight),c=a.createElement("canvas");return c.width=Math.max(1,Math.round(i.naturalWidth*u)),c.height=Math.max(1,Math.round(i.naturalHeight*u)),c.getContext("2d").drawImage(i,0,0,c.width,c.height),c.toDataURL("image/webp",.85)}finally{URL.revokeObjectURL(s)}}function tt(e,d){let a=()=>{};function o(){a();let t=e.querySelector('#bf:not([data-k="art"])'),s=t?.querySelector("[data-online-covers]");if(!s)return;let i=t.elements.title,u=t.elements.author,c=t.elements.coverMode,p=s.querySelector("[data-cover-auto]"),l=s.querySelector("[data-cover-search]"),n=s.querySelector("[data-cover-status]"),r=s.querySelector("[data-cover-results]");p.checked=d.getItem("readtrack.covers.auto")!=="false";let m,h,D,M=0,x=!1,w=v=>!x&&t.isConnected&&M===v;function k(){delete t.dataset.onlineCoverPending,clearTimeout(m),clearTimeout(D),h?.abort(),M++,l.disabled=!1,s.removeAttribute("aria-busy")}a=()=>{x=!0,k()};function q(){n.textContent="Sem conex\xE3o. Voc\xEA pode cadastrar o livro sem capa ou escolher uma imagem do dispositivo."}async function b(v,L){k();let N=M;h=new AbortController;let z=h.signal;D=setTimeout(()=>h.abort(),15e3),t.dataset.onlineCoverPending="true",s.setAttribute("aria-busy","true"),n.textContent="Salvando a imagem no dispositivo\u2026";try{let F=await Ut(v.id,z,e);if(!w(N))return;Z.set(t,{image:F,source:"Open Library",work:v.work}),c.value="online",t.querySelector("#cover-upload").hidden=!0;for(let C of r.querySelectorAll("button"))C.setAttribute("aria-pressed",String(C===L));n.textContent="Capa selecionada. Salve o livro para aplicar."}catch(F){w(N)&&(n.textContent=F.name==="AbortError"?"A imagem demorou a responder. Tente novamente.":F.message)}finally{w(N)&&(delete t.dataset.onlineCoverPending,clearTimeout(D),s.removeAttribute("aria-busy"))}}function $(v){r.replaceChildren();let L=v.length;for(let N of v){let z=e.createElement("button");z.type="button",z.className="online-cover-card",z.setAttribute("aria-label","Usar capa de "+N.title+(N.author?" \u2014 "+N.author:"")),z.setAttribute("aria-pressed","false");let F=e.createElement("img");F.alt="Capa de "+N.title,F.loading="lazy",F.crossOrigin="anonymous",F.referrerPolicy="no-referrer",F.src=he(N.id),F.onerror=()=>{!z.isConnected||!t.isConnected||(z.hidden=!0,--L||(n.textContent="As capas encontradas n\xE3o est\xE3o dispon\xEDveis. Tente outro t\xEDtulo ou escolha uma imagem."))};let C=e.createElement("strong");C.textContent=N.title;let g=e.createElement("small");g.textContent=N.author||"Autor n\xE3o informado",z.append(F,C,g),z.onclick=()=>b(N,z),r.append(z)}n.textContent=v.length?"Escolha a capa da sua edi\xE7\xE3o.":"Nenhuma capa encontrada. Confira o t\xEDtulo e o autor ou escolha uma imagem do dispositivo."}async function y(v=!1){if(k(),!t.isConnected||!v&&(!p.checked||c.value!=="online"))return;if(K(i.value).length<(v?1:3)){n.textContent="Digite o t\xEDtulo para buscar uma capa.";return}if(!navigator.onLine)return q();let L=M;h=new AbortController,D=setTimeout(()=>h.abort(),15e3);let N=h.signal;l.disabled=!0,s.setAttribute("aria-busy","true"),n.textContent="Buscando capas na Open Library\u2026";try{let z=await Kt(i.value,u.value,N);w(L)&&$(z)}catch(z){w(L)&&(n.textContent=z.name==="AbortError"?"A busca demorou a responder. Tente novamente.":z instanceof TypeError?"N\xE3o foi poss\xEDvel consultar as capas. Confira a conex\xE3o e tente novamente.":z.message)}finally{w(L)&&(clearTimeout(D),l.disabled=!1,s.removeAttribute("aria-busy"))}}function P(){k(),Z.delete(t),r.replaceChildren(),n.textContent="",p.checked&&c.value==="online"&&K(i.value).length>=3&&(m=setTimeout(()=>y(),1100))}t.addEventListener("input",v=>{(v.target===i||v.target===u)&&P()}),c.addEventListener("change",()=>{k(),c.value==="online"?P():(r.replaceChildren(),n.textContent="",Z.delete(t))}),p.onchange=()=>{d.setItem("readtrack.covers.auto",String(p.checked)),p.checked?Z.has(t)||P():(k(),n.textContent="Busca autom\xE1tica desativada. Use Buscar quando quiser.")},l.onclick=()=>y(!0),t.addEventListener("submit",v=>{t.dataset.onlineCoverPending&&(v.preventDefault(),v.stopImmediatePropagation(),n.textContent="Aguarde a imagem terminar de carregar antes de salvar.")},!0),c.value==="online"&&P()}e.addEventListener("readtrack:render",o),o()}var at=`/* Reading settings, focus tools and the physical shelf share one quiet visual language. */
:root[data-surface-style=glass]{--glass-panel:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);--glass-edge:color-mix(in srgb,var(--ink) 12%,transparent)}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv){background:var(--glass-panel);border-color:var(--glass-edge);backdrop-filter:blur(22px) saturate(1.05);-webkit-backdrop-filter:blur(22px) saturate(1.05);box-shadow:0 12px 40px #0000000e}
.library-toolbar{display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;margin-bottom:var(--space-4)}.library-view-switch{display:flex;gap:var(--space-1);padding:var(--space-1);background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:var(--radius-control)}.library-view-switch button{border:0;box-shadow:none;background:transparent;padding:var(--unit) var(--space-3);font-size:var(--xs);white-space:nowrap}.library-view-switch [aria-pressed=true]{background:var(--surface);box-shadow:0 1px 6px #0001;color:var(--ink)}.library-search{display:flex;align-items:center;flex:1;min-width:200px;gap:var(--unit);padding:var(--unit) var(--space-3);background:color-mix(in srgb,var(--surface) 75%,transparent);border:1px solid var(--rule);border-radius:var(--radius-control)}.library-search svg{width:16px;height:16px;flex:none;color:var(--secondary)}.library-search #q{width:100%;min-width:0;border:0;padding:0;background:transparent;box-shadow:none;font-size:var(--xs)}.library-search:focus-within{outline:2px solid var(--brand);outline-offset:2px}.library-search #q:focus{outline:none}.library-add{font-size:var(--xs)}.library-filters{display:flex;align-items:center;gap:var(--space-3);flex-wrap:wrap;margin-bottom:var(--space-6)}.library-filters .tabs{margin:0;flex:1}.library-filters select{font-size:var(--xs);max-width:180px;min-height:36px}.shelf-room{--shelf-wall:light-dark(#faf6ef,#181c22);--shelf-wood:light-dark(#e8dfcd,#37382f);border-radius:24px;padding:var(--space-6) var(--space-6) var(--space-8);background:var(--shelf-wall);border:1px solid var(--rule);box-shadow:inset 0 2px 12px #00000008;min-width:0}html[data-surface-style=glass] .shelf-room{background:color-mix(in srgb,var(--shelf-wall) var(--workspace-alpha),transparent);border-color:var(--glass-edge);backdrop-filter:blur(22px)}.book-shelf{min-width:0;margin:0 0 var(--space-8)}.book-shelf:last-child{margin-bottom:0}.shelf-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);margin-bottom:var(--space-4)}.shelf-heading h3{font-size:var(--xs);font-weight:500;color:var(--secondary);margin:0}.shelf-heading>span{font-size:11px;color:var(--secondary)}#pg .shelf-more{display:inline-flex;align-items:center;gap:var(--space-1);border:0;background:transparent;box-shadow:none;font-size:10px;min-height:28px;padding:var(--space-1) 0}.shelf-more svg{width:12px;height:12px}.shelf-track{display:flex;align-items:flex-end;gap:clamp(16px,3vw,40px);padding:var(--unit) var(--space-4) var(--space-4);overflow-x:auto;scrollbar-width:thin;scroll-snap-type:x proximity;background:linear-gradient(180deg,transparent calc(100% - 13px),color-mix(in srgb,var(--shelf-wood) 80%,white) calc(100% - 13px),var(--shelf-wood) calc(100% - 5px),color-mix(in srgb,var(--shelf-wood) 80%,black) 100%);box-shadow:0 12px 12px -9px #0003;border-radius:0 0 3px 3px;min-height:158px}#pg .shelf-track .shelf-book{position:relative;display:block;flex:0 0 clamp(72px,8vw,96px);width:clamp(72px,8vw,96px);padding:0;margin:0;border:0;border-radius:3px;background:transparent;box-shadow:none;scroll-snap-align:start;transition:transform 180ms ease}.shelf-book .cov{display:block;width:100%;height:auto;aspect-ratio:2/3;margin:0;border-radius:3px;overflow:hidden;box-shadow:2px 3px 6px #0004,-1px 0 2px #fff2}.shelf-book .cov img{display:block;object-fit:cover;width:100%;height:100%;margin:0}.shelf-book .generated-cover{display:grid;place-items:center}.shelf-book .generated-cover>span{display:grid;place-items:center;width:100%;height:100%}.shelf-book .generated-cover svg{width:36%;height:36%;stroke-width:1.25}#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:translateY(-5px)}
#study-dialog.reader-settings-mode{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);padding:var(--space-6);border:1px solid var(--rule);border-radius:28px;color:var(--ink)}#study-dialog.reader-settings-mode #study-heading{font-size:var(--base);margin:var(--unit) 0 var(--space-6);font-weight:500}#study-close{float:right}#study-dialog.reader-settings-mode #study-close{border:0;background:transparent;box-shadow:none;padding:6px var(--unit);font-size:var(--xs)}#pdf-settings{gap:var(--space-4)}.reader-preview-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--space-4);padding:20px;background:var(--ground);border:1px solid var(--rule);border-radius:22px;min-height:160px;overflow:hidden}.reader-preview-card canvas{display:block;width:auto;height:160px;max-width:100%;object-fit:contain;filter:url(#page-tones);border-radius:4px}.reader-preview-card canvas[hidden]{display:none}.reader-preview-card p{font-size:11px;line-height:1.5;color:var(--secondary);text-align:center;margin:0;max-width:100%;overflow-wrap:anywhere}.reader-theme-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-3);border:0;padding:0;margin:0}.reader-theme-presets legend{font-size:var(--xs);color:var(--secondary);padding:0 0 var(--space-3)}.reader-theme-presets button{display:flex;flex-direction:column;gap:var(--unit);align-items:center;padding:var(--space-3) var(--unit);border:1px solid transparent;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:var(--radius-card);font-size:var(--xs)}.reader-theme-presets svg{width:18px;height:18px;stroke-width:1.5}.reader-theme-presets [aria-pressed=true]{border-color:var(--brand)}.reader-settings-card{display:grid;gap:var(--space-3);padding:var(--space-4);background:color-mix(in srgb,var(--ground) 65%,transparent);border:1px solid var(--rule);border-radius:20px}.reader-settings-card label{color:var(--secondary);font-size:var(--xs)}.reader-settings-zoom{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);font-size:var(--xs)}.reader-settings-zoom>div{display:flex;align-items:center;gap:var(--unit)}.reader-settings-zoom button{display:grid;place-items:center;box-shadow:none;background:transparent;border:0;padding:var(--unit)}.reader-settings-zoom svg{width:16px;height:16px}.reader-settings-zoom output{font-size:var(--sm);font-variant-numeric:tabular-nums;min-width:42px;text-align:center}.reader-settings-advanced>summary{font-size:var(--xs);color:var(--secondary);cursor:pointer;padding:var(--unit)}.reader-settings-advanced .reader-settings-card{margin-top:var(--unit)}.reader-environment-link{display:flex;align-items:center;justify-content:center;gap:var(--unit);font-size:var(--xs);background:transparent;box-shadow:none;border:0;padding:var(--space-3)}.reader-environment-link svg{width:16px;height:16px}.reader-settings-mode #study-tools[hidden],.reader-settings-mode #results:empty{display:none!important}
#focus-dock{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:var(--unit);position:fixed;left:12px;right:auto;top:50%;transform:translateY(-50%);width:56px;height:auto;max-height:calc(100dvh - 24px);padding:var(--unit);border:1px solid var(--rule);border-radius:999px;background:var(--surface);box-shadow:0 8px 24px #0002;z-index:16}#focus-dock[hidden]{display:none}html[data-surface-style=glass] #focus-dock{background:var(--glass-panel);backdrop-filter:blur(22px);border-color:var(--glass-edge)}#focus-tools{box-sizing:border-box;display:flex;flex-direction:column;gap:var(--space-1);max-height:calc(100dvh - 88px);max-width:none;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;backdrop-filter:none;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;transform:none}#focus-tools button{display:grid;place-items:center;flex:none;min-width:36px;min-height:36px;width:36px;height:36px;padding:var(--unit);border:0;border-radius:50%;box-shadow:none;background:color-mix(in srgb,var(--ink) 5%,transparent)}#focus-tools button:hover{background:color-mix(in srgb,var(--ink) 12%,transparent)}#focus-tools svg{width:18px;height:18px;stroke-width:1.5}#focus-handle{position:static;display:grid;place-items:center;transform:none;inset:auto;flex:none;width:36px;height:36px;min-height:36px;padding:var(--unit);background:color-mix(in srgb,var(--ink) 14%,transparent);color:var(--ink);box-shadow:inset 0 1px 2px #fff2;border:0;border-radius:50%}#focus-handle svg{width:18px;height:18px;stroke-width:1.5}#focus-dock.retracted{width:56px;height:56px;padding:var(--unit)}#focus-dock.retracted #focus-tools{display:none;transform:none;opacity:0}#focus-dock.retracted #focus-handle svg{transform:rotate(180deg)}#focus-dock[data-position=side]{left:auto;right:12px;top:50%;transform:translateY(-50%);padding:var(--unit)}#focus-dock[data-position=side] #focus-handle{position:static;inset:auto;transform:none;width:36px;height:36px}#focus-dock[data-position=side].retracted{width:56px;height:56px}#focus-dock[data-position=left]{left:12px;right:auto}#focus-dock[data-position=top]{left:50%;right:auto;top:12px;transform:translateX(-50%);flex-direction:row;width:auto;max-width:calc(100vw - 24px);padding:var(--unit)}#focus-dock[data-position=top] #focus-tools{flex-direction:row;max-height:none;max-width:calc(100vw - 88px);overflow-x:auto;overflow-y:hidden}#focus-dock[data-position=top].retracted{width:56px;height:56px}.reader-focus:has(#focus-dock[data-position=left]) #reader{padding:var(--space-4) var(--space-4) var(--space-4) 80px}.reader-focus:has(#focus-dock[data-position=side]) #reader{padding:var(--space-4) 80px var(--space-4) var(--space-4)}.reader-focus:has(#focus-dock[data-position=top]) #reader{padding:80px var(--space-4) var(--space-4)}.reader-focus aside:not([hidden]){top:16px;bottom:16px;width:min(336px,calc(100vw - 104px));border-radius:20px}.reader-focus:has(#focus-dock[data-position=side]) aside{right:80px}.reader-focus #study-dialog .reader-settings-card header{display:flex}
@media(max-width:600px){.library-toolbar{gap:var(--unit)}.library-view-switch{flex:none}.library-view-switch button{font-size:11px;padding:var(--unit)}.library-search{order:3;flex-basis:100%}.library-add{margin-left:auto}.library-add+.library-add{margin-left:0}.library-filters{gap:var(--unit)}.library-filters .tabs{flex-basis:100%}.library-filters select{flex:1;min-width:0;max-width:none}.shelf-room{padding:var(--space-4) var(--space-3) var(--space-6)}.shelf-track{gap:20px;padding-inline:var(--space-3);min-height:132px}.book-shelf{margin-bottom:var(--space-6)}.shelf-book .cov{aspect-ratio:2/3}#study-dialog.reader-settings-mode{padding:var(--space-4);border-radius:24px}.reader-preview-card{padding:var(--space-4)}.reader-preview-card canvas{height:140px}}
@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book,#focus-tools{transition:none}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#nv,.shelf-room,#focus-dock){background:var(--surface)}}
.reader-focus #find-bar{position:fixed;top:16px;left:88px;right:16px;width:auto;max-width:600px;border-radius:20px;padding:var(--space-3);background:var(--surface)}.reader-focus:has(#focus-dock[data-position=side]) #find-bar{left:16px;right:88px}.reader-focus:has(#focus-dock[data-position=top]) #find-bar{top:88px;left:16px;right:16px}html[data-surface-style=glass] .reader-focus #find-bar{background:var(--glass-panel);backdrop-filter:blur(22px)}
.shelf-track{--shelf-columns:6;--shelf-gap:32px;display:grid;grid-auto-flow:column;grid-template-columns:repeat(var(--shelf-columns),minmax(0,1fr));grid-auto-columns:calc((100% - (var(--shelf-columns) - 1)*var(--shelf-gap))/var(--shelf-columns));gap:var(--shelf-gap)}#pg .shelf-track .shelf-book{width:100%;max-width:96px;min-width:0;justify-self:center}.library-filters .tabs button{border:0;box-shadow:none;background:transparent;font-size:var(--xs);padding:var(--unit) var(--space-3)}.library-filters .tabs .on{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink)}.library-toolbar .library-add{box-shadow:none;border:1px solid var(--rule);background:transparent}body:not(.nt):has(#library-items) #nv{border-right:1px dashed var(--rule);border-radius:24px 0 0 24px}@media(max-width:600px){.shelf-track{--shelf-columns:3;--shelf-gap:20px}}
.reader-preview-card{gap:var(--space-3);padding:var(--space-4)}.reader-preview-card canvas{width:100%;height:auto;max-height:160px;object-fit:contain}#pdf-settings .reader-settings-card{gap:var(--unit)}#pdf-settings .reader-settings-card>label{margin:0;font-size:var(--xs)}#pdf-settings .reader-settings-card>select{margin:0;min-height:36px;font-size:var(--xs);padding:var(--unit) var(--space-3)}#study-dialog.reader-settings-mode #study-heading{margin-bottom:var(--space-4)}
.reader-header{position:relative;z-index:var(--z-bar);overflow:visible}
.reader-focus #find-bar{z-index:var(--z-menu)}#focus-dock:is([data-position=left],[data-position=side]){top:max(12px,calc((100dvh - 624px)/2));transform:none}#focus-dock{overflow:hidden}@media(max-width:600px){.reader-focus #find-bar{left:12px;right:12px;max-width:none;padding:var(--unit);gap:var(--space-1)}.reader-focus #find-query{min-width:0;flex:1}.reader-focus #find-count{font-size:11px;white-space:nowrap}}
.library-persistence{display:block;font-size:var(--xs);line-height:1.5;margin:0 0 var(--space-4)}.library-persistence:empty{display:none}html[data-motion=off] #focus-dock,html[data-motion=off] #focus-tools,html[data-motion=off] .shelf-book{transition:none!important}html[data-motion=off] #pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}@media(prefers-reduced-motion:reduce){#pg .shelf-track .shelf-book:is(:hover,:focus-visible){transform:none}}

.touch-highlight{position:fixed;z-index:200;bottom:max(24px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:var(--space-3) 20px;border-radius:24px;background:var(--highlight);color:var(--on-action,#fff);box-shadow:0 4px 24px #0003} .touch-highlight[hidden]{display:none}
@media(max-width:480px){#focus-dock[data-position="top"]{max-width:calc(100vw - 16px)}#focus-tools{max-height:calc(100dvh - 96px);overflow:auto} .textLayer{touch-action:pan-x pan-y;user-select:text;-webkit-user-select:text}}

.demo-banner{position:fixed;z-index:9999;bottom:8px;left:50%;transform:translateX(-50%);border-radius:var(--radius-card);padding:var(--unit) var(--space-4);background:#18191dee;color:#fff;font:12px system-ui;max-width:90vw;text-align:center}

.demo-recap{margin-block:var(--space-6);display:grid;justify-items:center;gap:var(--space-4);text-align:center}.demo-recap canvas{max-width:100%;width:270px;height:auto;border-radius:var(--radius-card)}.settings-advanced>summary{padding:var(--space-4) 0;cursor:pointer;font-weight:500}.settings-advanced[open]>summary{margin-bottom:var(--unit)}

@keyframes focus-tools-enter{from{opacity:.8}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) #focus-dock:not(.retracted) #focus-tools{animation:focus-tools-enter 140ms var(--ease)}}
`;E();function rt(e,d){let a=e.createElement("dialog");a.className="manual-reading-dialog",a.setAttribute("aria-labelledby","manual-reading-title"),a.innerHTML=`<form><header class="manual-reading-heading"><div><h2 id="manual-reading-title">Registrar leitura</h2><p class="manual-reading-book"></p></div><button type="button" data-manual-close aria-label="Fechar registro de leitura">${A.close}</button></header><div class="manual-reading-fields"><label for="manual-reading-date">Data da leitura<input id="manual-reading-date" name="date" type="date" min="1970-01-01" required></label><div class="manual-reading-quantities"><label for="manual-reading-pages">P\xE1ginas lidas<input id="manual-reading-pages" name="pages" type="number" min="0" max="1000000" step="1" placeholder="0" inputmode="numeric"></label><label for="manual-reading-minutes">Tempo em minutos<input id="manual-reading-minutes" name="minutes" type="number" min="0" max="1440" step="1" placeholder="0" inputmode="numeric"></label></div><p class="manual-reading-hint">Informe p\xE1ginas ou tempo. A leitura entra nos seus totais, sem contar como Pomodoro.</p><details class="manual-reading-position"><summary>Atualizar p\xE1gina do livro (opcional)</summary><label for="manual-reading-position">P\xE1gina atual<input id="manual-reading-position" name="position" type="number" min="0" max="1000000" step="1" inputmode="numeric"></label><p class="manual-reading-hint">Deixe em branco para manter a posi\xE7\xE3o atual. Editar um registro antigo n\xE3o altera a posi\xE7\xE3o automaticamente.</p></details></div><section class="manual-reading-delete" hidden><p>Excluir este registro de leitura?</p><p class="manual-reading-hint">As p\xE1ginas e o tempo sair\xE3o dos totais. A posi\xE7\xE3o do livro ser\xE1 mantida.</p><div><button type="button" data-manual-keep>Manter registro</button><button type="button" class="button-destructive" data-manual-confirm-delete>Excluir registro</button></div></section><p class="manual-reading-error" role="alert"></p><footer class="manual-reading-actions"><button type="button" data-manual-delete class="button-destructive" hidden>Excluir</button><div><button type="button" data-manual-close>Cancelar</button><button type="submit" class="pri">Salvar leitura</button></div></footer></form>`,e.body.append(a);let o=a.querySelector("form"),t=a.querySelector(".manual-reading-error"),s=a.querySelector(".manual-reading-fields"),i=a.querySelector(".manual-reading-actions"),u=a.querySelector(".manual-reading-delete"),c=o.elements.date,p=o.elements.pages,l=o.elements.minutes,n=o.elements.position,r,m,h,D=!1,M=new Map,x=b=>b?.message||"N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente.";function w(b){D=b,o.setAttribute("aria-busy",String(b));for(let $ of o.querySelectorAll("button,input"))b?(M.set($,$.disabled),$.disabled=!0):$.disabled=M.get($)||!1;b||M.clear()}function k(b){s.hidden=i.hidden=b,u.hidden=!b,t.textContent="",a.querySelector(b?"[data-manual-confirm-delete]":"[data-manual-delete]").focus()}e.addEventListener("click",b=>{let $=b.target.closest("[data-manual-reading],[data-manual-edit]");if(!$||e.querySelector("dialog[open]"))return;let y;try{y=d.manualReadingSnapshot($.dataset.bookId,$.dataset.manualEdit)}catch(P){let v=$.parentElement.querySelector("[data-manual-open-error]");v||(v=e.createElement("p"),v.dataset.manualOpenError="",v.setAttribute("role","alert"),$.after(v)),v.textContent=x(P);return}h=$,r=y.book.id,m=y.session?.id||null,o.reset(),t.textContent="",s.hidden=i.hidden=!1,u.hidden=!0,a.querySelector("#manual-reading-title").textContent=m?"Editar leitura":"Registrar leitura",a.querySelector(".manual-reading-book").textContent=y.book.title,c.max=me(),c.value=y.session?.manualDate||me(),p.value=y.session?y.session.pagesRead:"",l.value=y.session?Math.round(y.session.duration/6e4):"",n.value="",n.max=y.book.totalPages||1e6,n.placeholder=String(y.book.currentPage),n.disabled=!y.book.exists,a.querySelector(".manual-reading-position").hidden=!y.book.exists,a.querySelector(".manual-reading-position").open=!1,a.querySelector("[data-manual-delete]").hidden=!m,a.showModal(),c.focus()});async function q(b=!1){if(D||!b&&!o.reportValidity())return;let $={date:c.value,pages:p.value,minutes:l.value,position:n.value};t.textContent="",w(!0);try{b?await d.removeManualReading(m):await d.saveManualReading(r,$,m),a.close()}catch(y){t.textContent=x(y)}finally{w(!1)}}o.addEventListener("submit",b=>{b.preventDefault(),q()}),a.addEventListener("click",b=>{D||(b.target.closest("[data-manual-close]")&&a.close(),b.target.closest("[data-manual-delete]")&&k(!0),b.target.closest("[data-manual-keep]")&&k(!1),b.target.closest("[data-manual-confirm-delete]")&&q(!0))}),a.addEventListener("cancel",b=>{D&&b.preventDefault()}),a.addEventListener("close",()=>{let b=[...e.querySelectorAll("[data-manual-edit],[data-manual-reading]")];((m?b.find(y=>y.dataset.manualEdit===m):b.find(y=>y.dataset.bookId===r))||(h?.isConnected?h:null)||e.querySelector("#session-history summary"))?.focus({preventScroll:!0})}),a.addEventListener("keydown",b=>{if(b.key!=="Tab")return;let $=[...o.querySelectorAll("button,input,summary")].filter(v=>!v.disabled&&v.getClientRects().length),y=$[0],P=$.at(-1);b.shiftKey&&e.activeElement===y?(b.preventDefault(),P.focus()):!b.shiftKey&&e.activeElement===P&&(b.preventDefault(),y.focus())})}E();E();E();function ot(e,d=0){let a=Math.max(0,Number(e)||0),o=Math.max(0,Number(d)||0);if(!a&&!o)return 0;let t=a/6e4;return t<15?1:t<30?2:t<60?3:t<120?4:5}var W=["Sem leitura","Menos de 15 min","15\u201329 min","30\u201359 min","60\u2013119 min","120 min ou mais"];var R=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,it=e=>Number.isFinite(Number(e))&&Number(e)>0?Number(e):0;function ne(e,d,a=new Date){if(!Number.isInteger(d)||d<1900||d>a.getFullYear())throw Error("Ano inv\xE1lido.");let o=new Date(d,0,1),t=new Date(d+1,0,1),s={},i=new Set,u=0,c=0;for(let l of e||[]){let n=Number(l.startTime);if(!Number.isFinite(n)||n<+o||n>=+t||n>+a||l.id&&i.has(l.id))continue;l.id&&i.add(l.id);let r=Math.floor(it(l.pagesRead)),m=it(l.duration);if(!r&&!m)continue;let h=R(new Date(n)),D=s[h]||(s[h]={pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0});D.pages+=r,D.duration+=m,D.sessions++,l.source!=="manual"&&D.pomodoroSessions++,u+=r,c+=m}for(let l of Object.values(s))l.level=ot(l.duration,l.pages);let p=[];for(let l=new Date(o);l<t;l.setDate(l.getDate()+1)){let n=R(l);p.push({date:n,future:l>a,...s[n]||{pages:0,duration:0,sessions:0,pomodoroSessions:0,level:0}})}return{year:d,days:p,pages:u,duration:c,activeDays:Object.keys(s).length,offset:(o.getDay()+6)%7,weeks:Math.ceil(((o.getDay()+6)%7+p.length)/7)}}function nt(e,d){let a=e.defaultView,o=new Date,t=R(o),s=t,i=(n,r,m)=>{let h=e.createElement(n);return r!==void 0&&(h.textContent=r),m&&(h.className=m),h},u=n=>{let r=Math.floor(n/6e4);return r>=60?`${Math.floor(r/60)}h ${String(r%60).padStart(2,"0")}min`:`${r} min`};function c(){let n=new Date,r=R(n),m=e.querySelector("[data-overview-block=date]");m&&m.dataset.date!==r&&(m.dataset.date=r,m.replaceChildren(i("span",n.toLocaleDateString("pt-BR",{weekday:"long"}),"widget-label"),i("strong",String(n.getDate()).padStart(2,"0"),"widget-number"),i("span",n.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),"widget-label")));let h=e.querySelector("[data-overview-block=clock]");if(h){if(!h.children.length){let x=i("span",void 0,"widget-clock-icon");x.innerHTML=A.read,h.append(i("span","Hor\xE1rio local","widget-label"),i("time","","widget-number"),x)}let D=n.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),M=h.querySelector("time");M.textContent!==D&&(M.textContent=D),M.dateTime=n.toISOString()}r!==s&&(s=r,p())}function p(n){let r=e.querySelector("[data-overview-block=calendar]");if(!r)return;let m=new Date,h=o.getFullYear(),D=o.getMonth(),M=h<=m.getFullYear()?ne(d.monthlyShareSnapshot().sessions,h,m):{days:[]},x=new Map(M.days.map(C=>[C.date,C])),w=new Date(h,D+1,0).getDate(),k=(new Date(h,D,1).getDay()+6)%7;r.replaceChildren();let q=i("div",void 0,"widget-calendar-heading"),b=i("h2",o.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}));b.setAttribute("aria-live","polite");function $(C){o=new Date(h,D+C,1),t=R(o),p(t)}for(let[C,g,f]of[["left","M\xEAs anterior",-1],["right","Pr\xF3ximo m\xEAs",1]]){let S=i("button");S.type="button",S.innerHTML=A[C],S.setAttribute("aria-label",g),S.dataset.widgetMonth=String(f),S.onclick=()=>$(f),f<0?q.append(S,b):q.append(S)}r.append(q);let y=i("div",void 0,"widget-month-grid");y.setAttribute("role","group"),y.setAttribute("aria-label","Dias de "+b.textContent);for(let C of["S","T","Q","Q","S","S","D"]){let g=i("span",C);g.setAttribute("aria-hidden","true"),y.append(g)}for(let C=0;C<k;C++)y.append(i("span"));t.startsWith(`${h}-${String(D+1).padStart(2,"0")}-`)||(t=R(new Date(h,D,1)));let P=i("p",void 0,"widget-month-detail");P.setAttribute("role","status");let v=[];function L(C,g=!1){t=C;let f=x.get(C)||{pages:0,duration:0,sessions:0},S=new Date(C+"T12:00");P.textContent=S.toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${f.pages} p\xE1ginas \xB7 ${Math.floor(f.duration/6e4)} min \xB7 ${f.sessions} sess\xF5es`;for(let T of v)T.tabIndex=T.dataset.date===C?0:-1,T.setAttribute("aria-pressed",String(T.dataset.date===C));g&&v.find(T=>T.dataset.date===C)?.focus({preventScroll:!0})}for(let C=1;C<=w;C++){let g=new Date(h,D,C),f=R(g),S=x.get(f)||{pages:0,duration:0,sessions:0,level:0},T=i("button",C,"widget-month-day l"+S.level);T.type="button",T.dataset.date=f,T.setAttribute("aria-label",g.toLocaleDateString("pt-BR")+`, ${S.pages} p\xE1ginas, ${Math.floor(S.duration/6e4)} minutos, ${S.sessions} sess\xF5es`),f===R(m)&&T.setAttribute("aria-current","date"),g>m&&(T.dataset.future="true"),T.dataset.tipHeading=g.toLocaleDateString("pt-BR"),T.dataset.tip=`${S.pages} p\xE1ginas \xB7 ${Math.floor(S.duration/6e4)} min \xB7 ${S.pomodoroSessions||0} sess\xF5es de Pomodoro`,T.onclick=()=>L(f),T.onkeydown=j=>{let O={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};if(j.key==="PageUp"||j.key==="PageDown"){j.preventDefault(),$(j.key==="PageUp"?-1:1);return}let H=C;if(j.key in O)H+=O[j.key];else if(j.key==="Home")H=C-(C-1+k)%7;else if(j.key==="End")H=C+6-(C-1+k)%7;else return;j.preventDefault();let U=new Date(h,D,H);U.getMonth()!==D?(o=new Date(U.getFullYear(),U.getMonth(),1),t=R(U),p(t)):L(R(U),!0)},v.push(T),y.append(T)}r.append(y);let N=i("div",void 0,"widget-calendar-footer"),z=i("div",void 0,"activity-legend");z.setAttribute("aria-label","Escala de leitura");for(let C=0;C<W.length;C++){let g=i("i",void 0,"level-"+C);g.dataset.tip=W[C],g.setAttribute("aria-label",W[C]),z.append(g)}let F=i("button","Hoje");F.type="button",F.dataset.widgetToday="",F.onclick=()=>{o=new Date,t=R(o),p(t)},N.append(z,F),r.append(N,P),L(t,!!n)}function l(){let n=e.querySelector(".reading-share-menu,.library-share");n&&e.querySelector("#hd")?.append(n),c(),p();let r=e.querySelector("[data-overview-block=time]");if(r){let m=Date.now(),h=d.monthlyShareSnapshot().sessions.reduce((D,M)=>{let x=Number(M.startTime),w=Number(M.duration);return D+(Number.isFinite(x)&&x<=m&&Number.isFinite(w)&&w>0?w:0)},0);r.replaceChildren(i("span","Tempo de leitura","widget-label"),i("strong",u(h),"widget-number"),i("span","Acumulado na biblioteca","widget-label"))}}e.addEventListener("readtrack:render",l),e.defaultView.addEventListener("readtrack-workspace",()=>{c()}),e.addEventListener("click",n=>{n.target.closest(".reading-share-menu")||e.querySelectorAll(".reading-share-menu[open]").forEach(r=>r.open=!1)}),e.addEventListener("keydown",n=>{if(n.key==="Escape"){let r=e.querySelector(".reading-share-menu[open]");r&&(r.open=!1,r.querySelector("summary").focus())}}),a.setInterval(c,3e4),e.addEventListener("visibilitychange",()=>{e.hidden||c()}),l()}E();var st=["Direito","Psicologia","Filosofia","Hist\xF3ria","Ci\xEAncias","Sa\xFAde","Biologia e natureza","Tecnologia","Matem\xE1tica e estat\xEDstica","Neg\xF3cios e gest\xE3o","Economia e finan\xE7as","Marketing e comunica\xE7\xE3o","Educa\xE7\xE3o e concursos","Literatura e fic\xE7\xE3o","Arte e design","Poesia","Religi\xE3o e espiritualidade","Biografias","Geografia e viagens","Idiomas","Engenharia e arquitetura","M\xFAsica","Esportes","Culin\xE1ria","Desenvolvimento pessoal","Outros"];E();E();function ee(e){return A[e]||""}document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=ee(e.dataset.icon));var Jt=[[/direito|jurid|legisl|constituc/,"scale",215],[/psicolog|neuro|comportament/,"brain",285],[/filosof|etica|logica/,"compass",245],[/historia|arqueolog/,"landmark",30],[/ciencia|quimica|fisica|pesquisa/,"flask",185],[/medicina|saude|enferm|nutri/,"heart",350],[/biolog|natureza|ecolog|ambient/,"leaf",140],[/tecnolog|program|informat|comput/,"code",210],[/matemat|estatistica|calculo/,"sigma",235],[/negocio|administr|gestao|empreend/,"briefcase",195],[/financ|econom|invest/,"coins",155],[/marketing|publicidade|comunic/,"megaphone",15],[/educa|pedagog|estud|concurso/,"graduation",200],[/literatura|romance|ficcao|fantasia/,"feather",320],[/arte|design|pintura/,"palette",275],[/poesia|poema/,"flower",335],[/relig|espirit|teolog/,"sparkles",45],[/biografia|memoria/,"person",25],[/geograf|viagem|turismo/,"globe",175],[/idioma|lingua|ingles|portugues/,"languages",220],[/engenharia|arquitet|construc/,"ruler",35],[/musica|musical/,"music",260],[/esporte|exercicio|fitness/,"activity",125],[/culinaria|gastronom|receita/,"chef",20],[/autoajuda|desenvolvimento pessoal|habito/,"sprout",160]];function dt(e){let d=String(e.category||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),a=Jt.find(([s])=>s.test(d)),o=0;for(let s of String(e.id||e.title||""))o=o*31+s.charCodeAt(0)>>>0;let t=["book","bookmark-cover","layers","library-cover","notebook"];return{symbol:ee(e.kind==="article"?"file":a?.[1]||t[o%t.length]),hue:((a?.[2]??o%360)+(o%3-1)*8+360)%360}}E();function fe(e){let d=0;function a(t){let s=t.closest(".number-control");if(!s)return;let i=t.valueAsNumber,u=t.min===""?NaN:Number(t.min),c=t.max===""?NaN:Number(t.max),p=(t.step.split(".")[1]||"").length,l=Math.min(18,Math.max(4,t.value.length,Number.isFinite(u)?String(u).length:0,Number.isFinite(c)?String(c).length+(p?p+1:0):0));s.style.getPropertyValue("--number-digits")!==String(l)&&s.style.setProperty("--number-digits",l);for(let n of s.querySelectorAll("[data-direction]")){let r=t.matches(":disabled")||t.readOnly||Number.isFinite(i)&&(+n.dataset.direction>0?Number.isFinite(c)&&i>=c:Number.isFinite(u)&&i<=u);n.disabled!==r&&(n.disabled=r)}}function o(){for(let t of e.querySelectorAll("input[type=number]:not([data-set])")){if(t.closest(".number-control")){a(t);continue}t.id||(t.id=t.dataset.id?"reading-page-"+t.dataset.id:"number-field-"+ ++d);let s=t.getAttribute("aria-label")||t.closest("label")?.textContent.trim()||t.placeholder||(t.classList.contains("pg")?"P\xE1gina atual":"Valor");t.setAttribute("aria-label",s),t.style.removeProperty("width");let i=e.createElement("span");i.className="number-control",t.before(i),i.append(t);let u=e.createElement("span");u.className="number-arrows",i.append(u);for(let[c,p]of[[1,"plus"],[-1,"minus"]]){let l=e.createElement("button");l.type="button",l.dataset.direction=c,l.innerHTML=ee(p),l.setAttribute("aria-label",(c>0?"Aumentar ":"Diminuir ")+s.toLowerCase()),l.setAttribute("aria-controls",t.id),l.onclick=()=>{if(t.matches(":disabled")||t.readOnly)return;let n=t.value;try{c>0?t.stepUp():t.stepDown()}catch{return}if(n===t.value){a(t);return}t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0})),queueMicrotask(()=>e.getElementById(t.id)?.focus({preventScroll:!0}))},u.append(l)}a(t)}}e.addEventListener("input",t=>{t.target.matches("input[type=number]")&&a(t.target)}),o(),new e.defaultView.MutationObserver(t=>{t.some(s=>s.type==="attributes"?s.target.matches("input[type=number],fieldset"):[...s.addedNodes].some(i=>i.nodeType===1&&(i.matches("input[type=number]")||i.querySelector("input[type=number]"))))&&o()}).observe(e.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["min","max","step","disabled","readonly"]})}E();function ve(e){let d=e.defaultView,a=e.createElement("div");a.id="readtrack-info-tip",a.className="info-tooltip",a.setAttribute("role","tooltip"),a.hidden=!0,e.body.append(a);let o,t,s,i,u=!1;function c(){if(clearTimeout(t),o){let r=(o.getAttribute("aria-describedby")||"").split(" ").filter(m=>m&&m!==a.id);r.length?o.setAttribute("aria-describedby",r.join(" ")):o.removeAttribute("aria-describedby")}o=null,a.hidden=!0}function p(r){!r||o===r||(c(),o=r,t=setTimeout(()=>{if(!r.isConnected)return c();if(a.replaceChildren(),r.dataset.tipHeading){let w=e.createElement("strong");w.textContent=r.dataset.tipHeading,a.append(w)}let m=r.dataset.tip.split(/\s*·\s*|\n/).filter(Boolean);for(let w of m){let k=e.createElement("span");k.textContent=w,a.append(k)}if(!m.length)return c();(r.closest("dialog")||e.body).append(a),a.hidden=!1;let h=r.getBoundingClientRect(),D=a.offsetWidth,M=a.offsetHeight;a.style.left=Math.max(8,Math.min(d.innerWidth-D-8,h.left+(h.width-D)/2))+"px",a.style.top=Math.max(8,Math.min(d.innerHeight-M-8,h.top-M-10>=8?h.top-M-10:h.bottom+10))+"px";let x=new Set((r.getAttribute("aria-describedby")||"").split(" ").filter(Boolean));x.add(a.id),r.setAttribute("aria-describedby",[...x].join(" "))},180))}function l(r){if(r.matches("iframe"))return;let m=r.getAttribute("title");m&&(r.dataset.tip=m,r.matches("button,a")&&!r.textContent.trim()&&!r.hasAttribute("aria-label")&&r.setAttribute("aria-label",m),r.removeAttribute("title"))}function n(r){r.nodeType===1&&l(r),r.querySelectorAll("[title]").forEach(l)}n(e),new d.MutationObserver(r=>{o&&!o.isConnected&&c();for(let m of r)if(m.type==="attributes")l(m.target);else for(let h of m.addedNodes)h.nodeType===1&&n(h)}).observe(e.body,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["title"]}),e.addEventListener("pointerover",r=>{r.pointerType==="mouse"&&p(r.target.closest("[data-tip]"))}),e.addEventListener("pointerout",r=>{o&&!o.contains(r.relatedTarget)&&c()}),e.addEventListener("focusin",r=>p(r.target.closest("[data-tip]"))),e.addEventListener("focusout",c),e.addEventListener("pointerdown",r=>{if(clearTimeout(s),u=!1,c(),r.pointerType==="touch"){let m=r.target.closest("[data-tip]");i={x:r.clientX,y:r.clientY},m&&(s=setTimeout(()=>{u=!0,p(m)},420))}}),e.addEventListener("pointermove",r=>{i&&Math.hypot(r.clientX-i.x,r.clientY-i.y)>10&&clearTimeout(s)});for(let r of["pointerup","pointercancel"])e.addEventListener(r,()=>{clearTimeout(s),i=null});e.addEventListener("click",r=>{u&&(r.preventDefault(),r.stopImmediatePropagation(),u=!1)},!0),e.addEventListener("scroll",()=>{let r=e.activeElement;c(),r?.matches("[data-tip]")&&p(r)},!0),d.addEventListener("resize",c),e.addEventListener("keydown",r=>{r.key==="Escape"&&c()})}E();var ct="readtrack.experience",lt={font:"sans",size:18,line:1.75,motion:!0};function be(){try{return{...lt,...JSON.parse(localStorage.getItem(ct)||"{}")}}catch{return{...lt}}}function pt(e){function d(){let s=be();for(let i of[document,e.contentDocument])i&&(i.documentElement.style.setProperty("--reading-font",s.font==="serif"?"Georgia,serif":"var(--sans)"),i.documentElement.style.setProperty("--reading-size",s.size+"px"),i.documentElement.style.setProperty("--reading-line",s.line),i.documentElement.dataset.motion=s.motion?"on":"off")}function a(s){localStorage.setItem(ct,JSON.stringify(s)),d()}document.addEventListener("fullscreenchange",()=>{!document.fullscreenElement&&e.contentDocument?.body.classList.contains("focus")&&e.contentDocument.querySelector('[data-act="foc"]')?.click()});function o(s){s.addEventListener("change",i=>{let u=i.target.dataset.experience;if(!u)return;let c=be();c[u]=i.target.type==="checkbox"?i.target.checked:i.target.type==="range"?+i.target.value:i.target.value,a(c);let p=i.target.parentElement.querySelector("output");p&&(p.textContent=i.target.value)})}o(document);function t(){let s=e.contentDocument;o(s),new MutationObserver(()=>{if(s.body.classList.contains("focus")&&!s.querySelector(".focus-clock")){let i=s.createElement("time");i.className="focus-clock",i.textContent=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),i.setAttribute("aria-label","Hor\xE1rio atual"),s.querySelector("#pg")?.prepend(i)}for(let i of s.querySelectorAll("[data-experience]")){let u=be()[i.dataset.experience];i.type==="checkbox"?i.checked=u:i.value=u;let c=i.parentElement.querySelector("output");c&&(c.textContent=i.value)}}).observe(s.querySelector("#pg"),{childList:!0}),d(),setInterval(()=>{let i=s.querySelector(".focus-clock");if(i){let u=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});i.textContent!==u&&(i.textContent=u)}},1e3)}e.addEventListener("load",t,{once:!0}),window.readTrackFullscreen=s=>{s?document.documentElement.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen().catch(()=>{})},d()}E();function ut(e){let d=e.defaultView,a=d.matchMedia("(prefers-reduced-motion: reduce)"),o=null,t=[],s=()=>{t.forEach(u=>u.cancel()),t=[]},i=()=>!d.matchMedia("(prefers-reduced-motion: reduce)").matches&&e.documentElement.dataset.motion!=="off";e.addEventListener("readtrack:render",u=>{let c=u.detail.view;if(s(),c!==o&&(o=c,!!i()))for(let[p,l]of[["#pg",180],["#hd",140]]){let n=e.querySelector(p);n&&t.push(n.animate([{opacity:.8},{opacity:1}],{duration:l,easing:"cubic-bezier(.22,1,.36,1)"}))}}),new d.MutationObserver(()=>{i()||s()}).observe(e.documentElement,{attributes:!0,attributeFilter:["data-motion"]}),e.addEventListener("visibilitychange",()=>{e.hidden&&s()}),a.addEventListener("change",()=>{i()||s()})}function mt(e,d){e.showModal(),d.remove()}E();function xe(e){let d=e.ownerDocument||e,a=d.defaultView,o=d.createElement("canvas");o.width=o.height=1;let t=o.getContext("2d",{willReadFrequently:!0});for(let s of e.querySelectorAll(".wt em,.goal-calendar-plot em")){let i=s.parentElement,u=i.querySelector("i"),c=i.closest(".wd")||i.closest("dialog"),p=a.getComputedStyle(i),l=a.getComputedStyle(u);t.clearRect(0,0,1,1),t.globalAlpha=1;for(let m of[a.getComputedStyle(d.documentElement).backgroundColor,a.getComputedStyle(c).backgroundColor,p.backgroundColor])t.fillStyle=m,t.fillRect(0,0,1,1);parseFloat(s.style.bottom)<parseFloat(u.style.height)&&(t.globalAlpha=+l.opacity,t.fillStyle=l.backgroundColor,t.fillRect(0,0,1,1));let r=[...t.getImageData(0,0,1,1).data].slice(0,3).reduce((m,h,D)=>{let M=h/255;return m+(M<=.04045?M/12.92:((M+.055)/1.055)**2.4)*[.2126,.7152,.0722][D]},0);s.style.color=(r+.05)/.05>=1.05/(r+.05)?"#000000":"#ffffff"}}function gt(e){let d=()=>xe(e);e.addEventListener("readtrack:render",d),e.defaultView.addEventListener("readtrack-theme",d),e.defaultView.addEventListener("readtrack-workspace",d),d()}E();var we=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,ye=e=>new Date(e+"T12:00");function ht(e,d){let a=e.defaultView,o=e.createElement("dialog");o.className="goal-calendar-dialog",o.setAttribute("aria-labelledby","goal-calendar-title"),o.innerHTML=`<header class="goal-calendar-heading"><h2 id="goal-calendar-title">Calend\xE1rio das metas</h2><button type="button" data-calendar="close" aria-label="Fechar calend\xE1rio">${A.close}</button></header><div class="goal-calendar-month"><button type="button" data-calendar="previous" aria-label="M\xEAs anterior">${A.left}</button><strong aria-live="polite"></strong><button type="button" data-calendar="next" aria-label="Pr\xF3ximo m\xEAs">${A.right}</button></div><div class="goal-calendar-grid"></div><section class="goal-calendar-detail" aria-live="polite"></section>`,e.body.append(o);let t,s,i,u={p:0,ms:0,n:0,level:0};function c(){if(!o.open)return;let l=e.querySelector("[data-goal-calendar]"),n=l?.getBoundingClientRect();if(a.innerWidth<=600){o.style.left="1rem",o.style.top="";return}let r=o.offsetWidth,m=o.offsetHeight;o.style.left=Math.max(16,Math.min((n?.right||a.innerWidth-16)-r,a.innerWidth-r-16))+"px",o.style.top=Math.max(16,Math.min((n?.bottom||16)+8,a.innerHeight-m-16))+"px"}function p(){let l=d.goalCalendarSnapshot();o.querySelector(".goal-calendar-month strong").textContent=t.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});let n=o.querySelector(".goal-calendar-grid");n.replaceChildren();for(let w of["S","T","Q","Q","S","S","D"]){let k=e.createElement("span");k.textContent=w,k.setAttribute("aria-hidden","true"),n.append(k)}let r=(new Date(t.getFullYear(),t.getMonth(),1).getDay()+6)%7;for(let w=0;w<r;w++)n.append(e.createElement("span"));let m=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();for(let w=1;w<=m;w++){let k=new Date(t.getFullYear(),t.getMonth(),w),q=we(k),b=l.days[q]||u,$=e.createElement("button");$.type="button",$.className="goal-calendar-day l"+b.level,$.dataset.date=q,$.textContent=w,$.setAttribute("aria-label",k.toLocaleDateString("pt-BR")+`, ${b.p} p\xE1ginas, ${Math.floor(b.ms/6e4)} minutos`),$.setAttribute("aria-pressed",String(s===q)),q===l.today&&$.setAttribute("aria-current","date"),$.dataset.tipHeading=k.toLocaleDateString("pt-BR"),$.dataset.tip=`${b.p} p\xE1ginas \xB7 ${Math.floor(b.ms/6e4)} min \xB7 ${b.pomodoroSessions||0} sess\xF5es de Pomodoro`,n.append($)}let h=o.querySelector(".goal-calendar-detail"),D=l.days[s]||u;h.replaceChildren();let M=e.createElement("h3");M.textContent=ye(s).toLocaleDateString("pt-BR",{day:"numeric",month:"long"}),h.append(M);let x=e.createElement("p");if(x.className="goal-calendar-stats",x.textContent=`${D.p} p\xE1ginas \xB7 ${Math.floor(D.ms/6e4)} min \xB7 ${D.n} sess\xF5es`,h.append(x),l.goal){let w=l.goal.type==="pagesDay",k=z=>w?z.p:z.ms/6e4,q=w?"p\xE1g.":"min",b=0,$=ye(s);for(let z=1;z<=7;z++)b+=k(l.days[we(new Date($.getFullYear(),$.getMonth(),$.getDate()-z))]||u);let y=b/7,P=k(D),v=Math.max(1,P,l.goal.target,y)*1.15,L=z=>z.toLocaleString("pt-BR",{maximumFractionDigits:1}),N=e.createElement("div");N.className="goal-calendar-comparison",N.innerHTML=`<div class="goal-calendar-plot" role="img" aria-label="${L(P)} de ${L(l.goal.target)} ${q}. M\xE9dia anterior: ${L(y)} ${q}."><i style="height:${P/v*100}%"></i><em class="daily-average-line" style="bottom:${y/v*100}%" aria-hidden="true"></em><em class="daily-goal-line" style="bottom:${l.goal.target/v*100}%" aria-hidden="true"></em></div><div class="goal-calendar-references"><strong>${L(P)} de ${L(l.goal.target)} ${q}</strong><span><i class="daily-goal-line" aria-hidden="true"></i>Meta atual: ${L(l.goal.target)} ${q}/dia</span><span><i class="daily-average-line" aria-hidden="true"></i>M\xE9dia anterior: ${L(y)} ${q}/dia</span><small>M\xE9dia dos 7 dias anteriores \xE0 data selecionada.</small></div>`,h.append(N)}else{let w=e.createElement("p");w.className="goal-calendar-empty",w.textContent="Crie uma meta di\xE1ria de p\xE1ginas ou minutos para acompanhar a compara\xE7\xE3o.";let k=e.createElement("button");k.type="button",k.dataset.calendar="create",k.textContent="Criar meta",h.append(w,k)}c(),xe(o)}e.addEventListener("click",l=>{let n=l.target.closest("[data-goal-calendar]");n&&(e.querySelector("dialog[open]")||(i=n,s=d.goalCalendarSnapshot().today,t=ye(s),o.showModal(),p(),o.querySelector('[data-date="'+s+'"]').focus({preventScroll:!0})))}),o.addEventListener("click",l=>{let n=l.target.closest("button");if(!n)return;n.dataset.date&&(s=n.dataset.date,p(),o.querySelector('[data-date="'+s+'"]').focus({preventScroll:!0}));let r=n.dataset.calendar;(r==="previous"||r==="next")&&(t=new Date(t.getFullYear(),t.getMonth()+(r==="next"?1:-1),1),s=we(t),p(),o.querySelector('[data-calendar="'+r+'"]').focus({preventScroll:!0})),r==="close"&&o.close(),r==="create"&&(o.close(),e.querySelector("[data-quick-goal]").click())}),o.addEventListener("close",()=>{(i?.isConnected?i:e.querySelector("[data-goal-calendar]"))?.focus({preventScroll:!0})}),o.addEventListener("keydown",l=>{if(l.key!=="Tab")return;let n=[...o.querySelectorAll("button")],r=n[0],m=n.at(-1);l.shiftKey&&e.activeElement===r?(l.preventDefault(),m.focus()):!l.shiftKey&&e.activeElement===m&&(l.preventDefault(),r.focus())}),a.addEventListener("resize",c)}E();E();var J,Gt=0,te=new Map;function ft(e,d,a){let o=new Date(d,0,1).getTime(),t=new Date(d+1,0,1).getTime(),s=e.filter(i=>i.startTime>=o&&i.startTime<t);try{J||(J=new Worker(new URL("assets/statistics-worker.js",document.baseURI)),J.onmessage=({data:u})=>{te.get(u.id)?.(u),te.delete(u.id)},J.onerror=()=>{for(let u of te.values())u({ok:!1,erro:"LOCAL_INDISPONIVEL"});te.clear(),J?.terminate(),J=void 0});let i=++Gt;return new Promise(u=>{te.set(i,u),J.postMessage({id:i,year:d,today:a.getTime(),sessions:s})})}catch{return Promise.resolve({ok:!1,erro:"LOCAL_INDISPONIVEL"})}}function vt(e,d){let a=new Date().getFullYear(),o=R(new Date),t=(c,p,l)=>{let n=e.createElement(c);return p!==void 0&&(n.textContent=p),l&&(n.className=l),n},s=0,i;async function u(){let c=++s,p=e.querySelector("[data-activity-widget]");if(!p)return;if(e.documentElement.dataset.yearMap==="off"){p.replaceChildren();return}let l=d.activitySnapshot(),n=new Date,r=a+"/"+R(n)+"/"+l.sessions.length,m=i?.sessions===l.sessions&&i.key===r?i.result:await ft(l.sessions,a,n);if(c!==s||!p.isConnected)return;m.ok&&(i={sessions:l.sessions,key:r,result:m});let h=m.ok?m.dados:ne(l.sessions,a,n);p.replaceChildren();let D=t("div",void 0,"activity-heading"),M=t("div");M.append(t("p","CADA DIA CONTA","widget-eyebrow"),t("h2","Seu ano em leituras"));let x=t("select");x.setAttribute("aria-label","Ano do mapa de leitura");let w=new Set([n.getFullYear(),n.getFullYear()-1,n.getFullYear()-2,a]);for(let g of l.sessions){let f=new Date(Number(g.startTime)).getFullYear();f>=1900&&f<=n.getFullYear()&&w.add(f)}for(let g of[...w].sort((f,S)=>S-f)){let f=t("option",g);f.value=g,x.append(f)}x.value=a,x.onchange=()=>{a=Number(x.value),o=a===n.getFullYear()?R(n):a+"-12-31",u(),e.querySelector('[aria-label="Ano do mapa de leitura"]')?.focus()},D.append(M,x),p.append(D);let k=t("p",`${h.activeDays} ${h.activeDays===1?"dia com leitura":"dias com leitura"} \xB7 ${new Intl.NumberFormat("pt-BR").format(h.pages)} p\xE1ginas registradas`,"activity-totals");p.append(k);let q=t("div",void 0,"activity-scroll"),b=t("div",void 0,"activity-chart");b.style.setProperty("--activity-weeks",h.weeks),q.append(b);let $=t("div",void 0,"activity-months");for(let g=0;g<12;g++){let f=new Date(a,g,1),S=Math.round((Date.UTC(a,g,1)-Date.UTC(a,0,1))/864e5),T=Math.floor((S+h.offset)/7)+1,j=t("span",f.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""));j.style.gridColumn=T,$.append(j)}b.append($);let y=t("div",void 0,"activity-grid");y.setAttribute("role","group"),y.setAttribute("aria-label","Dias de leitura em "+a),y.setAttribute("aria-describedby","activity-keyboard-help"),b.append(y);for(let g=0;g<h.offset;g++){let f=t("span");f.setAttribute("aria-hidden","true"),y.append(f)}h.days.some(g=>g.date===o&&!g.future)||(o=h.days.findLast(g=>!g.future)?.date);let P=t("input");P.type="date",P.setAttribute("aria-label","Consultar dia no mapa de leitura"),P.min=a+"-01-01",P.max=a===n.getFullYear()?R(n):a+"-12-31",P.value=o;let v=t("p",void 0,"activity-detail");v.setAttribute("role","status");let L=[];function N(g,f=!1){o=g,P.value=g;let S=h.days.find(j=>j.date===g);if(!S)return;if(v.textContent=new Date(g+"T12:00").toLocaleDateString("pt-BR",{day:"numeric",month:"short"})+` \xB7 ${S.pages} p\xE1ginas \xB7 ${Math.floor(S.duration/6e4)} min \xB7 ${S.pomodoroSessions} sess\xF5es de Pomodoro`,p.closest("#pg")&&e.querySelector("#session-history")){let j=new Map([...l.books,...l.articles].map(O=>[O.id,O.title]));for(let O of l.sessions.filter(H=>R(new Date(H.startTime))===g))v.append(t("span",(j.get(O.bookId)||"Leitura")+" \xB7 "+O.pagesRead+" p\xE1g. \xB7 "+Math.round(O.duration/6e4)+" min","activity-session"))}for(let j of L)j.tabIndex=j.dataset.date===g?0:-1,j.setAttribute("aria-pressed",String(j.dataset.date===g));let T=L.find(j=>j.dataset.date===g);T&&(q.scrollLeft=Math.max(0,T.offsetLeft-q.clientWidth/2+T.offsetWidth/2),f&&T.focus())}for(let[g,f]of h.days.entries()){let S=t("button",void 0,"activity-day level-"+f.level);S.type="button",S.dataset.date=f.date,S.dataset.index=g,S.disabled=f.future,S.setAttribute("aria-label",new Date(f.date+"T12:00").toLocaleDateString("pt-BR")+`, ${f.pages} p\xE1ginas, ${Math.floor(f.duration/6e4)} minutos, ${f.pomodoroSessions} sess\xF5es de Pomodoro`),S.dataset.tipHeading=new Date(f.date+"T12:00").toLocaleDateString("pt-BR"),S.dataset.tip=`${f.pages} p\xE1ginas \xB7 ${Math.floor(f.duration/6e4)} min \xB7 ${f.pomodoroSessions} sess\xF5es de Pomodoro`,f.date===R(n)&&S.setAttribute("aria-current","date"),S.onclick=()=>N(f.date),S.onkeydown=T=>{let j=g,O={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1};if(T.key in O)j+=O[T.key];else if(T.key==="Home")j=T.ctrlKey?0:g-(g+h.offset)%7;else if(T.key==="End")j=T.ctrlKey?h.days.length-1:g+6-(g+h.offset)%7;else return;T.preventDefault(),j=Math.max(0,Math.min(h.days.findLastIndex(H=>!H.future),j)),N(h.days[j].date,!0)},L.push(S),y.append(S)}p.append(q);let z=t("div",void 0,"activity-bottom"),F=t("div",void 0,"activity-legend");F.setAttribute("aria-label","Intensidade por tempo de leitura"),F.append(t("span","Menos"));for(let g=0;g<W.length;g++){let f=t("i",void 0,"level-"+g);f.setAttribute("aria-label",W[g]),F.append(f)}F.append(t("span","Mais")),z.append(F,P),p.append(z,v);let C=t("p","Use as setas para navegar pelos dias, ou consulte uma data pelo seletor.","sr-only");C.id="activity-keyboard-help",p.append(C),P.onchange=()=>{P.checkValidity()&&P.value&&N(P.value)},N(o)}e.addEventListener("readtrack:render",u),e.defaultView.addEventListener("readtrack-workspace",u),u()}E();E();function G(e,d,a){let o=URL.createObjectURL(new Blob([d],{type:a})),t=document.createElement("a");t.href=o,t.download=e,t.click(),setTimeout(()=>URL.revokeObjectURL(o),3e4)}var V,se,ke=!1,_=!1,bt=!1,Ee="";function tr(e){if(bt)return;bt=!0;let d=studyDB.transaction("settings").objectStore("settings").get("backup");d.onsuccess=()=>V=d.result,Date.now()-Number(records.getItem("readtrack.lastBackup")||0)>7*864e5&&setTimeout(()=>e("Guarde uma c\xF3pia dos seus estudos: exporte um backup nas Configura\xE7\xF5es."),8e3),addEventListener("readtrack-workspacechange",()=>{Ee="",_=!0,clearTimeout(se),se=setTimeout(()=>de(e),1500)}),addEventListener("studychange",()=>{if(!V)return;let a={...records.snapshot()};delete a["readtrack.lastBackup"],JSON.stringify(a)!==Ee&&(_=!0,clearTimeout(se),se=setTimeout(()=>de(e),1500))})}async function wt(){let e=ie(records.snapshot()),d=await new Promise((a,o)=>{let t=studyDB.transaction("settings").objectStore("settings").get("readtrack.workspace.v1");t.onsuccess=()=>a(t.result),t.onerror=()=>o(t.error)});return d&&(e["readtrack.workspace.v1"]=JSON.stringify(d)),e["readtrack.backupVersion"]="2",ie(e)}async function de(e){if(!(!V||ke||!_)){ke=!0,_=!1;try{if(await V.queryPermission({mode:"readwrite"})!=="granted")throw Error();let d=await wt(),a=JSON.stringify(d);if(V.kind==="directory"){let t="readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",s=await V.getFileHandle(t,{create:!0}),i=await s.createWritable();await i.write(a),await i.close(),ie(JSON.parse(await(await s.getFile()).text()));let u=[];for await(let[p,l]of V.entries())l.kind==="file"&&/^readtrack-backup-.*\.json$/.test(p)&&u.push(p);let c=Math.min(30,Math.max(1,Number(JSON.parse(records.getItem("readtrack.backupRetention")||"5"))||5));for(let p of u.sort().reverse().slice(c))await V.removeEntry(p)}else{V=null,e("Escolha uma pasta de backup nas Configura\xE7\xF5es para manter c\xF3pias datadas. Seu backup anterior foi preservado.");return}let o={...records.snapshot()};delete o["readtrack.lastBackup"],Ee=JSON.stringify(o),await records.setItemAsync("readtrack.lastBackup",String(Date.now()))}catch{V=null,e("Reconecte o arquivo de backup ou exporte uma c\xF3pia.")}finally{ke=!1,_&&de(e)}}}async function ar(e){if(!window.showDirectoryPicker){await xt(),e("Backup baixado. Este navegador n\xE3o permite backup autom\xE1tico em uma pasta.");return}try{V=await window.showDirectoryPicker({mode:"readwrite"})}catch(d){return d.name==="AbortError"?void 0:xt()}studyDB.transaction("settings","readwrite").objectStore("settings").put(V,"backup"),_=!0,await de(e),V&&e("Arquivo de backup conectado.")}async function xt(){let e=await wt();G("readtrack-backup-"+new Date().toISOString().replace(/[:.]/g,"-")+".json",JSON.stringify(e),"application/json"),records.setItem("readtrack.lastBackup",String(Date.now()))}var yt="readtrack.share.v1";function kt(e,d){let a=null;e.addEventListener("click",t=>{let s=t.target.closest("[data-reading-recap]");if(s){let i=s.closest("details");i&&(i.open=!1),o(i?.querySelector("summary")||s)}});function o(t,s){if(a?.open)return;let i={};try{i=JSON.parse(window.records.getItem(yt)||"{}")}catch{}let u=e.createElement("dialog");a=u,u.className="recap-dialog",u.setAttribute("aria-labelledby","recap-title"),u.innerHTML=`<header class="recap-dialog-heading"><div><h2 id="recap-title">Meu m\xEAs em leituras</h2></div><button type="button" data-recap-close aria-label="Fechar retrospectiva">${A.close}</button></header><div class="recap-body"><section class="recap-controls" aria-label="Personalizar retrospectiva"><label for="recap-period">Retrospectiva<select id="recap-period"><option value="month">Do m\xEAs</option><option value="year">Do ano</option></select></label><label id="recap-month-label" for="recap-month">M\xEAs<input id="recap-month" type="month" required></label><label id="recap-year-label" for="recap-year" hidden>Ano<select id="recap-year"></select></label><div class="recap-selects"><label for="recap-format">Formato<select id="recap-format"><option value="story">Stories \xB7 9:16</option><option value="feed">Feed \xB7 4:5</option></select></label><label for="recap-look">Visual<select id="recap-look"><option value="theme">Do meu tema</option><option value="paper">Papel</option><option value="night">Noturno</option></select></label></div><details class="recap-customize"><summary>Personalizar</summary><label for="recap-name">Seu nome ou @ (opcional)<input id="recap-name" maxlength="32" autocomplete="off" placeholder="Como quer aparecer na imagem"></label><label class="recap-check"><input id="recap-covers" type="checkbox" checked> Mostrar capa da leitura em destaque</label></details><p class="recap-explanation">P\xE1ginas e tempo v\xEAm das sess\xF5es registradas no per\xEDodo. Livros conclu\xEDdos usam a data de t\xE9rmino. O ranking prioriza p\xE1ginas e tempo.</p><p class="recap-explanation">A imagem \xE9 gerada neste dispositivo. Confira a pr\xE9via antes de compartilhar.</p><button type="button" id="recap-caption">${A.copy} Copiar legenda</button><label id="recap-caption-fallback" hidden>Legenda pronta<textarea readonly aria-label="Legenda para copiar"></textarea></label><p id="recap-feedback" role="status"></p><dl class="sr-only" id="recap-accessible"></dl></section><section class="recap-preview-pane" aria-label="Pr\xE9via da imagem"><div class="recap-preview"><canvas role="img" aria-label="Retrospectiva mensal de leitura"></canvas></div><p class="recap-size">1080 \xD7 1920 \xB7 PNG</p></section></div><footer class="recap-actions"><div><button type="button" id="recap-download">${A.download} Salvar imagem</button><button type="button" class="pri" id="recap-share">${A.share} Compartilhar</button></div></footer>`,e.body.append(u);let c=g=>u.querySelector(g),p=c("#recap-month"),l=c("#recap-period"),n=c("#recap-year"),r=c("#recap-format"),m=c("#recap-look"),h=c("#recap-name"),D=c("#recap-covers"),M=c("canvas"),x=c("#recap-feedback");p.value=Ne(),p.max=p.value;let w=new Date,k=new Set([w.getFullYear(),w.getFullYear()-1,w.getFullYear()-2]),q=d.monthlyShareSnapshot();for(let g of[...q.sessions.map(f=>Number(f.startTime)),...q.books.map(f=>new Date(f.finishDate+"T12:00").getTime())]){let f=new Date(g).getFullYear();f>=1900&&f<=w.getFullYear()&&k.add(f)}for(let g of[...k].sort((f,S)=>S-f)){let f=e.createElement("option");f.value=g,f.textContent=g,n.append(f)}l.value=s?.period==="year"||!s&&i.period==="year"?"year":"month",s?.period==="month"&&(p.value=s.key),n.value=s?.period==="year"?s.key:String(w.getFullYear()),r.value=i.format==="feed"?"feed":"story",m.value=["paper","night"].includes(i.look)?i.look:"theme",D.checked=i.covers!==!1;let b=[c("#recap-download"),c("#recap-share"),c("#recap-caption")],$=0,y=null,P="",v=null,L=g=>{x.textContent=g},N=g=>b.forEach(f=>f.disabled=g);async function z(){let g=++$;y=null,N(!0),M.style.opacity=".35",u.setAttribute("aria-busy","true"),L("Preparando sua retrospectiva\u2026"),c("#recap-caption-fallback").hidden=!0;try{let f=l.value==="year";if(c("#recap-month-label").hidden=f,c("#recap-year-label").hidden=!f,c("#recap-title").textContent=f?"Meu ano em leituras":"Meu m\xEAs em leituras",!f&&!p.checkValidity())throw Error("Escolha o m\xEAs atual ou um m\xEAs anterior.");v=f?Fe(d.monthlyShareSnapshot(),n.value):Ie(d.monthlyShareSnapshot(),p.value);let S=getComputedStyle(e.documentElement),T=S.getPropertyValue("--highlight").trim(),j=Oe(m.value,T,{dark:S.colorScheme==="dark",background:S.getPropertyValue("--ground").trim()}),O=e.createElement("canvas"),H=await Ve(O,v,{format:r.value,palette:j,covers:D.checked,name:h.value.trim().slice(0,32)});if(g!==$||!u.isConnected)return;M.width=O.width,M.height=O.height,M.getContext("2d").drawImage(O,0,0),M.style.opacity="1",y=new File([H],`readtrack-${v.periodKey}-${r.value}.png`,{type:"image/png"}),P=Re(v);let U=`${v.period==="year"?v.year:v.label+" de "+v.year}. ${Be(v.pages)} p\xE1ginas, ${ge(v.duration)} de leitura, ${v.bookCount} livros e ${v.articleCount} artigos. ${v.ranked.map(ue=>ue.title).join(". ")}`;M.setAttribute("aria-label",U),c(".recap-size").textContent=`1080 \xD7 ${r.value==="story"?"1920":"1350"} \xB7 PNG`;let Ce=c("#recap-accessible");Ce.replaceChildren();for(let[ue,Ot]of[["P\xE1ginas",v.pages],["Tempo",ge(v.duration)],["Livros conclu\xEDdos",v.completedCount],["Dias com atividade",v.activeDays]]){let Me=e.createElement("dt"),Ae=e.createElement("dd");Me.textContent=ue,Ae.textContent=Ot,Ce.append(Me,Ae)}window.records.setItem(yt,JSON.stringify({period:l.value,format:r.value,look:m.value,covers:D.checked})),L(v.sessions||v.completedCount?"Sua imagem est\xE1 pronta.":"Este per\xEDodo ainda n\xE3o tem atividade registrada. Voc\xEA pode compartilhar o come\xE7o da sua jornada."),N(!1)}catch(f){g===$&&L(f.message||"N\xE3o foi poss\xEDvel preparar a imagem. Tente novamente.")}finally{g===$&&u.removeAttribute("aria-busy")}}c("#recap-download").onclick=()=>{y&&(G(y.name,y,"image/png"),L("Imagem salva. Agora voc\xEA pode public\xE1-la no Instagram ou em outra rede."))},c("#recap-share").onclick=async()=>{if(y)try{typeof navigator.canShare=="function"&&navigator.canShare({files:[y]})?(await navigator.share({files:[y],title:v.period==="year"?"Meu ano no ReadTrack":"Meu m\xEAs no ReadTrack"}),L("Imagem entregue ao compartilhamento do seu dispositivo.")):(G(y.name,y,"image/png"),L("A imagem foi salva. Abra sua rede social e selecione o arquivo para publicar."))}catch(g){g.name==="AbortError"?L("Compartilhamento cancelado. Sua imagem continua pronta."):L("N\xE3o foi poss\xEDvel compartilhar. Use Salvar imagem para baixar o PNG.")}},c("#recap-caption").onclick=async()=>{try{await navigator.clipboard.writeText(P),L("Legenda copiada. Voc\xEA pode ajustar o texto antes de publicar.")}catch{let g=c("#recap-caption-fallback");g.hidden=!1,g.querySelector("textarea").value=P,g.querySelector("textarea").focus(),g.querySelector("textarea").select(),L("Selecione e copie a legenda abaixo.")}};let F;h.oninput=()=>{clearTimeout(F),$++,y=null,N(!0),M.style.opacity=".35",F=setTimeout(z,200)};for(let g of[l,p,n,r,m,D])g.onchange=z;let C=()=>{m.value==="theme"&&z()};e.defaultView.addEventListener("readtrack-theme",C),c("[data-recap-close]").onclick=()=>u.close(),u.addEventListener("keydown",g=>{if(g.key!=="Tab")return;let f=[...u.querySelectorAll("button,input,select,textarea,summary")].filter(j=>!j.disabled&&j.getClientRects().length),S=f[0],T=f.at(-1);g.shiftKey&&e.activeElement===S?(g.preventDefault(),T.focus()):!g.shiftKey&&e.activeElement===T&&(g.preventDefault(),S.focus())}),u.addEventListener("close",()=>{$++,clearTimeout(F),e.defaultView.removeEventListener("readtrack-theme",C),u.remove(),a=null,t?.isConnected&&t.focus({preventScroll:!0})},{once:!0}),u.showModal(),z()}}E();function Et(e,d){let a=e.createElement("dialog");a.className="quick-goal-dialog",a.setAttribute("aria-labelledby","quick-goal-title"),a.innerHTML=`<form><div class="quick-goal-heading"><h2 id="quick-goal-title">Criar meta</h2><button type="button" data-dismiss aria-label="Fechar cria\xE7\xE3o de meta">${A.close}</button></div><label for="quick-goal-type">O que acompanhar<select id="quick-goal-type" required></select></label><label for="quick-goal-target">Quantidade<input id="quick-goal-target" type="number" required min="1" max="1000000" step="1" value="20"></label><div class="quick-goal-presets" role="group" aria-label="Sugest\xF5es de p\xE1ginas"><button type="button" data-value="20" aria-pressed="true">20 p\xE1ginas</button><button type="button" data-value="25" aria-pressed="false">25 p\xE1ginas</button></div><p class="quick-goal-hint">A meta se repete a cada dia. O progresso \xE9 acompanhado automaticamente.</p><p class="quick-goal-error" role="alert"></p><div class="quick-goal-actions"><button type="button" data-dismiss>Cancelar</button><button type="submit" class="pri">Criar meta</button></div></form>`,e.body.append(a);let o=a.querySelector("form"),t=a.querySelector("select"),s=a.querySelector("input"),i=a.querySelector(".quick-goal-presets"),u=a.querySelector(".quick-goal-error"),c={pagesDay:20,minDay:25,hoursWeek:5,booksMonth:1,booksYear:12},p=!1;for(let[n,r]of d.goalTypes()){let m=e.createElement("option");m.value=n,m.textContent=r,t.append(m)}function l(n){n&&(s.value=c[t.value]),s.min=t.value==="hoursWeek"?".5":"1",s.step=t.value==="hoursWeek"?".5":"1",i.hidden=t.value!=="pagesDay",i.querySelectorAll("button").forEach(m=>m.setAttribute("aria-pressed",String(+m.dataset.value==+s.value)));let r={pagesDay:"a cada dia",minDay:"a cada dia",hoursWeek:"a cada semana",booksMonth:"a cada m\xEAs",booksYear:"a cada ano"}[t.value];a.querySelector(".quick-goal-hint").textContent=`A meta se repete ${r}. O progresso \xE9 acompanhado automaticamente.`,u.textContent=""}e.addEventListener("click",n=>{n.target.closest("[data-quick-goal]")&&(e.querySelector("dialog[open]")||(o.reset(),l(!0),a.showModal(),s.focus(),s.select()))}),t.addEventListener("change",()=>l(!0)),s.addEventListener("input",()=>l(!1)),a.addEventListener("click",n=>{if(p)return;n.target.closest("[data-dismiss]")&&a.close();let r=n.target.closest("[data-value]");r&&(s.value=r.dataset.value,l(!1),s.focus())}),a.addEventListener("cancel",n=>{p&&n.preventDefault()}),a.addEventListener("close",()=>e.querySelector("[data-quick-goal]")?.focus({preventScroll:!0})),a.addEventListener("keydown",n=>{if(n.key!=="Tab")return;let r=[...a.querySelectorAll("button,input,select")].filter(D=>!D.disabled&&D.getClientRects().length),m=r[0],h=r.at(-1);n.shiftKey&&e.activeElement===m?(n.preventDefault(),h.focus()):!n.shiftKey&&e.activeElement===h&&(n.preventDefault(),m.focus())}),o.addEventListener("submit",async n=>{if(n.preventDefault(),!(p||!o.reportValidity())){p=!0,u.textContent="",o.setAttribute("aria-busy","true"),o.querySelectorAll("button,input,select").forEach(r=>r.disabled=!0);try{await d.createQuickGoal(t.value,+s.value),a.close()}catch{u.textContent="N\xE3o foi poss\xEDvel salvar. Verifique o espa\xE7o dispon\xEDvel e tente novamente."}finally{p=!1,o.setAttribute("aria-busy","false"),o.querySelectorAll("button,input,select").forEach(r=>r.disabled=!1)}}})}E();var Dt="readtrack.onboarding.v1",ae=[{title:"Seu espa\xE7o de leitura",text:"Bem-vindo ao ReadTrack. Conhe\xE7a seu espa\xE7o em uma apresenta\xE7\xE3o r\xE1pida. Voc\xEA pode pular agora e voltar pelas Configura\xE7\xF5es.",view:"dash"},{title:"Vis\xE3o geral",text:"Retome a \xFAltima leitura e acompanhe seu progresso. Calend\xE1rio e metas ficam juntos para mostrar o ritmo da sua semana.",view:"dash",target:'[data-nav="dash"]'},{title:"Biblioteca",text:"Re\xFAna livros e artigos. Ao cadastrar uma leitura, voc\xEA pode vincular o PDF e preencher os dados dispon\xEDveis no documento.",view:"lib",target:'[data-nav="lib"]'},{title:"Sess\xF5es e Pomodoro",text:"Escolha uma leitura, ajuste o tempo de foco e as pausas. O cron\xF4metro s\xF3 come\xE7a quando voc\xEA iniciar a sess\xE3o.",view:"read",target:'[data-nav="read"]'},{title:"Leitor de PDF",text:"Abra um PDF vinculado \xE0 sua leitura para destacar, comentar e retomar a p\xE1gina em que parou. A pesquisa, o sum\xE1rio e o modo foco ficam no leitor.",view:"lib",target:"#pg"},{title:"Estat\xEDsticas",text:"Veja p\xE1ginas lidas, tempo de estudo e evolu\xE7\xE3o. Cada sess\xE3o registrada ajuda a formar uma vis\xE3o mais clara dos seus h\xE1bitos.",view:"stats",target:'[data-nav="stats"]'},{title:"Hist\xF3rico",text:"Consulte os dias de estudo e suas sess\xF5es. Destaques e coment\xE1rios pertencem a cada livro e ficam no hist\xF3rico da pr\xF3pria leitura.",view:"hist",target:'[data-nav="hist"]'},{title:"Configura\xE7\xF5es",text:"Escolha tema, cores, posi\xE7\xE3o do menu e intensidade das anima\xE7\xF5es. Aqui tamb\xE9m ficam backup, privacidade, contato e esta apresenta\xE7\xE3o.",view:"set",target:'[data-nav="set"]'}];function $t(e,d,a){let o=e.defaultView,t=e.createElement("dialog");t.className="welcome-tour",t.setAttribute("aria-labelledby","tour-title"),t.setAttribute("aria-describedby","tour-description"),t.innerHTML=`<div class="tour-spotlight" aria-hidden="true" hidden></div><section class="tour-card"><div class="tour-top"><span class="tour-count"></span><button type="button" data-tour="skip">Pular</button></div><div class="tour-symbol" aria-hidden="true">${A.book}</div><h2 id="tour-title"></h2><p id="tour-description" aria-live="polite" aria-atomic="true"></p><div class="tour-actions"><button type="button" data-tour="back">Voltar</button><button type="button" class="pri" data-tour="next">Conhecer o ReadTrack</button></div></section>`,e.body.append(t);let s=t.querySelector(".tour-card"),i=t.querySelector(".tour-spotlight"),u=t.querySelector('[data-tour="next"]'),c=t.querySelector('[data-tour="back"]'),p=0,l="dash",n=null,r=!1;function m(){if(!t.open)return;let x=ae[p],k=(x.target&&e.querySelector(x.target))?.getBoundingClientRect(),q=k&&k.width>0&&k.height>0&&k.top<o.innerHeight&&k.bottom>0,b=p>0&&q&&o.innerWidth>700;if(i.hidden=!b,b&&Object.assign(i.style,{left:Math.max(8,k.left-4)+"px",top:Math.max(8,k.top-4)+"px",width:Math.min(k.width+8,o.innerWidth-Math.max(8,k.left-4)-8)+"px",height:Math.min(k.height+8,o.innerHeight-Math.max(8,k.top-4)-8)+"px"}),s.style.left="",s.style.top="",p>0&&o.innerWidth>700){let $=s.offsetWidth,y=s.offsetHeight,P=q&&k.width<300?k.right+24:(o.innerWidth-$)/2,v=q&&k.width<300?k.top:(o.innerHeight-y)/2;s.style.left=Math.max(16,Math.min(P,o.innerWidth-$-16))+"px",s.style.top=Math.max(16,Math.min(v,o.innerHeight-y-16))+"px"}}function h(){let x=ae[p];a.navigate(x.view),t.querySelector(".tour-count").textContent=p===0?"Um novo cap\xEDtulo":`${p} de ${ae.length-1}`,t.querySelector("#tour-title").textContent=x.title,t.querySelector("#tour-description").textContent=x.text,t.querySelector(".tour-symbol").hidden=p!==0,c.hidden=p===0,u.textContent=p===0?"Conhecer o ReadTrack":p===ae.length-1?"Come\xE7ar a usar":"Pr\xF3ximo",t.classList.toggle("tour-welcome",p===0),m(),u.focus({preventScroll:!0})}function D(x){t.open||e.querySelector("dialog[open]")||(n=x||null,l=a.currentView(),p=0,t.showModal(),h())}async function M(){if(!r){r=!0;try{await d.setItemAsync(Dt,"done")}catch{let x=e.createElement("p");x.className="tour-notice",x.setAttribute("role","status"),x.textContent="A apresenta\xE7\xE3o foi fechada, mas n\xE3o foi poss\xEDvel salvar essa prefer\xEAncia. Ela poder\xE1 aparecer novamente.",e.body.append(x),o.setTimeout(()=>x.remove(),8e3)}t.close(),a.navigate(l),(n?.isConnected?n:e.querySelector('#nv [aria-current="page"]'))?.focus({preventScroll:!0}),r=!1}}if(t.addEventListener("keydown",x=>{if(x.key!=="Tab")return;let w=[...t.querySelectorAll("button:not(:disabled)")].filter(b=>b.getClientRects().length),k=w[0],q=w[w.length-1];x.shiftKey&&(e.activeElement===k||!t.contains(e.activeElement))?(x.preventDefault(),q.focus()):!x.shiftKey&&(e.activeElement===q||!t.contains(e.activeElement))&&(x.preventDefault(),k.focus())}),t.addEventListener("cancel",x=>{x.preventDefault(),M()}),t.addEventListener("click",x=>{let w=x.target.closest("[data-tour]")?.dataset.tour;w==="skip"&&M(),w==="back"&&p>0&&(p--,h()),w==="next"&&(p===ae.length-1?M():(p++,h()))}),e.addEventListener("click",x=>{let w=x.target.closest("[data-onboarding]");w&&D(w)}),o.addEventListener("resize",m),!d.getItem(Dt)){let x;try{x=JSON.parse(d.getItem("readtrack_v1")||"{}")}catch{return}["books","articles","sessions","goals"].some(k=>x[k]?.length)||d.getItem("readtrack_timer")||D()}}E();function De(e){let d=!!e.querySelector("#reader"),a=e.createElement("dialog");a.className="command-dialog",a.setAttribute("aria-label","Buscar a\xE7\xF5es"),a.innerHTML='<label for="command-query">Buscar a\xE7\xF5es</label><input id="command-query" type="search" autocomplete="off"><div class="command-list"></div>',e.body.append(a);let o=a.querySelector("input"),t=a.querySelector(".command-list");function s(){return d?[["Abrir PDF","#open"],["Pesquisar no PDF","#find-open"],["Configura\xE7\xF5es do leitor","#reader-settings"],["Vis\xE3o geral do ReadTrack","#dashboard"],["Destaques","#highlights-tab"],["Sum\xE1rio",'[data-reader-tool="Sum\xE1rio"]'],["Marcadores",'[data-reader-tool="Marcadores"]'],["Alternar modo foco","#reader-focus"]].map(([p,l])=>[p,e.querySelector(l)]):[...e.querySelectorAll("#nv [data-nav]")].map(p=>[p.title,p])}function i(){let c=p=>p.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();t.replaceChildren();for(let[p,l]of s()){if(!l||!c(p).includes(c(o.value.trim())))continue;let n=e.createElement("button");n.textContent=p,n.onclick=()=>{a.close(),l.click()},t.append(n)}t.childElementCount||(t.textContent="Nenhuma a\xE7\xE3o encontrada.")}function u(){e.querySelector("dialog[open]")||(o.value="",i(),a.showModal(),o.focus())}o.oninput=i,o.onkeydown=c=>{c.key==="Enter"&&(c.preventDefault(),t.querySelector("button")?.click())},a.onclick=c=>{if(c.target===a&&!o.contains(c.target)){let p=a.getBoundingClientRect();(c.clientX<p.left||c.clientX>p.right||c.clientY<p.top||c.clientY>p.bottom)&&a.close()}},e.addEventListener("click",c=>{c.target.closest("[data-command]")&&u()}),e.addEventListener("keydown",c=>{(c.ctrlKey||c.metaKey)&&c.key.toLowerCase()==="k"&&(c.preventDefault(),u())})}E();function St(e){let d=e.querySelector("#nv"),a=e.querySelector("#drawer-toggle");function o(t,s=!1){d.classList.toggle("drawer-open",t),a.setAttribute("aria-expanded",String(t)),t?d.querySelector("[aria-current], a")?.focus():s&&a.focus()}a.onclick=()=>o(!d.classList.contains("drawer-open")),e.addEventListener("keydown",t=>{t.key==="Escape"&&d.classList.contains("drawer-open")&&o(!1,!0)}),e.addEventListener("click",t=>{d.classList.contains("drawer-open")&&!a.contains(t.target)&&o(!1,!0)})}var Rt=Ht(Ct());var $e=`* {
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
  gap: var(--unit);
  border-radius: var(--radius);
}
button:hover {
  background: var(--raised);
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
  font-size: var(--lg);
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
  font-size: var(--sm);
}
#open {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  font-size: var(--sm);
  font-weight: 600;
  padding: 10px var(--space-4);
}
#open:hover {
  background: #f2c2a6;
}
.toolbar {
  height: 54px;
  gap: var(--space-3);
  background: #212327;
  padding: 0 25px;
  font-size: var(--sm);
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
  margin: 0 0 var(--space-3);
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
  border-radius: var(--radius-control);
}
.empty h2 {
  font-size: 15px;
  margin: var(--space-4) 0 var(--unit);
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
  margin-top: var(--space-4);
  border: 1px solid var(--edge);
  border-left: 3px solid var(--color);
  padding: var(--space-3);
  font-size: var(--sm);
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
  font-size: var(--xs);
}
.local {
  display: flex;
  align-items: center;
  gap: var(--unit);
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
  gap: var(--space-4);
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
  border-radius: var(--radius);
  box-shadow: 0 4px 20px #0006;
  font-size: var(--sm);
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
    padding: 0 var(--space-3);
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
  gap: var(--unit);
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
  margin-bottom: var(--unit);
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
  margin-top: var(--unit);
  color: var(--muted);
  font-size: 13px;
  white-space: pre-wrap;
}
dialog {
  background: #202226;
  color: inherit;
  border: 1px solid #414348;
  border-radius: var(--radius-control);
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
  margin: var(--space-4) 0 5px;
  padding: 0 var(--space-3);
  border-left: 3px solid;
  font:
    17px/1.5 Georgia,
    serif;
}
#source {
  margin: 0 0 20px 15px;
  color: var(--muted);
  font-size: var(--xs);
  overflow-wrap: anywhere;
}
dialog label {
  font-size: var(--sm);
}
dialog textarea {
  display: block;
  font: inherit;
  font-size: var(--sm);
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
  margin: var(--unit) 0;
}
#feedback:empty {
  display: none;
}
.editactions {
  margin-top: var(--space-4);
}
.editactions button {
  font-size: 13px;
  padding: var(--unit);
}
#remove {
  color: #e5aca1;
}
#save {
  margin-left: auto;
  background: #e7b090;
  color: #25201d;
  padding-inline: var(--space-4);
}
@media (max-width: 430px) {
  .toolbar {
    gap: var(--space-1);
    padding-inline: var(--unit);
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
  border-radius: var(--radius);
  box-shadow: 0 10px 26px #0006;
  padding: var(--space-3);
  max-height: calc(100dvh - 135px);
  overflow: auto;
}
#options label {
  display: block;
  font-size: var(--xs);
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
  margin-bottom: var(--unit);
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
  padding: var(--unit) var(--space-4);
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
  padding: var(--space-1);
}
#elapsed {
  font-size: var(--xs);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
#quick-actions {
  position: fixed;
  z-index: 10;
  padding: var(--space-1);
  border-radius: var(--radius);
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
  gap: var(--unit);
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
  font-size: var(--sm);
  background: var(--rt-bg, #181a1e);
  color: inherit;
  border: 1px solid var(--edge);
  border-radius: 4px;
  padding: 7px;
}
#quick-actions form button {
  justify-self: end;
  font-size: 13px;
  padding: var(--space-1) 10px;
  color: var(--accent);
}
#tracker[open]{inset:0;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0}
.intro{margin:12vh auto;padding:36px;max-width:550px}.intro h2{font:34px Georgia,serif;margin:var(--space-4) 0}.intro p{color:var(--muted);line-height:1.7}.intro button,#study-tools button,#results button{padding:var(--unit);border:1px solid var(--edge)}.night .paper canvas{filter:invert(.92) hue-rotate(180deg)}#study-dialog{width:min(540px,96vw)}#study-tools,#results{display:flex;flex-wrap:wrap;align-items:center;gap:var(--unit);margin:14px 0}#results p,#results textarea{width:100%;white-space:pre-wrap}i,.logo,.empty i{background:transparent}#quick-actions svg{background:transparent}.trackhead:has(#back[hidden]){display:none}
#reminder{font-size:var(--xs);color:var(--muted)}.tools #open{font-size:13px;padding:6px 9px;background:transparent;color:inherit}.quick-buttons button,.logo,.empty i{background:transparent}
@media(max-width:550px){.tools #open{font-size:0;gap:0}.controls{gap:1px}}
#nav-wrap{position:relative}#nav-popup{position:absolute;right:0;top:100%;min-width:155px;z-index:6;background:var(--rt-card,#202226);border:1px solid var(--edge);border-radius:7px;padding:5px}#nav-popup button{display:block;width:100%;text-align:left;padding:var(--unit)}
#comment-tip{position:fixed;z-index:7;pointer-events:none;background:color-mix(in srgb,var(--annotation) 15%,var(--rt-card,#202226));border:1px solid color-mix(in srgb,var(--annotation) 52%,transparent);border-left:3px solid var(--annotation);padding:var(--unit) var(--space-3);border-radius:6px;max-width:min(290px,90vw);max-height:30vh;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;font-size:var(--sm)}
#pdf-settings label,#pdf-settings select{display:block;margin:6px 0}#file-exports button{padding:var(--unit)}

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
        font-size: var(--lg);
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
        gap: var(--space-1);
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
        gap: var(--space-1);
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
        padding: 20px var(--space-3);
        border-right: 1px solid var(--bd);
        position: sticky;
        top: 0;
        height: 100vh;
        flex-shrink: 0;
      }
      nav h1 {
        font-size: 18px;
        margin: 0 var(--unit) var(--space-4);
      }
      nav a {
        display: block;
        padding: var(--unit) 10px;
        border-radius: var(--radius);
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
        padding: var(--space-6);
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
        margin: 0 0 var(--space-4);
        font-size: 22px;
      }
      h3 {
        margin: 20px 0 10px;
        font-size: var(--base);
      }
      .card {
        background: var(--card);
        border: 1px solid var(--bd);
        border-radius: var(--radius-control);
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
        gap: var(--space-3);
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
        gap: var(--space-3);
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
        border-radius: var(--radius);
        padding: var(--space-1) var(--space-3);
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
        color: var(--on-action);
      }
      button.sm {
        padding: var(--space-1) var(--unit);
        font-size: var(--sm);
      }
      .row {
        display: flex;
        gap: var(--unit);
        flex-wrap: wrap;
        align-items: center;
        margin-top: var(--unit);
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
        padding: 2px var(--space-3);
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
        padding: var(--space-4);
        z-index: 20;
      }
      #modal form {
        background: var(--card);
        border-radius: var(--radius-control);
        padding: 18px;
        width: 100%;
        max-width: 420px;
        max-height: 90vh;
        overflow: auto;
        display: grid;
        gap: var(--unit);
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
        gap: var(--unit);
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
          padding: var(--space-4) 14px 90px;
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
        font-size: var(--lg);
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: var(--unit);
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
        gap: var(--space-1);
        padding: var(--unit) 2px;
        background: var(--card2);
        border-radius: var(--radius);
        font-size: var(--xs);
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
        gap: var(--unit);
        margin-top: var(--space-3);
      }
      .ws div {
        background: var(--card2);
        border-radius: var(--radius);
        padding: var(--unit) 10px;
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
        padding: var(--unit) 10px;
        border-radius: var(--radius);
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
        margin-top: var(--space-3);
      }
      .bst .card:last-child .k {
        font-size: var(--lg);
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
        margin: var(--space-4) auto 0;
      }
      .art {
        display: grid;
        gap: var(--unit);
        padding: 18px 20px;
        background: var(--card);
        border: 1px solid var(--bd);
        border-left: 3px solid var(--ac);
        border-radius: 4px var(--radius-control) var(--radius-control) 4px;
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
        font-size: var(--xs);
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
        font-size: var(--xs);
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
        gap: var(--space-3);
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
        gap: var(--space-3);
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
        padding: var(--unit) 10px;
        border: 1px solid var(--bd);
        border-radius: var(--radius);
      }
      .srcs legend {
        font-size: var(--xs);
        color: var(--mu);
        padding: 0 var(--space-1);
      }
      .ck {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: var(--unit);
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
        font-size: var(--base);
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
          padding: var(--space-4) var(--unit);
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
          font-size: var(--lg);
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
          gap: var(--space-1);
          padding: var(--unit) var(--space-4);
          border-right: 0;
          border-bottom: 1px solid var(--bd);
          background: var(--bg);
          overflow-x: auto;
        }
        body.nt nav h1 {
          margin: 0 var(--space-3) 0 0;
          font-size: var(--base);
          white-space: nowrap;
        }
        body.nt nav a {
          margin: 0;
          white-space: nowrap;
          padding: 6px var(--space-3);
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
        margin-bottom: var(--space-3);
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
        font-size: var(--xs);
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
        gap: var(--unit);
        margin-bottom: var(--space-3);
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
        gap: var(--space-3);
        padding: var(--unit) 0;
        border-bottom: 1px solid var(--bd);
      }
      .srow:last-child {
        border-bottom: 0;
      }
      .srow input[type='range'] {
        width: 160px;
        padding: 0;
      }
    .wkn{justify-content:space-between}.wkn [data-act="wn"]{margin-left:auto;order:5}.ws,.tl,.quote,.last{text-align:center}.last .book{max-width:360px;margin:auto}.last .cov{margin:auto}.ic:empty{display:none}.row:has(#resume-pdf){justify-content:center}.nav-icon{width:18px;height:18px;stroke:currentColor;stroke-width:1.5;fill:none;background:transparent}.last .book{display:flex;flex-direction:column;align-items:center}.last h3,.last .bi{text-align:center}.goal,.tl,.ws{text-align:center}.goals{text-align:center;margin:var(--space-6) auto;max-width:840px}.goals .row{justify-content:center}.goals .card{border:1px solid var(--bd);box-shadow:none}

/* Online cover choices share the compact registration scale. */
.online-covers{display:grid;gap:var(--unit);min-width:0}.online-cover-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap}.registration-body .online-cover-heading label{display:flex;align-items:center;gap:var(--unit);font-size:var(--sm)}.online-cover-heading input[type=checkbox]{width:16px;min-width:16px;height:16px;flex:none;padding:0}.online-cover-heading button{display:inline-flex;align-items:center;gap:var(--unit);padding:var(--unit) var(--space-3)}.online-cover-heading svg{width:16px;height:16px}.online-covers>small,.online-covers>[role=status]{font-size:var(--xs);color:var(--secondary);margin:0}.online-covers>[role=status]:empty,.online-cover-results:empty{display:none}.online-cover-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4);padding:var(--unit) 0}.online-cover-card{display:grid;align-content:start;justify-items:center;gap:var(--unit);min-width:0;padding:var(--unit);border:1px solid transparent;border-radius:var(--radius-control);background:transparent;text-align:center}.online-cover-card[aria-pressed=true]{border-color:var(--highlight);background:var(--surface)}.online-cover-card img{width:100%;max-width:88px;height:120px;object-fit:contain;border-radius:4px}.online-cover-card strong,.online-cover-card small{width:100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:var(--xs);line-height:1.4;overflow-wrap:anywhere}.online-cover-card small{color:var(--secondary)}.online-cover-card[hidden]{display:none}@media(max-width:400px){.online-cover-results{gap:var(--unit)}.online-cover-heading{gap:var(--unit)}.online-cover-card{padding:var(--space-1)}.online-cover-card img{height:104px}}

/* Shared components */
body{font:400 var(--base)/1.5 var(--sans);color:var(--ink);background:var(--ground)}
button,input,select,textarea{font-family:inherit}
button,a[data-nav],input,select,textarea{transition:background-color var(--fast),color var(--fast),border-color var(--fast)}
button,input,select,textarea{border-radius:var(--radius)}
:where(button,a,input,select,textarea,summary):focus-visible{outline:2px solid var(--brand);outline-offset:3px}
.card,dialog,#options,#nav-popup,#quick-actions{border:1px solid var(--rule);border-radius:var(--radius);box-shadow:none;background:var(--surface)}
.card{padding:var(--space-6);margin-block:var(--space-4)}.grid,.bgrid,.row{gap:var(--unit)}
h1,h2,.ht{font:650 var(--xl)/1.15 var(--sans);letter-spacing:-.035em}
h3{font:600 var(--lg)/1.35 var(--sans);margin:var(--space-6) 0 var(--unit)}.mu,.local,footer{color:var(--secondary);font-size:var(--xs)}
button.pri,#intro-open,#save{background:var(--highlight);color:var(--neutral);border:1px solid transparent}
button.pri:hover,#intro-open:hover,#save:hover{background:color-mix(in srgb,var(--highlight) 94%,var(--on-action))}
.lucide{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;background:transparent}
header,.toolbar,aside,footer,#nv,#reader{border-color:var(--rule)}header,aside,footer,#nv{background:var(--surface)}
header{height:72px;padding-inline:var(--space-8)}.toolbar{background:var(--ground);height:56px}
.brand,.ht{color:var(--ink)}.logo,.asidehead>i,#nv a.on,.brand strong{color:var(--brand)}
#nv a{padding:var(--unit) var(--space-4);gap:var(--space-4);border-radius:var(--radius)}#nv a.on{background:color-mix(in srgb,var(--brand) 10%,var(--ground))}
#hd{padding-bottom:var(--space-4);border-bottom:1px solid var(--rule);margin-bottom:var(--space-6)}
#pg>h3:first-child{margin-top:0}.dot.strong,.dot.normal{background:var(--brand)}.dot.low,.dot.weak{background:var(--highlight)}
#pg .wk .ws,.last{padding-block:var(--space-4)}.trackhead{background:var(--surface)}
#reader{background:var(--ground)}
.intro{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(200px,.9fr);align-items:center;gap:48px;max-width:960px;margin:clamp(32px,10vh,104px) auto;padding:clamp(24px,5vw,64px);border:1px solid var(--rule);border-radius:24px;background:var(--surface)}
.intro h2{font:600 clamp(32px,4.4vw,64px)/1.06 var(--sans);letter-spacing:-.055em;max-width:12ch;margin:0 0 var(--space-6);text-wrap:balance}
.intro p{font:400 var(--base)/1.6 var(--sans);color:var(--secondary);margin:0 0 var(--space-8);max-width:40ch}
#intro-open{display:inline-flex;padding:var(--space-3) var(--space-6);min-height:48px;font-size:var(--sm);font-weight:650;gap:var(--unit)}
.intro .reading-art{width:100%;height:auto;fill:none;stroke:none;color:var(--brand);overflow:visible}
#read-help,.product,.filename{font-size:var(--sm)}
#nav-popup:not([hidden]),#options:not([hidden]),#study-dialog[open]{animation:appear 180ms ease-out}
@keyframes appear{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:680px){header{height:56px;padding-inline:var(--space-4)}.intro{gap:var(--space-6);margin:var(--space-6) auto;padding:var(--space-8) var(--space-6);grid-template-columns:1fr}.intro .reading-art{grid-row:1;width:112px}.intro h2{font-size:32px;max-width:none;margin-bottom:var(--space-4)}.intro p{margin-bottom:var(--space-6)}.card{padding:var(--space-4)}.toolbar{height:48px}#nv a{padding:var(--unit)}.ht{font-size:var(--lg)}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none;transition:none;scroll-behavior:auto}}
body.nt #nv { justify-content: safe center; }
.page-theme{display:flex;align-items:center;gap:var(--space-1);font-size:var(--xs);color:var(--secondary)}.page-theme select{font:inherit;padding:6px;color:var(--ink);background:var(--surface);border:1px solid var(--rule)}
#notes h2{font:600 var(--sm)/1.4 var(--sans);margin:20px 0 var(--unit);color:var(--secondary)}
.note-list,.outline-list{list-style:none;padding:0;margin:0;width:100%}
.note-list li+li,.outline-list li+li{border-top:1px solid var(--rule)}
.note-list .note{margin:0;border:0;border-left:3px solid var(--color);border-radius:0;padding:var(--unit) var(--space-3);text-align:left;background:transparent}
#results .outline-list button{width:100%;justify-content:space-between;text-align:left;border:0;border-radius:4px;min-height:40px}
.outline-list small{white-space:nowrap;color:var(--secondary)}.outline-list .outline-list{padding-left:var(--space-4);border-left:1px solid var(--rule)}
.note-list button:hover,#results .outline-list button:hover{background:var(--raised)}
#colors,.quick-colors{flex-wrap:wrap}.quick-colors{max-width:9rem}
@media(max-width:680px){.page-theme span{display:none}.page-theme select{max-width:60px}.toolbar .tools{gap:2px}}
header .filename{display:flex;max-width:calc(100% - 64px)}
header #dashboard{margin-inline-start:auto;width:44px;height:44px;color:var(--brand)}
header #dashboard svg{width:24px;height:24px}
.toolbar .tools{margin-inline-start:auto}
#pg .row,.bgrid,.grid{gap:var(--space-3)}
#pg .last{margin-block:var(--space-6)}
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
#exit-reader-focus{color:var(--brand);padding:var(--space-1) var(--unit)}
#reading-dates{color:var(--secondary);white-space:normal}
footer:has(#reading-dates:not([hidden])){height:auto;min-height:32px;flex-wrap:wrap}
#pdf-settings label:has(input[type=checkbox]){display:flex;align-items:center;gap:var(--unit);margin:var(--space-3) 0}
#session-history .hi{display:flex;align-items:center;gap:var(--space-4);flex-wrap:wrap;padding:var(--space-3) 0}
#session-history .hi button{margin-inline-start:12px;padding:6px var(--space-3)}
#session-history summary{padding-block:var(--space-3);cursor:pointer}
.session-layout,.focus #pg{max-width:920px;margin-inline:auto}.session-layout .row,.focus #pg .row{justify-content:center;gap:var(--space-3)}.session-layout h2,.session-layout h3{text-align:center}
header #find-open{margin-left:auto;min-height:40px;min-width:40px}header #dashboard{margin-left:var(--unit)}
#find-bar:not([hidden]){display:flex;align-items:center;gap:var(--unit);width:min(100%,640px);align-self:center;padding:var(--unit) var(--space-3);background:var(--surface);border-bottom:1px solid var(--rule)}
#find-query{flex:1;min-width:0;font:inherit;border:0;background:transparent;color:var(--ink);padding:var(--unit)}#find-count{font-size:var(--xs);color:var(--secondary);max-width:32%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#find-bar button,#page-theme{min-width:32px;min-height:32px}
::highlight(pdf-find){background:#f7bd57;color:#171717}
@media(max-width:480px){.session-layout .row>button{flex:1 1 112px}#find-bar{gap:2px}#find-query{font-size:var(--sm)}}
.hex-control,#quick-actions .hex-control{display:flex;align-items:center;gap:var(--space-1);width:100%;margin-top:var(--unit);padding:0}
.hex-control input{min-width:0;width:6.5rem;flex:1;padding:6px;border:1px solid var(--chosen,var(--rule));border-radius:6px;font:14px monospace;background:var(--surface);color:var(--ink)}
.hex-control button,#quick-actions .hex-control button{width:auto;padding:6px;font-size:var(--xs)}
.toolbar .controls{position:static;transform:none;margin-inline:auto}
.toolbar .tools{margin-inline-start:0}
.reader-zoom{display:flex;align-items:center;gap:var(--space-1);margin-inline-start:8px;padding-inline-start:8px;border-inline-start:1px solid var(--rule)}
.reader-zoom #zoom{min-width:5ch;text-align:center;font-variant-numeric:tabular-nums}
@media(max-width:760px){
 .toolbar:not(.reader-focus .toolbar){height:auto;flex-wrap:wrap;justify-content:center;padding-block:var(--space-1);gap:var(--space-1) var(--space-3)}
 .toolbar .controls{margin-inline:0}
}

.reader-focus .toolbar,.reader-focus footer{display:none}
.reader-focus #reader{padding:0}
.reader-focus aside:not([hidden]){display:flex;position:absolute;right:8px;top:64px;bottom:8px;z-index:12;width:min(336px,94vw);border:1px solid var(--rule);border-radius:var(--radius-control);overflow:auto}
#focus-dock{position:fixed;z-index:16;top:0;left:50%;transform:translateX(-50%);padding:var(--unit) 0}
#focus-tools{position:relative;display:flex;align-items:center;padding:var(--space-1);max-width:98vw;overflow:auto;border-radius:14px;background:var(--surface);border:1px solid var(--rule);box-shadow:0 2px 12px #0002;transition:opacity .18s,transform .18s}
#focus-tools button{width:36px;height:36px;flex:none}
#focus-dot{height:12px;width:12px;border-radius:50%}
#focus-zoom{font-size:.75rem;font-variant-numeric:tabular-nums}
#focus-handle{position:absolute;left:50%;top:0;transform:translateX(-50%);width:72px;height:22px}
#focus-handle span{background:var(--secondary);width:32px;height:3px;border-radius:4px}
#focus-dock.retracted #focus-tools{opacity:0;transform:translateY(-110%);pointer-events:none}
#focus-dock.retracted{width:80px;height:24px}
#focus-dock[data-position=side]{right:0;left:auto;top:50%;transform:translateY(-50%);padding:0 var(--unit)}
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
#write-dialog{width:min(360px,94vw)}#write-dialog textarea{display:block;width:100%;margin:var(--unit) 0 var(--space-4)}
@media(max-width:480px){#focus-tools button{width:32px}}
@media(prefers-reduced-motion:reduce){#focus-tools{transition:none}}

/* Shared geometry across the dashboard, library, sessions and reader. */
.card,.shelf,.art,.intro{border-radius:20px}
dialog,#options,#nav-popup,#quick-actions,#find-bar,.book .cov{border-radius:var(--radius-card)}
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

.number-control{display:inline-flex;align-items:center;gap:.25rem;max-width:100%;vertical-align:middle;border:1px solid var(--rule);border-radius:var(--radius-control);background:var(--surface);padding:.25rem}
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
.cover-options{border:1px solid var(--rule);border-radius:var(--radius-control);padding:1rem;margin:1rem 0}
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
.registration-upload{padding:1rem;background:var(--surface);box-shadow:var(--soft-inset);border-radius:var(--radius-card)}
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
@media(max-width:600px){.card,.settings-card,.duration-card{box-shadow:var(--soft-shadow);border-radius:var(--radius-card)}.registration-body{padding:1rem 1.25rem}.registration-footer,.registration-header{padding:1rem 1.25rem}}

.book .generated-cover{background:color-mix(in srgb,var(--highlight) 24%,var(--surface));color:var(--ink);border-color:color-mix(in srgb,var(--highlight) 35%,var(--surface))}
.book[data-kind=article] .generated-cover{background:color-mix(in srgb,var(--highlight) 40%,var(--surface));border-radius:4px var(--radius-card) 4px 4px}
.book[data-kind=article] .generated-cover::before{display:none}
.book[data-kind=article] .generated-cover::after{content:"";position:absolute;right:0;top:0;width:.875rem;height:.875rem;border-radius:0 var(--radius-control) 0 4px;background:color-mix(in srgb,var(--highlight) 65%,var(--surface))}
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
.tour-spotlight{position:fixed;z-index:0;border:2px solid var(--brand);border-radius:var(--radius-control);box-shadow:0 0 0 200vmax #0005;pointer-events:none}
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
.tour-actions [data-tour=next]{min-height:2.75rem;padding:.625rem 1rem;border-radius:var(--radius-control)}
.tour-actions [hidden]{display:none}
.tour-notice{position:fixed;bottom:1rem;left:1rem;right:1rem;z-index:40;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:var(--radius-control);padding:1rem;font-size:.875rem}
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
.calendar-guide>summary{display:flex;align-items:center;justify-content:center;gap:.375rem;width:fit-content;min-height:2rem;margin-inline:auto;padding:.25rem .5rem;cursor:pointer;list-style:none;border-radius:var(--radius)}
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
.goal-calendar-day{padding:.375rem 0;min-height:2rem;border:0;border-radius:var(--radius);box-shadow:none;background:var(--raised);color:var(--ink);font-size:.8125rem;font-variant-numeric:tabular-nums}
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
.recap-entry{display:flex;justify-content:flex-end;margin:0 0 var(--space-4)}.recap-entry button,.recap-heading button{display:inline-flex;align-items:center;justify-content:center;gap:var(--unit);font-size:var(--sm);min-height:40px}.recap-entry svg,.recap-heading svg,.recap-dialog button svg{width:18px;height:18px;flex-shrink:0}.recap-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap;margin-bottom:var(--space-4)}.recap-heading h2{margin:0}.recap-dialog{width:min(1000px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);padding:0;border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink);overflow:auto;box-sizing:border-box}.recap-dialog::backdrop{background:#000a;backdrop-filter:blur(6px)}.recap-dialog-heading{height:auto;min-height:0;position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);padding:var(--space-6);border:0;background:var(--surface)}.recap-dialog-heading p{font-size:11px;letter-spacing:.08em;color:var(--secondary);margin:0 0 var(--unit)}.recap-dialog-heading h2{font-size:24px;margin:0}.recap-dialog-heading>button{padding:var(--unit);display:grid;place-items:center;min-width:40px;min-height:40px}.recap-body{display:grid;grid-template-columns:minmax(240px,320px) minmax(0,1fr);gap:var(--space-6);padding:0 var(--space-6) var(--space-6)}.recap-controls{display:flex;flex-direction:column;gap:var(--space-4);min-width:0}.recap-controls>label,.recap-selects label,.recap-customize label:not(.recap-check){display:flex;flex-direction:column;gap:var(--unit);font-size:var(--sm)}.recap-dialog input:not([type=checkbox]),.recap-dialog select,.recap-dialog textarea{box-sizing:border-box;width:100%;min-width:0;font:inherit;border:1px solid var(--rule);border-radius:var(--radius-control);background:var(--ground);color:var(--ink);padding:var(--space-3)}.recap-selects{display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3)}.recap-customize{font-size:var(--sm)}.recap-customize summary{cursor:pointer;padding:var(--unit) 0}.recap-customize label{margin-top:var(--space-4)}.recap-check{display:flex;gap:var(--space-3);align-items:flex-start;font-size:var(--sm)}.recap-check input[type=checkbox]{width:16px;height:16px;min-width:16px;flex:0 0 16px;padding:0;margin-top:3px}.recap-explanation{color:var(--secondary);font-size:var(--xs);line-height:1.6;margin:0}.recap-controls button{display:inline-flex;gap:var(--unit);align-items:center;justify-content:center}.recap-preview-pane{border-radius:var(--radius-card);background:var(--ground);padding:var(--space-4);min-width:0}.recap-preview{max-width:340px;margin:0 auto}.recap-preview canvas{display:block;width:100%;height:auto;border-radius:var(--radius)}.recap-size{font-size:var(--xs);text-align:center;color:var(--secondary);margin:var(--space-3) 0 0}.recap-actions{position:sticky;bottom:0;z-index:2;background:var(--surface);border-top:1px solid var(--rule);height:auto;display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);padding:var(--space-4) var(--space-6);margin:0}.recap-actions>span{font-size:var(--xs);color:var(--secondary)}.recap-actions>div{display:flex;flex-wrap:wrap;gap:var(--space-3)}.recap-actions button{display:inline-flex;align-items:center;justify-content:center;gap:var(--unit);min-height:44px}.recap-dialog [hidden]{display:none!important}#recap-feedback{font-size:var(--xs);line-height:1.6;margin:0}#recap-caption-fallback textarea{min-height:160px;resize:vertical}@media(max-width:680px){.recap-dialog{width:calc(100vw - 16px);max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);border-radius:20px}.recap-dialog-heading{padding:var(--space-4)}.recap-dialog-heading h2{font-size:var(--lg)}.recap-dialog-heading p{font-size:10px}.recap-body{grid-template-columns:1fr;gap:var(--space-4);padding:0 var(--space-4) var(--space-4)}.recap-controls{gap:var(--space-3)}.recap-preview{max-width:300px}.recap-actions{padding:var(--space-3) var(--space-4);display:block}.recap-actions>span{display:none}.recap-actions>div{display:grid;grid-template-columns:1fr 1fr;gap:var(--unit)}.recap-actions button{font-size:var(--xs);padding:10px var(--unit)}.recap-entry{justify-content:center}.recap-selects{gap:var(--unit)}}@media(prefers-reduced-motion:no-preference){html:not([data-motion=off]) .recap-dialog[open]{animation:recap-in 180ms ease-out}.recap-preview canvas{transition:opacity 150ms ease-out}}

@keyframes recap-in{from{opacity:.3;transform:translateY(8px)}to{opacity:1;transform:none}}

.widget-month-day.l1,.goal-calendar-day.l1{background:var(--calendar-1);color:var(--calendar-ink-1)}

.widget-month-day.l2,.goal-calendar-day.l2{background:var(--calendar-2);color:var(--calendar-ink-2)}

.widget-month-day.l3,.goal-calendar-day.l3{background:var(--calendar-3);color:var(--calendar-ink-3)}

.widget-month-day.l4,.goal-calendar-day.l4{background:var(--calendar-4);color:var(--calendar-ink-4)}

.widget-month-day.l5,.goal-calendar-day.l5{background:var(--calendar-5);color:var(--calendar-ink-5)}

.wkg .wd.l4{--chart-ink:var(--calendar-ink-4)}.wkg .wd.l5{--chart-ink:var(--calendar-ink-5)}

/* Numeric readouts stay aligned and never interpolate their text. */
:is(.k,.big,.clk,.ws,.book,.goal-summary,.goal-calendar,.widget-number,output,input[type=number],#position,#elapsed){font-variant-numeric:tabular-nums lining-nums}
.app-dialog{width:min(440px,calc(100% - 32px));padding:var(--space-6);border:1px solid color-mix(in srgb,var(--ink) 16%,transparent);border-radius:var(--radius-card);background:var(--surface);color:var(--ink)}
.app-dialog p{margin:0 0 var(--space-6);line-height:1.6}.app-dialog .row{display:flex;justify-content:flex-end;gap:var(--unit)}.app-dialog::backdrop{background:rgb(0 0 0 / .55)}
.account-card{display:grid;gap:var(--space-3)}.account-card p{margin:0}.account-card small,.account-card output{font-size:var(--xs);color:var(--secondary)}.account-card .row{flex-wrap:wrap;gap:var(--unit)}.account-identity{overflow-wrap:anywhere}.account-dialog{width:min(440px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:var(--space-6);border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--surface);color:var(--ink)}.account-dialog::backdrop{background:#0008}.account-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4)}.account-dialog h2{font-size:var(--lg);margin:0}.account-dialog>p{font-size:var(--sm);line-height:1.6;color:var(--secondary);margin:var(--space-4) 0 var(--space-6)}.account-form{display:grid;gap:var(--space-4)}.account-form label{display:grid;gap:var(--unit);font-size:var(--sm)}.account-form input{width:100%;min-width:0;box-sizing:border-box}.account-form [role=status]{font-size:var(--xs);line-height:1.5;margin:0}.account-links{display:flex;flex-wrap:wrap;gap:var(--unit);margin-top:var(--space-4)}.account-links button,.account-dialog>header button{background:transparent;box-shadow:none;border:0;font-size:var(--xs)}.account-conflict{margin:var(--space-4) 0;padding:var(--space-4) 0;border-bottom:1px solid var(--rule)}.account-conflict h3{font-size:var(--sm);overflow-wrap:anywhere}.account-conflict pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:var(--xs);max-height:180px;overflow:auto}
.daily-streak h2{display:flex;align-items:center;gap:var(--unit)}.daily-streak svg{width:24px;color:var(--highlight)}.daily-streak output{display:block}.daily-streak input{max-width:100%}.account-form{margin-top:var(--space-4)}.account-dialog header{align-items:center}.account-dialog input{width:100%;box-sizing:border-box}.account-dialog::backdrop{backdrop-filter:blur(4px)}
.activity-session{display:block;margin-top:var(--space-1)}.pager{justify-content:center;gap:var(--space-4);margin:var(--space-4) auto}.settings-page .settings-card form,.settings-page .settings-card[open]{display:grid;gap:var(--space-3)}.settings-page{grid-template-columns:repeat(12,minmax(0,1fr))}.settings-page>.settings-section{grid-column:1/-1;min-width:0}.settings-page :is(button,input,select),.account-dialog :is(button,input){max-width:100%;box-sizing:border-box}.settings-page button,.account-dialog button,.pager button{min-height:var(--control-height);border-radius:var(--radius-control);display:inline-flex}.settings-page button:focus-visible,.account-dialog :focus-visible{outline:2px solid var(--highlight);outline-offset:2px}.account-dialog h2,.account-form [role=status]{text-align:center}.shelf-book,.activity-day{contain:layout paint}
@media(max-width:600px){.settings-page button,.account-dialog button,.pager button{min-height:44px}.setting-row{flex-wrap:wrap}}
.settings-page{column-gap:0}.settings-page :is(fieldset,details,input,select,form){min-width:0}.settings-page .settings-card{max-width:100%;overflow-wrap:anywhere}
body:has(#startup) > :is(.reader-header,#principal,#reader-progress),body:has(#tracker[open]) > :is(.reader-header,#principal,#reader-progress){visibility:hidden}
`;var Mt=`/* A shared visual language for reading, planning and the PDF tools. */
:root[data-theme]{--radius-card:24px;--radius-panel:24px;--radius-control:12px;--workspace-alpha:76%;--workspace-shade:78%}
html{isolation:isolate}html[data-wallpaper=on]::before{content:"";position:fixed;inset:0;z-index:-1;background-image:linear-gradient(color-mix(in srgb,var(--ground) var(--workspace-shade),transparent),color-mix(in srgb,var(--ground) var(--workspace-shade),transparent)),var(--workspace-image);background-size:cover;background-position:center;pointer-events:none}
html[data-wallpaper=on] body,html[data-wallpaper=on] .app,html[data-wallpaper=on] main,html[data-wallpaper=on] #reader{background:transparent}
.card,.settings-card,.book,.wk,#nv{border-radius:var(--radius-card)}.card,.settings-card,.book,.wk{border:1px solid var(--rule)}
html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-4);margin-block:24px!important}html[data-widget-layout=blocks] .tl{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--unit);min-height:144px;padding:var(--space-6) var(--space-4)}.kpi-symbol{display:none}html[data-widget-layout=blocks] .kpi-symbol{display:block;line-height:1;color:var(--brand)}.kpi-symbol svg{width:22px;height:22px;stroke-width:1.5}html[data-widget-layout=blocks] .tl .k{font-size:clamp(24px,2.8vw,36px);font-weight:600;letter-spacing:-.04em;line-height:1.25;overflow-wrap:anywhere}html[data-widget-layout=blocks] .tl .mu{font-size:13px}.study-planning{margin-block:var(--space-6)}.activity-widget{margin-block:var(--space-6);padding:var(--space-6);min-width:0}html[data-year-map=off] [data-activity-widget]{display:none}
html[data-surface-style=solid] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);box-shadow:none}
html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv,.registration-header,.registration-footer,.recap-dialog-heading,.recap-actions){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px) saturate(1.1);-webkit-backdrop-filter:blur(18px) saturate(1.1);border-color:color-mix(in srgb,var(--ink) 18%,transparent);box-shadow:0 8px 32px #00000012}
html[data-surface-style=glass] :is(.wd,.cd,.goal-calendar-day,.goal-calendar-plot,.paper){backdrop-filter:none;-webkit-backdrop-filter:none}#tracker{border-radius:0}#focus-dock{border-radius:24px}
@supports not (backdrop-filter:blur(1px)){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface)}}
@media(prefers-reduced-transparency:reduce){html[data-surface-style=glass] :is(.card,.settings-card,.book,.wk,dialog:not(#tracker),aside,.reader-header,#focus-dock,#nv){background:var(--surface);backdrop-filter:none;-webkit-backdrop-filter:none}}
.workspace-settings{display:grid;gap:var(--space-4)}.workspace-settings .setting-range,.workspace-settings .setting-row{margin:0}.workspace-note{font-size:var(--xs);color:var(--secondary);line-height:1.6;margin:0}.wallpaper-options{border:0;padding:0;margin:0}.wallpaper-options legend{font-size:var(--sm);margin-bottom:var(--space-3)}.wallpaper-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-3)}.wallpaper-grid button{display:grid;gap:var(--unit);width:100%;min-width:0;padding:6px;border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--ground);box-shadow:none;font-size:var(--xs)}.wallpaper-grid button[aria-pressed=true]{border-color:var(--highlight);outline:1px solid var(--highlight);outline-offset:1px}.wallpaper-grid img,.wallpaper-none{display:block;width:100%;height:64px;object-fit:cover;border-radius:10px}.wallpaper-none{background:var(--surface)}.workspace-upload{display:grid;gap:var(--space-3)}.workspace-upload label{display:grid;gap:var(--unit);font-size:var(--sm)}.workspace-upload input{width:100%;min-width:0;font-size:var(--xs)}.workspace-upload button{justify-self:start}.workspace-check{display:flex;align-items:flex-start;gap:var(--space-3);font-size:var(--sm)}.workspace-check input[type=checkbox]{width:16px;height:16px;flex:0 0 16px;min-width:16px;padding:0;margin-top:3px}#workspace-feedback{font-size:var(--xs);line-height:1.6}.workspace-settings [hidden]{display:none!important}
.activity-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4)}.activity-heading h2{font-size:var(--lg);line-height:1.25;margin:0}.activity-heading select{min-height:40px;border:1px solid var(--rule);background:var(--surface);color:var(--ink);border-radius:var(--radius-control);padding:var(--unit);max-width:100px}.widget-eyebrow{font-size:10px;letter-spacing:.12em;color:var(--secondary);margin:0 0 var(--unit)}.activity-totals{font-size:13px;color:var(--secondary);margin:var(--space-4) 0 var(--space-6)}.activity-scroll{overflow-x:auto;overscroll-behavior-x:contain;min-width:0;padding:var(--space-1) 3px var(--unit);scrollbar-width:thin}.activity-chart{--activity-cell:14px;position:relative;width:max-content;min-width:0}.activity-months{display:grid;grid-template-columns:repeat(var(--activity-weeks),var(--activity-cell));gap:3px;margin-bottom:var(--unit);font-size:10px;color:var(--secondary)}.activity-grid{display:grid;grid-template-rows:repeat(7,var(--activity-cell));grid-template-columns:repeat(var(--activity-weeks),var(--activity-cell));grid-auto-flow:column;gap:3px}.activity-day{appearance:none;display:block;aspect-ratio:1;min-width:0;min-height:0;width:100%;height:auto;padding:0!important;margin:0;border:0;border-radius:0;box-shadow:none!important;cursor:pointer}.activity-day.level-0,.activity-legend .level-0{background:var(--raised)}.activity-day.level-1,.activity-legend .level-1{background:var(--calendar-1,var(--highlight))}.activity-day.level-2,.activity-legend .level-2{background:var(--calendar-2,var(--highlight))}.activity-day.level-3,.activity-legend .level-3{background:var(--calendar-3,var(--highlight))}.activity-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}.activity-day:disabled{opacity:.25;cursor:default}.activity-grid>span{width:var(--activity-cell);height:var(--activity-cell);aspect-ratio:1}.activity-bottom{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap;margin-top:var(--space-4)}.activity-legend{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--secondary)}.activity-legend i{display:block;width:12px;height:12px;border-radius:3px}.activity-widget .activity-legend i{border-radius:0}.activity-bottom input{min-width:0;max-width:160px;font-size:var(--xs);color:var(--ink);background:var(--surface);border:1px solid var(--rule);border-radius:10px;padding:var(--unit)}.activity-detail{font-size:var(--xs);color:var(--secondary);line-height:1.6;margin:var(--space-4) 0 0;min-height:20px}
@media(max-width:720px){html[data-widget-layout=blocks] .overview-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3)}.activity-widget{padding:var(--space-4)}.activity-heading h2{font-size:18px}.wallpaper-grid{grid-template-columns:repeat(2,minmax(0,1fr))}html[data-widget-layout=blocks] .tl{padding:var(--space-4) var(--space-3);min-height:136px}html[data-widget-layout=blocks] .tl .mu{font-size:var(--xs)}}

:root[data-theme][data-wallpaper=on]{--secondary:var(--ink);--mu:var(--ink)}.workspace-upload>span{font-size:var(--sm)}.workspace-upload>div{display:flex;gap:var(--space-3);flex-wrap:wrap}
html[data-wallpaper=on] :is(.public-header,.public-article,.public-footer){background:var(--surface);border:1px solid var(--rule);border-radius:24px;padding:var(--space-6)}html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:color-mix(in srgb,var(--surface) var(--workspace-alpha),transparent);backdrop-filter:blur(18px)}html[data-wallpaper=on] .public-header{margin-top:var(--space-4)}html[data-wallpaper=on] .public-article{width:min(76ch,calc(100% - 32px))}html[data-wallpaper=on] .public-footer{margin-bottom:var(--space-4)}@media(prefers-reduced-transparency:reduce){html[data-wallpaper=on][data-surface-style=glass] :is(.public-header,.public-article,.public-footer){background:var(--surface);backdrop-filter:none}}
#pg .activity-widget .activity-grid button.activity-day{box-sizing:border-box;min-height:0;height:var(--activity-cell);min-width:0;width:var(--activity-cell);aspect-ratio:1;padding:0;border-radius:0}

/* Overview composition shares the same spacing, surfaces and controls as the reader. */
.overview-title,.section-title{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);margin-bottom:var(--space-6)}.overview-title h2,.section-title h2{margin:0}.overview-title button,.overview-editor-heading button{display:inline-flex;align-items:center;justify-content:center;gap:var(--unit);background:transparent;box-shadow:none;border:0;padding:var(--unit);font-size:var(--xs)}.overview-title svg,.overview-editor-heading svg,.reading-share-menu svg{width:18px;height:18px;stroke-width:1.5}.overview-editor{display:grid;gap:var(--space-4);margin-bottom:var(--space-6)}.overview-editor[hidden]{display:none!important}.overview-editor-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4)}.overview-editor-heading h3{font-size:var(--base);margin:0}.overview-editor .setting-row{margin:0}.overview-toggles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-4)}.overview-toggles .workspace-check{margin:0;line-height:1.5}.workspace-subtitle{font-size:var(--base);margin:var(--unit) 0 0}.workspace-feedback{font-size:var(--xs);line-height:1.6}
.overview-context{display:grid;grid-template-columns:repeat(auto-fit,minmax(184px,1fr));gap:var(--space-6);margin-bottom:var(--space-6)}.overview-context:has(>[data-overview-block]:not([hidden])){min-width:0}.overview-context .card{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--unit);min-height:144px;position:relative;padding:var(--space-6)}.widget-number{font-size:clamp(32px,4vw,48px);font-weight:500;letter-spacing:-.05em;line-height:1.1;font-variant-numeric:tabular-nums}.widget-label{font-size:var(--xs);color:var(--secondary)}.date-widget .widget-label:first-child,.date-widget .widget-label:last-child{text-transform:capitalize}.widget-clock-icon{position:absolute;right:16px;top:16px;color:var(--secondary)}.widget-clock-icon svg{width:18px;height:18px;stroke-width:1.5}
.overview-layout{display:grid;grid-template-columns:minmax(0,1fr) 304px;grid-template-areas:"main calendar";gap:var(--space-6);align-items:start;margin-bottom:var(--space-6)}.overview-main{grid-area:main;min-width:0;display:grid;gap:var(--space-6)}.overview-layout .overview-metrics{margin:0!important}.overview-layout .study-planning{margin:0}.overview-calendar{grid-area:calendar;min-width:0;margin:0;padding:var(--space-6)}.overview-main:has(>[data-overview-block=metrics]):has(>[data-overview-block=goals]){min-width:0}html[data-calendar-position=left] .overview-layout{grid-template-columns:304px minmax(0,1fr);grid-template-areas:"calendar main"}html[data-calendar-position=bottom] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-show-calendar=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main"}html[data-show-week=off][data-show-goals=off] .overview-main{display:none}html[data-show-week=off][data-show-goals=off] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"calendar"}html[data-show-week=off][data-show-goals=off][data-show-calendar=off] .overview-layout{display:none}
html[data-widget-layout=blocks] .overview-layout .tl{min-height:120px;padding:var(--space-6) var(--space-4)}html[data-widget-layout=blocks] .kpi-symbol{color:var(--ink)}.widget-calendar-heading{display:flex;align-items:center;justify-content:space-between;gap:var(--unit)}.widget-calendar-heading h2{font-size:var(--sm);font-weight:500;text-transform:capitalize;margin:0;text-align:center}.widget-calendar-heading button,.widget-calendar-footer button{border:0;background:transparent;box-shadow:none;padding:var(--unit);min-height:36px;font-size:var(--xs)}.widget-calendar-heading svg{width:16px;height:16px}.widget-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--space-1);margin:var(--space-6) 0 var(--space-4)}.widget-month-grid>span{font-size:10px;color:var(--secondary);text-align:center;margin-bottom:var(--space-1)}#pg .widget-month-grid .widget-month-day{min-height:0;min-width:0;width:100%;aspect-ratio:1;padding:0;border:0;border-radius:6px;box-shadow:none;font-size:var(--xs);font-variant-numeric:tabular-nums}.widget-month-day.l0{background:var(--raised);color:var(--ink)}.widget-month-day[aria-current=date]{box-shadow:inset 0 0 0 1px currentColor!important}.widget-month-day[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:1px}.widget-month-day[data-future=true]{opacity:.5}.widget-calendar-footer{display:flex;justify-content:space-between;align-items:center;gap:var(--unit)}.widget-calendar-footer .activity-legend{gap:var(--space-1)}.widget-calendar-footer .activity-legend i{width:10px;height:10px;border-radius:2px}.widget-month-detail{font-size:11px;line-height:1.6;color:var(--secondary);margin:var(--space-4) 0 0;min-height:36px}html[data-calendar-position=bottom] .overview-calendar{width:100%;max-width:none}html[data-calendar-position=bottom] .widget-month-grid{max-width:448px;margin-inline:auto}html[data-calendar-position=bottom] .widget-month-detail{text-align:center}
html[data-show-date=off] [data-overview-block=date],html[data-show-clock=off] [data-overview-block=clock],html[data-show-time=off] [data-overview-block=time],html[data-show-calendar=off] [data-overview-block=calendar],html[data-show-week=off] [data-overview-block=week],html[data-show-metrics=off] [data-overview-block=metrics],html[data-show-goals=off] [data-overview-block=goals],html[data-show-last=off] [data-overview-block=last],html[data-show-continue=off] [data-overview-block=continue]{display:none!important}html[data-show-date=off][data-show-clock=off][data-show-time=off] .overview-context{display:none}html[data-show-metrics=off] .overview-metrics,html[data-show-goals=off] .study-planning{margin:0!important}
.reading-share-menu{position:relative;flex:none}.reading-share-menu>summary{list-style:none;display:grid;place-items:center;width:40px;min-height:40px;cursor:pointer;border-radius:var(--radius-control)}.reading-share-menu>summary::-webkit-details-marker{display:none}.reading-share-menu>summary:hover{background:var(--raised)}.reading-share-menu>summary:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.reading-share-menu>div{position:absolute;z-index:6;right:0;top:calc(100% + 8px);min-width:240px;max-width:calc(100vw - 48px);padding:var(--unit);border:1px solid var(--rule);border-radius:var(--radius-card);background:var(--surface);box-shadow:0 8px 24px #0002}.reading-share-menu button{display:flex;align-items:center;gap:var(--space-3);border:0;background:transparent;box-shadow:none;width:100%;text-align:left;font-size:var(--sm);padding:var(--space-3)}
.activity-day.level-4,.activity-legend .level-4{background:var(--calendar-4)}.activity-day.level-5,.activity-legend .level-5{background:var(--calendar-5)}
@media(max-width:1100px){.overview-layout,html[data-calendar-position=left] .overview-layout{grid-template-columns:minmax(0,1fr);grid-template-areas:"main" "calendar"}html[data-calendar-position=left] .overview-layout{grid-template-areas:"calendar" "main"}.widget-month-grid{max-width:448px;margin-inline:auto}.widget-month-detail{text-align:center}}
@media(max-width:480px){.overview-title{gap:var(--unit)}.overview-title button{padding:var(--unit) 0}.overview-toggles{gap:var(--space-4) var(--unit);font-size:var(--xs)}.overview-toggles .workspace-check{font-size:var(--xs);gap:var(--unit)}.overview-calendar{padding:var(--space-4)}.overview-context{grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:var(--space-4)}.overview-context .card{padding:var(--space-6) var(--space-4);min-height:128px}.overview-editor{padding:var(--space-4)}.widget-number{font-size:36px}}
.overview-title:empty{display:none}#hd [data-overview-customize]{display:inline-flex;align-items:center;gap:var(--unit);border:0;box-shadow:none;background:transparent;padding:var(--unit);font-size:var(--xs);margin-left:auto}#hd [data-overview-customize] svg{width:16px;height:16px}html[data-widget-layout=blocks] .overview-layout .overview-metrics{margin:0!important}html[data-widget-layout=blocks] .overview-layout .card.tl{margin:0;box-shadow:none;min-height:120px;padding:var(--space-6) var(--space-4)}.overview-layout .goal-summary{margin:0}.overview-context .card{box-shadow:none}
.library-title{display:none}#hd .reading-share-menu{margin-left:auto}#hd .reading-share-menu button{font-size:var(--sm)}#hd .reading-share-menu summary svg{width:20px;height:20px}
.time-widget .widget-number{font-size:clamp(22px,3vw,36px);white-space:nowrap;letter-spacing:-.04em}@media(max-width:480px){.overview-context .time-widget{grid-column:1/-1;min-height:104px}}
#hd .library-share{display:inline-flex;align-items:center;justify-content:center;gap:var(--unit);margin-left:auto;background:transparent;box-shadow:none;border:0;padding:var(--unit);font-size:var(--sm)}#hd .library-share svg{width:18px;height:18px}@media(max-width:480px){#hd .library-share{font-size:var(--xs);max-width:200px}}

.overview-main>[data-overview-block=week] .wk{margin:0}
html[data-show-week=off][data-show-goals=off] .overview-calendar{width:100%;max-width:448px;justify-self:center}
.manual-reading-entry{display:flex;justify-content:center;margin-block:var(--space-4)}.manual-reading-entry button{display:inline-flex;align-items:center;gap:var(--unit);font-size:var(--sm)}.manual-reading-entry svg{width:16px;height:16px}.manual-reading-dialog{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:var(--space-6);border:1px solid var(--rule);border-radius:24px;background:var(--surface);color:var(--ink)}.manual-reading-dialog::backdrop{background:#0008;backdrop-filter:blur(4px)}.manual-reading-dialog [hidden]{display:none!important}.manual-reading-dialog form{margin:0}.manual-reading-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-4);height:auto;min-height:0;padding:0;margin:0 0 var(--space-6);border:0;background:transparent}.manual-reading-heading h2{font-size:var(--lg);margin:0}.manual-reading-book{font-size:var(--xs);color:var(--secondary);margin:var(--unit) 0 0;overflow-wrap:anywhere}.manual-reading-heading>button{border:0;box-shadow:none;background:transparent;padding:var(--unit);display:grid;place-items:center}.manual-reading-heading svg{width:18px;height:18px}.manual-reading-fields{display:grid;gap:var(--space-4)}.manual-reading-dialog label{display:grid;gap:var(--unit);font-size:var(--sm);min-width:0}.manual-reading-dialog input{box-sizing:border-box;width:100%;min-width:0;background:var(--ground);color:var(--ink);border:1px solid var(--rule);border-radius:var(--radius-control);padding:var(--space-3);font:inherit}.manual-reading-quantities{display:grid;grid-template-columns:1fr 1fr;gap:var(--space-4)}.manual-reading-hint{font-size:var(--xs);line-height:1.6;color:var(--secondary);margin:0}.manual-reading-position summary{font-size:var(--xs);cursor:pointer;padding:var(--unit) 0}.manual-reading-position label{margin:var(--unit) 0 var(--space-4)}.manual-reading-actions{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);padding:0;margin:var(--space-6) 0 0;border:0;background:transparent;height:auto}.manual-reading-actions>div,.manual-reading-delete>div{display:flex;gap:var(--space-3);flex-wrap:wrap;justify-content:flex-end;margin-left:auto}.manual-reading-dialog button{font-size:var(--sm)}.manual-reading-error{font-size:var(--xs);line-height:1.6;margin:var(--space-4) 0 0}.manual-reading-delete{display:grid;gap:var(--space-4)}.manual-reading-delete>p{margin:0}@media(max-width:420px){.manual-reading-dialog{padding:var(--space-4);border-radius:20px}.manual-reading-quantities{gap:var(--space-3)}.manual-reading-actions{gap:var(--unit)}.manual-reading-dialog button{font-size:var(--xs)}}
`;var At=`/* Palette values are shared by the landing page, reader and dashboard. */
:root,html[data-theme="all-black"] {color-scheme:dark;--ground:#080808;--surface:#111111;--ink:#EDEDED;--highlight:#3B82F6;--on-action:#101114}
html[data-theme="all-black"],html:not([data-theme]){--panel-raised:#171717}
html[data-theme="midnight-slate"]{color-scheme:dark;--ground:#0F172A;--surface:#1E293B;--ink:#F8FAFC;--highlight:#38BDF8;--on-action:#101114}
html[data-theme="warm-sepia"]{color-scheme:light;--ground:#F5EFE6;--surface:#EAE0D5;--ink:#2C2621;--highlight:#D97706;--on-action:#19120a}
html[data-theme="all-white"]{color-scheme:light;--ground:#FFFFFF;--surface:#F4F4F5;--ink:#09090B;--highlight:#18181B;--on-action:#fff}
:root{
 --success:light-dark(#17623a,#4ade80);--danger:light-dark(#982e36,#f87171);--warning:light-dark(#795000,#e8bc75);
 --raised:var(--panel-raised,color-mix(in srgb,var(--surface) 92%,var(--ink)));--secondary:color-mix(in srgb,var(--ink) 76%,var(--surface));
 --rule:color-mix(in srgb,var(--ink) 25%,var(--surface));--brand:color-mix(in srgb,var(--highlight) 65%,var(--ink));--neutral:var(--on-action);
 --bg:var(--ground);--card:var(--surface);--card2:var(--raised);--tx:var(--ink);--mu:var(--secondary);--bd:var(--rule);--ac:var(--highlight);
 --rt-bg:var(--bg);--rt-card:var(--card);--rt-card2:var(--card2);--rt-tx:var(--tx);--rt-mu:var(--mu);--rt-bd:var(--bd);--rt-ac:var(--ac);
 --control-height:40px;--touch-height:44px;--hairline:1px;--focus-width:2px;--weight-medium:600;--control-shadow:none;
 --space-1:.25rem;--unit:.5rem;--space-3:.75rem;--space-4:1rem;--space-6:1.5rem;--space-8:2rem;
 --radius:8px;--radius-control:12px;--radius-card:16px;--radius-panel:var(--radius-card);--shadow:0 .5rem 2rem #0002;--fast:160ms;
 --z-base:0;--z-bar:5;--z-menu:16;--z-modal:24;--z-toast:32;
 --sans:Inter,"Segoe UI",system-ui,sans-serif;--mono:ui-monospace,monospace;--xs:.75rem;--sm:.875rem;--base:1rem;--lg:1.25rem;--xl:1.75rem;
 accent-color:var(--highlight);background:var(--ground);color:var(--ink)
}
*,*::before,*::after{box-sizing:border-box}
:where(main,section,article,aside,header,nav,.row,.grid,.bgrid,.bi)>*{min-width:0}
:focus-visible{outline:3px solid var(--brand);outline-offset:2px}
.skip-link,.sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
.skip-link:focus{position:fixed;inset:.5rem auto auto .5rem;width:auto;height:auto;clip-path:none;padding:.75rem;background:var(--surface);color:var(--ink);z-index:var(--z-toast)}
.theme-select{min-height:2.25rem;max-width:11rem;padding:.25rem .5rem;border:1px solid var(--rule);border-radius:var(--radius);background:var(--surface);color:var(--ink)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

:root{--ease:cubic-bezier(.22,1,.36,1);--reading-font:var(--sans);--reading-size:18px;--reading-line:1.75;--duration-fast:160ms}
html[data-motion=off] *,html[data-motion=off] *::before,html[data-motion=off] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}


:root[data-theme]{--soft-shadow:5px 5px 12px light-dark(#00000018,#00000048),-4px -4px 10px light-dark(#ffffffb0,#ffffff08);--soft-inset:inset 3px 3px 7px light-dark(#00000018,#00000040),inset -3px -3px 7px light-dark(#ffffffa0,#ffffff08)}
`;var zt=`<!doctype html>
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
`;var Tt=`"use strict";(()=>{var H=(e,t,a)=>()=>{if(a)throw a[0];try{return e&&(t=e(e=0)),t}catch(o){throw a=[o],o}};var fa=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(a){throw t=0,a}};var R,S=H(()=>{R={flame:\`<svg aria-hidden="true"
  class="lucide lucide-flame"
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
  <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
</svg>
\`,share:\`<svg aria-hidden="true"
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
\`}});function Ge({action:e="",recap:t=!1,label:a,icon:o,variant:n="secondary",extra:s=""}){let r=t?"data-reading-recap":\`data-act="\${e}"\`;return\`<button type="button" class="ui-button ui-button--\${n} \${s}" \${r}>\${o}<span>\${a}</span></button>\`}function pe(e,t=""){return\`<div class="settings-heading ui-section-header"><h2>\${e}</h2>\${t?\`<p>\${t}</p>\`:""}</div>\`}function bt(e){return\`<span class="ui-badge">\${e}</span>\`}var kt=H(()=>{"use strict";S()});function We(){return window.parent.records}function Qe(){try{return JSON.parse(We().getItem(Ue)||"[]").slice(-100)}catch{return[]}}function wa(e,t){let a=Qe().slice(-99);a.push({quando:new Date().toISOString(),origem:e,erro:t}),We().setItem(Ue,JSON.stringify(a))}async function se(e,t){try{return await We().setItemAsync(e,t),{ok:!0,dados:void 0}}catch(a){let o=a instanceof DOMException&&a.name==="QuotaExceededError"?"EXCEDIDO_LIMITE":"LOCAL_INDISPONIVEL";return e!==Ue&&wa("Grava\\xE7\\xE3o local",o),{ok:!1,erro:o}}}var Ue,Pe=H(()=>{"use strict";S();Ue="readtrack.diagnostico"});function te(e){let t=new Date(e);return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/864e5}function Xe(e,t=Date.now()){let a=te(t),o=new Map,n=e.set||{},s=Math.max(1,Number(n.habitTarget)||1),r=n.habitUnit||"activity",p=Math.max(1,Number(n.habitChapter)||10),m=0,c=0;function b(w){return o.has(w)||o.set(w,{pages:0,minutes:0,finished:0}),o.get(w)}for(let w of e.sessions){let M=te(w.startTime);if(M>a)continue;let L=b(M);L.pages+=w.pagesRead||0,L.minutes+=(w.duration||0)/6e4,M>=a-27&&w.pagesRead>0&&w.duration>0&&(m+=w.pagesRead,c+=w.duration/6e4)}for(let w of e.books)w.status==="done"&&w.finishDate&&b(te(w.finishDate+"T12:00:00")).finished++;let P=c?m/c:0,g=new Set;for(let[w,M]of o){let L=Math.max(M.pages,M.minutes*P),T={pages:L,minutes:Math.max(M.minutes,P?M.pages/P:0),chapters:L/p,finished:M.finished};(r==="activity"?M.pages||M.minutes||M.finished:T[r]>=s)&&g.add(w)}let v=n.habitFrequency||"daily",$=Math.max(1,Math.min(7,Number(n.habitTimes)||3)),D=Number(n.habitAnchor)||a,I=0;for(let w=0;w<4;w++){let M=0,L=0;for(let T=0;T<7;T++){let ee=a-w*7-T;v==="alternate"&&(ee-D)%2!==0||(L++,g.has(ee)&&M++)}I+=(4-w)*Math.min(1,M/(v==="weekly"?$:L))}let V=[...g].filter(w=>w<a).sort((w,M)=>M-w);return{strength:Math.round(I*10),pause:g.has(a)&&V.length?a-V[0]-1:0,rate:P}}function yt(e,t,a=Date.now()){let o=te(a),n=e.totalPages-e.currentPage,s=t.filter(c=>c.bookId===e.id&&te(c.startTime)>o-14&&te(c.startTime)<=o&&c.pagesRead>0);if(!(n>0)||!s.length)return null;let r=s.reduce((c,b)=>Math.min(c,te(b.startTime)),o),p=s.reduce((c,b)=>c+b.pagesRead,0)/(o-r+1),m=new Date(a);return m.setDate(m.getDate()+Math.ceil(n/p)),{date:m,rate:p}}function $t(e){let t=new Map([...e.books,...e.articles].map(n=>[n.id,n.title])),a=n=>{let s=String(n??"");return/^[\\s]*[=+@-]/.test(s)&&(s="'"+s),'"'+s.replaceAll('"','""')+'"'},o=[["Data local","Leitura","P\\xE1ginas","Minutos","Ciclos Pomodoro"]];for(let n of e.sessions)o.push([new Date(n.startTime).toLocaleDateString("pt-BR"),t.get(n.bookId),n.pagesRead,Math.round(n.duration/6e4),n.pomodoroCycles||0]);return"\\uFEFF"+o.map(n=>n.map(a).join(";")).join(\`\\r
\`)}function xt(e,t=new Date){if(!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(e))throw Error("Escolha um hor\\xE1rio v\\xE1lido.");let a=new Date(t),[o,n]=e.split(":").map(Number);a.setHours(o,n,0,0),a<=t&&a.setDate(a.getDate()+1);let s=p=>String(p).padStart(2,"0"),r=a.getFullYear()+s(a.getMonth()+1)+s(a.getDate())+"T"+s(o)+s(n)+"00";return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ReadTrack//Leitura//PT","BEGIN:VEVENT","UID:rotina-diaria@readtrack.com.br","DTSTAMP:"+t.toISOString().replace(/[-:]/g,"").replace(/\\.\\d{3}/,""),"DTSTART:"+r,"DURATION:PT15M","RRULE:FREQ=DAILY","SUMMARY:Hora de ler","BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:Hora de ler","END:VALARM","END:VEVENT","END:VCALENDAR",""].join(\`\\r
\`)}var Mt=H(()=>{"use strict";S()});function Ze(e,t,a=new Date,o=!1){let n=new Map;for(let g of e){let v=xe(new Date(g.startTime)),$=n.get(v)||{pages:0,minutes:0,books:new Set};$.pages+=Math.max(0,Number(g.pagesRead)||0),$.minutes+=Math.max(0,Number(g.duration)||0)/6e4,$.books.add(g.bookId),n.set(v,$)}let s=new Date(a),r=xe(s),p=n.get(r)||{pages:0,minutes:0,books:new Set},m=g=>{let v=n.get(g);return!v||!(v.minutes||v.pages)?!1:!t||(t.type==="minDay"?v.minutes:v.pages)>=t.target};m(r)||s.setDate(s.getDate()-1);let c=new Set,b=0;for(;;){if(!m(xe(s))){let g=new Date(s);g.setDate(g.getDate()-(g.getDay()+6)%7);let v=new Date(s);v.setDate(v.getDate()-1);let $=xe(g);if(!o||c.has($)||!m(xe(v)))break;c.add($)}b++,s.setDate(s.getDate()-1)}s.setTime(a.getTime());let P=0;for(let g=0;g<7;g++)P+=n.get(xe(s))?.minutes||0,s.setDate(s.getDate()-1);return{...p,status:m(r)?"Conclu\\xEDdo":b?"Pendente":"Sem sequ\\xEAncia",streak:b,average:Math.round(P/7),key:r}}function Dt(e,t,a){let o=Ze(e.sessions,t,a,e.set?.habitFreeze),n=document.createElement("canvas");n.width=1080,n.height=1920;let s=n.getContext("2d");s.fillStyle="#142620",s.fillRect(0,0,1080,1920);function r(m,c,b,P="#f6f4e8"){s.fillStyle=P,s.font="500 "+b+"px system-ui",s.fillText(m,84,c,912)}return r("ReadTrack",160,42),r(a.toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"}),370,48),r("Meu dia de leitura",480,78),r(o.pages+" p\\xE1ginas",740,116),r(Math.round(o.minutes)+" minutos de leitura",850,56),[...e.books,...e.articles].filter(m=>o.books.has(m.id)).slice(0,3).forEach((m,c)=>{r(m.title,1050+c*145,52),r(m.author||"",1110+c*145,36,"#afd1bd")}),r(o.streak+" dias em sequ\\xEAncia",1620,65,"#ffd18b"),r("M\\xE9dia dos \\xFAltimos 7 dias \\xB7 "+o.average+" min/dia",1730,36),new Promise((m,c)=>n.toBlob(b=>b?m(b):c(Error("Falha ao gerar a imagem.")),"image/png"))}var xe,Ct=H(()=>{"use strict";S();xe=e=>[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("-")});function St(e={}){let t={};for(let a of["publisher","edition","isbn","publicationYear"]){let o=e[a]??"";if(!["string","number"].includes(typeof o))throw Error("Dados bibliogr\\xE1ficos inv\\xE1lidos.");t[a]=String(o).trim()}if(t.publicationYear&&!/^[1-9]\\d{3}$/.test(t.publicationYear))throw Error("Informe um ano com quatro d\\xEDgitos.");if(t.isbn){let a=t.isbn.replace(/[-\\s]/g,"").toUpperCase();if(!(/^\\d{9}[\\dX]$/.test(a)?[...a].reduce((n,s,r)=>n+(s==="X"?10:+s)*(10-r),0)%11===0:/^\\d{13}$/.test(a)&&[...a].reduce((n,s,r)=>n+ +s*(r%2?3:1),0)%10===0))throw Error("ISBN inv\\xE1lido. Confira os d\\xEDgitos da edi\\xE7\\xE3o.");t.isbn=a}return t}var Tt=H(()=>{"use strict";S()});function Pt(e){if(typeof e!="string"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(e)||e<"1970-01-01")throw Error("Escolha uma data v\\xE1lida.");let[t,a,o]=e.split("-").map(Number),n=new Date(t,a-1,o);if(ba(n)!==e||n.getTime()<0)throw Error("Escolha uma data v\\xE1lida.");return n.getTime()}var ba,Et=H(()=>{"use strict";S();ba=(e=new Date)=>\`\${e.getFullYear()}-\${String(e.getMonth()+1).padStart(2,"0")}-\${String(e.getDate()).padStart(2,"0")}\`});function re(e,t=""){if(e==null)return t;if(typeof e!="string")throw Error("Campo de texto inv\\xE1lido.");return e}function B(e,t=0){if(e==null||e==="")return t;if(!["number","string"].includes(typeof e))throw Error("Campo num\\xE9rico inv\\xE1lido.");let a=Number(e);if(!Number.isFinite(a)||a<0||a>Number.MAX_SAFE_INTEGER)throw Error("Campo num\\xE9rico inv\\xE1lido.");return a}function me(e){let t=re(e);if(!/^[a-zA-Z0-9_.:-]+$/.test(t))throw Error("Identificador inv\\xE1lido.");return t}function ka(e){return typeof e=="string"&&/^data:image\\/(?:png|jpeg|webp|gif);base64,[a-zA-Z0-9+/]+={0,2}$/.test(e)?e:""}function Fe(e){let t=re(e);if(t&&(!/^\\d{4}-\\d{2}-\\d{2}$/.test(t)||!Number.isFinite(Date.parse(t+"T00:00:00Z"))||new Date(t+"T00:00:00Z").toISOString().slice(0,10)!==t))throw Error("Data inv\\xE1lida.");return t}function ya(e){let t=re(e);if(t&&!/^[a-zA-Z0-9+/]+={0,2}$/.test(t))throw Error("Arquivo PDF inv\\xE1lido no backup.");return t}function $a(e,t=!0){if(!W(e)||!Array.isArray(e.books)||!Array.isArray(e.sessions))throw Error("Biblioteca inv\\xE1lida.");let a=new Set;function o(c,b){if(!W(c))throw Error("Documento inv\\xE1lido.");let P=me(c.id);if(a.has(P))throw Error("Identificadores de documentos duplicados.");a.add(P);let g=ka(c.cover);if(t&&c.cover&&!g)throw Error("A capa deve ser uma imagem local PNG, JPEG, WebP ou GIF.");let v={...c,...St(c),id:P,kind:b,cover:g};for(let $ of["title","author","category","summary","otherSources","pdfName","startDate","finishDate"])v[$]=re(c[$]);if(v.startDate=Fe(c.startDate),v.finishDate=Fe(c.finishDate),!v.title.trim())throw Error("Documento sem t\\xEDtulo.");for(let $ of["totalPages","currentPage","pdfPage","lastReadAt","createdAt"])c[$]!==void 0&&(v[$]=Math.floor(B(c[$])));if(v.totalPages=B(c.totalPages),!Number.isInteger(v.totalPages))throw Error("O total de p\\xE1ginas deve ser inteiro.");if(v.currentPage=v.totalPages?Math.min(v.totalPages,B(c.currentPage)):B(c.currentPage),v.status=["todo","doing","paused","done","dropped"].includes(c.status)?c.status:"todo",c.pdfKey&&(v.pdfKey=me(c.pdfKey)),c.pdfData&&(v.pdfData=ya(c.pdfData)),c.sources!==void 0&&!Array.isArray(c.sources))throw Error("Fontes do artigo inv\\xE1lidas.");return v.sources=(c.sources||[]).map(me),v}let n=e.books.map(c=>o(c,"book"));if(e.articles!==void 0&&!Array.isArray(e.articles))throw Error("Artigos inv\\xE1lidos.");let s=(e.articles||[]).map(c=>o(c,"article")),r=e.sessions.map(c=>{if(!W(c))throw Error("Sess\\xE3o inv\\xE1lida.");let b={...c,id:me(c.id),startTime:B(c.startTime),duration:B(c.duration),pagesRead:B(c.pagesRead),startPage:B(c.startPage),endPage:B(c.endPage),pomodoroCycles:B(c.pomodoroCycles)};return c.source==="manual"&&(b.manualDate=Fe(c.manualDate),b.startTime=Pt(b.manualDate),b.pomodoroCycles=0),c.bookId&&(b.bookId=me(c.bookId)),b});if(e.goals!==void 0&&!Array.isArray(e.goals))throw Error("Metas inv\\xE1lidas.");let p=(e.goals||[]).map(c=>{if(!W(c)||!["pagesDay","minDay","hoursWeek","booksMonth","booksYear"].includes(c.type))throw Error("Meta inv\\xE1lida.");return{...c,id:me(c.id),name:re(c.name),deadline:Fe(c.deadline),target:Math.max(1,B(c.target)),manual:!!c.manual}}),m={};if(e.set!==void 0&&!W(e.set))throw Error("Configura\\xE7\\xF5es inv\\xE1lidas.");for(let[c,b]of Object.entries(e.set||{}))!["__proto__","constructor","prototype"].includes(c)&&["string","boolean","number"].includes(typeof b)&&(m[c]=b);m.nav=["lado","mini","topo","topo-mini"].includes(m.nav)?m.nav:"lado";for(let c of["work","short","long","cycles"])m[c]!==void 0&&(m[c]=Math.min(c==="cycles"?24:240,Math.max(1,B(m[c],1))));return{...e,books:n,articles:s,sessions:r,goals:p,set:m}}function xa(e){if(!Array.isArray(e))throw Error("Destaques inv\\xE1lidos.");return e.map(t=>{if(!W(t)||!Array.isArray(t.rects)||B(t.page)<1)throw Error("Destaque inv\\xE1lido.");for(let a of t.rects)if(!Array.isArray(a)||a.length!==4||a.some(o=>typeof o!="number"||!Number.isFinite(o)))throw Error("Posi\\xE7\\xE3o do destaque inv\\xE1lida.");return{...t,page:B(t.page),text:re(t.text),comment:re(t.comment),color:re(t.color,"Amarelo")}})}function Ma(e){if(e===null)return null;if(!W(e)||!["work","short","long"].includes(e.mode))throw Error("Pomodoro inv\\xE1lido.");let t={mode:e.mode,bookId:e.bookId?me(e.bookId):null,running:!!e.running,done:!!e.done};for(let a of["startPage","startedAt","rem","readMs","cycles"])t[a]=B(e[a]);e.phaseDuration!==void 0&&(t.phaseDuration=B(e.phaseDuration)),e.cycleTarget!==void 0&&(t.cycleTarget=Math.min(24,Math.max(1,Math.round(B(e.cycleTarget,4)))));for(let a of["wStart","end"])t[a]=e[a]===null||e[a]===void 0?null:B(e[a]);return t}function et(e){if(!W(e)||e.schema!=="1"||Object.values(e).some(a=>typeof a!="string"))throw Error("Formato de backup inv\\xE1lido.");let t={...e};for(let[a,o]of Object.entries(e))if(a==="readtrack_v1")t[a]=JSON.stringify($a(JSON.parse(o)));else if(a.startsWith("knowledge-os.highlights.v1."))t[a]=JSON.stringify(xa(JSON.parse(o)));else if(a.startsWith("page-writing.")){let n=JSON.parse(o);if(!Array.isArray(n))throw Error("Textos de p\\xE1gina inv\\xE1lidos.");for(let s of n)if(!W(s)||typeof s.text!="string"||typeof s.key!="string"||B(s.page)<1||!["x","y","w"].every(r=>typeof s[r]=="number"&&Number.isFinite(s[r])&&s[r]>=0&&s[r]<=1))throw Error("Texto de p\\xE1gina inv\\xE1lido.")}else if(a.startsWith("bookmarks.")){let n=JSON.parse(o);if(!Array.isArray(n)||n.some(s=>!Number.isInteger(s)||s<1))throw Error("Marcadores inv\\xE1lidos.")}else if(a==="readtrack_timer")t[a]=JSON.stringify(Ma(JSON.parse(o)));else if(a==="reader.hoverComments"){if(!["off","full","short"].includes(JSON.parse(o)))throw Error("Prefer\\xEAncia de coment\\xE1rio inv\\xE1lida.")}else if(a.startsWith("offset.")){let n=JSON.parse(o);if(!W(n)||!["x","y","page","zoom"].every(s=>n[s]===void 0||typeof n[s]=="number"&&Number.isFinite(n[s])&&n[s]>=0))throw Error("Posi\\xE7\\xE3o de leitura inv\\xE1lida.")}return t}var W,tt=H(()=>{"use strict";S();Tt();Et();W=e=>e&&typeof e=="object"&&!Array.isArray(e)});function ie(e,t,a){let o=URL.createObjectURL(new Blob([t],{type:a})),n=document.createElement("a");n.href=o,n.download=e,n.click(),setTimeout(()=>URL.revokeObjectURL(o),3e4)}var At=H(()=>{"use strict";S();tt()});function jt(e){return se("readtrack_v1",JSON.stringify(e))}var Nt=H(()=>{"use strict";S();Pe()});function Bt(e){return se("readtrack_v1",JSON.stringify(e))}var It=H(()=>{"use strict";S();Pe()});function at(e){return se("readtrack_v1",JSON.stringify(e))}var Rt=H(()=>{"use strict";S();Pe()});function Lt(e){let{KEY:t,GT:a,PER:o,uid:n,dk:s,nonnegative:r,activityLevel:p,dailyCalendarGoal:m,clock:c,rdMs:b,tNew:P,tStart:g,tPause:v,tSave:$,render:D,go:I,save:V,findItem:w,V:M,bcard:L}=e,T=h=>[...e.S.books,...e.S.articles].find(l=>l.pdfKey===h),ee=!1;async function Le(h){if(ee)throw Error("Aguarde a grava\\xE7\\xE3o do registro.");ee=!0;try{let l=parent.readTrackManualTransition(e.S,h,new Date,e.T?.bookId);if(!(await jt(l)).ok)throw Error("N\\xE3o foi poss\\xEDvel salvar. Verifique o espa\\xE7o dispon\\xEDvel e tente novamente.");e.S=l,D()}finally{ee=!1}}window.pdfReader={findPdf:T,readingActions:Te,refreshFromRecords(){let h=parent.records.getItem(t);if(h){let u=parent.validateReadTrack(JSON.parse(h),!1);e.S={...u,set:{...e.S.set,...u.set}}}document.querySelector("dialog[open]")||document.activeElement?.matches("input,textarea,select")||D()},manualReadingSnapshot(h,l){let u=l?e.S.sessions.find(x=>x.id===l&&x.source==="manual"):null;if(l&&!u)throw Error("Registro manual n\\xE3o encontrado.");let y=w(u?.bookId||h);if(!y&&!u)throw Error("Livro n\\xE3o encontrado.");return{book:{id:y?.id||u.bookId,title:y?.title||"Livro removido",totalPages:y?.totalPages||0,currentPage:y?.currentPage||0,exists:!!y},session:u?{id:u.id,manualDate:u.manualDate,startTime:u.startTime,pagesRead:u.pagesRead,duration:u.duration}:null}},saveManualReading(h,l,u){return Le({type:u?"edit":"create",id:u||n(),bookId:h,input:l})},removeManualReading(h){return Le({type:"remove",id:h})},activitySnapshot(){return{sessions:e.S.sessions,books:e.S.books,articles:e.S.articles}},monthlyShareSnapshot(){let h=u=>({id:u.id,title:u.title,author:u.author,category:u.category,status:u.status,finishDate:u.finishDate,cover:u.cover}),l=u=>({id:u.id,bookId:u.bookId,startTime:u.startTime,pagesRead:u.pagesRead,duration:u.duration,source:u.source,pomodoroCycles:u.pomodoroCycles});return{books:e.S.books.map(h),articles:e.S.articles.map(h),sessions:e.S.sessions.map(l)}},goalCalendarSnapshot(){let h={};for(let u of e.S.sessions){let y=s(u.startTime),x=h[y]||(h[y]={p:0,ms:0,n:0,pomodoroSessions:0});x.p+=r(u.pagesRead),x.ms+=r(u.duration),x.n++,u.source!=="manual"&&x.pomodoroSessions++}for(let u of Object.values(h))u.level=p(u.ms,u.p);let l=m();return{today:s(Date.now()),days:h,goal:l?{type:l.type,target:l.target}:null}},goalTypes:()=>Object.entries(a),async createQuickGoal(h,l){if(!Object.hasOwn(a,h)||!Number.isFinite(l)||l<=0||l>1e6||(h==="hoursWeek"?l%.5!==0:!Number.isInteger(l)))throw Error("Meta inv\\xE1lida.");let u={id:n(),type:h,target:l,name:"",deadline:"",manual:!1,period:o[h]},y={...e.S,goals:[u,...e.S.goals],set:{...e.S.set,...["pagesDay","minDay"].includes(h)?{calendarGoal:u.id}:{}}};if(!(await Bt(y)).ok)throw Error("N\\xE3o foi poss\\xEDvel salvar a meta.");e.S=y,D()},refreshLibrary(){e.cur==="lib"&&D()},currentView:()=>e.cur,navigate(h){["dash","lib","read","stats","hist","set"].includes(h)&&I(h)},focusActive:()=>e.focus,startDate(h){return T(h)?.startDate||""},position(h){return T(h)?.pdfPage||1},visit(h,l,u,y){let x=T(h);x||(x={id:n(),pdfKey:h,title:l.replace(/\\.pdf$/i,""),author:"",category:"",totalPages:u,currentPage:0,status:"doing",startDate:s(Date.now()),finishDate:"",createdAt:Date.now(),cover:"",notes:""},e.S.books.push(x)),(!x.startDate||e.S.lastPdf!==x.id||!x.lastReadAt||x.pdfPage!==y||x.currentPage!==y||x.totalPages!==u)&&(x.startDate||=s(Date.now()),e.S.lastPdf=x.id,x.lastReadAt=Date.now(),x.pdfPage=y,x.totalPages=u,x.currentPage=y,V())},status(h){let l=!!e.T&&!!T(h)&&e.T.bookId===T(h).id;return{same:l,busy:!!e.T,running:l&&e.T.running,done:l&&e.T.done,elapsed:l?c(b()):"",remaining:l?c(e.T.running?e.T.end-Date.now():e.T.rem,!0):"",phase:l?e.T.done?"Conclu\\xEDdo":e.T.mode==="work"?"Leitura":"Descanso":""}},start(h){let l=T(h);!l||e.T&&e.T.bookId!==l.id||(e.T||P(l.id),g(),D())},pause(){v(),D()},finish(h){$(h),D()},dashboard(){D()}};let z=window.pdfReader,ue=new Map;z.persistBook=async h=>{let l=e.S.books.slice(),u=l.findIndex(x=>x.id===h.id);u<0?l.push(h):l[u]=h;let y={...e.S,books:l};try{if(!(await at(y)).ok)throw Error("Grava\\xE7\\xE3o indispon\\xEDvel.")}catch{delete h.pdfData;try{if(!(await at(y)).ok)throw Error("Grava\\xE7\\xE3o indispon\\xEDvel.")}catch{throw Error("Armazenamento local cheio. N\\xE3o foi poss\\xEDvel salvar o cadastro.")}}e.S=y,h.pdfData&&ue.delete(h.pdfKey)},z.cacheOpenFile=async(h,l,u)=>{let y=T(h);if(!y)return!1;if(y.pdfData)return!y.cover&&y.coverMode!=="generated"&&(y.cover=u,V()),!0;ue.set(h,l);let x=await z.encode(l),O=T(h);if(!O)return!1;let $e={...O,cover:O.coverMode==="generated"?"":O.cover||u,pdfName:l.name,pdfData:x};return await z.persistBook($e),!!$e.pdfData},z.prepare=async(h,l)=>{let u;try{u=await z.inspect(h)}catch{throw Error("PDF inv\\xE1lido ou protegido. Escolha outro arquivo.")}let y=T(u.pdfKey);if(y&&y.id!==l)throw Error("Este PDF j\\xE1 est\\xE1 vinculado a "+y.title+". Edite a ficha desse livro.");let x=await z.encode(h);return ue.set(u.pdfKey,h),{...u,pdfData:x}};function Te(h,l=!1){return l?h?.pdfKey?'<div class="row" style="justify-content:center"><button id="resume-pdf">Abrir leitor de PDF</button></div>':"":h?.pdfKey?'<section class="card"><div class="row"><button class="pri" id="resume-pdf">Abrir leitor de PDF</button></div><p class="mu" role="status" id="pdf-status">'+(h.pdfData?"":"PDF vinculado por refer\\xEAncia. Pode ser necess\\xE1rio localiz\\xE1-lo novamente.")+'</p><label id="locate-pdf" hidden>Vincular ou localizar PDF<input id="locate-file" type="file" accept=".pdf,application/pdf"></label></section>':""}let Ye=M.book,ne=M.dash;M.book=()=>Te(w(e.ob))+Ye(),M.dash=()=>{let h=[...e.S.books,...e.S.articles].filter(l=>l.lastReadAt).sort((l,u)=>u.lastReadAt-l.lastReadAt)[0];return ne(h?'<section class="last"><h2>\\xDAltima leitura</h2>'+L(h,!1)+"</section>":"")};let oe=!1;function Oe(){return w(!e.focus&&e.cur==="book"?e.ob:e.T?.bookId)}function ye(h){let l=ue.get(h.pdfKey);z.onRead?.(h,l,oe)||(document.querySelector("#pdf-status")||(e.ob=h.id,e.focus=!1,I("book")),document.querySelector("#pdf-status").textContent="PDF n\\xE3o encontrado. Selecione o arquivo para continuar.",document.querySelector("#locate-pdf").hidden=!1)}document.addEventListener("click",h=>{let l=h.target.closest("#resume-pdf,#outside-pdf");if(!l)return;oe=l.id==="outside-pdf";let u=Oe();if(u){if(oe&&!u.pdfKey){e.sel=u.id,I("read");return}ye(u)}}),document.addEventListener("change",async h=>{if(h.target.id!=="locate-file")return;let l=h.target.files[0],u=Oe(),y=document.querySelector("#pdf-status");if(!(!l||!u))try{let x=await z.prepare(l,u.id);if(u.pdfKey&&u.pdfKey!==x.pdfKey)throw Error("Este PDF n\\xE3o corresponde ao livro. Use Editar para trocar o v\\xEDnculo.");let O={...u,...x,pdfPage:u.currentPage||1};if(await z.persistBook(O),oe){D(),document.querySelector("#pdf-status")||(e.ob=u.id,e.focus=!1,I("book")),document.querySelector("#pdf-status").textContent="Arquivo localizado. Clique em Ler fora.";return}ye(O)}catch(x){y.textContent=x.message,h.target.value=""}}),z.resumeReader=()=>{let h=[...e.S.books,...e.S.articles].filter(l=>l.pdfKey).sort((l,u)=>(u.lastReadAt||0)-(l.lastReadAt||0))[0];h&&ye(h)},z.readerOpened=()=>{parent.records.setItem("reader.seen","true")},z.readingPace=h=>{let l=T(h),u=l?e.S.sessions.filter(O=>O.bookId===l.id):[],y=u.reduce((O,$e)=>O+r($e.duration),0)/6e4,x=u.reduce((O,$e)=>O+r($e.pagesRead),0);return{rate:y>0?x/y:0}}}var Ot=H(()=>{"use strict";S();Nt();It();Rt()});function nt(e,t=0){let a=Math.max(0,Number(e)||0),o=Math.max(0,Number(t)||0);if(!a&&!o)return 0;let n=a/6e4;return n<15?1:n<30?2:n<60?3:n<120?4:5}var Ft,qt=H(()=>{"use strict";S();Ft=["Sem leitura","Menos de 15 min","15\\u201329 min","30\\u201359 min","60\\u2013119 min","120 min ou mais"]});function Da(e,t,a){return new Promise(o=>{let n=t.activeElement,s=t.createElement("dialog");s.className="app-dialog",s.setAttribute("aria-label",a?"Confirmar a\\xE7\\xE3o":"Aviso");let r=t.createElement("p");r.textContent=e;let p=t.createElement("div");p.className="row";let m=!1;if(a){let b=t.createElement("button");b.type="button",b.textContent="Cancelar",b.onclick=()=>s.close(),p.append(b)}let c=t.createElement("button");c.type="button",c.textContent=a?"Confirmar":"Entendi",c.onclick=()=>{m=!0,s.close()},p.append(c),s.append(r,p),t.body.append(s),s.addEventListener("close",()=>{s.remove(),n?.isConnected&&n.focus({preventScroll:!0}),o(m)},{once:!0}),s.showModal(),(a?p.firstChild:c).focus()})}function ot(e,t=document){return Da(e,t,!0)}var Vt=H(()=>{"use strict";S()});var rn=fa(()=>{S();kt();Pe();Mt();Ct();At();tt();Ot();qt();Vt();var k=e=>document.querySelector(e),le="readtrack_v1",it="readtrack_timer",d={books:[],articles:[],sessions:[],goals:[],set:{}},i=null;try{let e=parent.records.getItem(le);e&&(d=Object.assign(d,parent.validateReadTrack(JSON.parse(e),!1))),i=parent.validateReadTrackTimer(JSON.parse(parent.records.getItem(it)))}catch{}d.articles=d.articles.map(e=>({...e,kind:"article"}));var j=()=>{try{parent.records.setItem(le,JSON.stringify(d))}catch{}},Y=()=>{try{i?parent.records.setItem(it,JSON.stringify(i)):parent.records.removeItem(it)}catch{}};d.set=Object.assign({bg:"preto",ac:"#efb28c",ct:70,work:25,short:5,long:15,cycles:4,shelf:"claro",nav:"lado"},d.set);var De=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),C=e=>{let t=new Date(e);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")},f=e=>String(e??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),K=e=>{let t=parent.readTrackNumbers.minutes(e);return t>=60?Math.floor(t/60)+"h"+String(t%60).padStart(2,"0"):t+" min"},dt=(e,t=!1)=>parent.readTrackNumbers.clock(e,t),Ce=e=>parent.readTrackNumbers.percent(e.currentPage,e.totalPages),pt={todo:"Quero ler",doing:"Lendo",paused:"Pausado",done:"Conclu\\xEDdo",dropped:"Abandonado"},Jt={c:"Personalizado",365:"\\xDAltimos 12 meses",7:"\\xDAltimos 7 dias",30:"\\xDAltimos 30 dias",90:"\\xDAltimos 90 dias",y:"Este ano",all:"Todo o per\\xEDodo"},fe={pagesDay:"P\\xE1ginas por dia",minDay:"Minutos por dia",hoursWeek:"Horas por semana",booksMonth:"Livros por m\\xEAs",booksYear:"Livros por ano"},Ca=[["dash","","Vis\\xE3o geral"],["lib","","Biblioteca"],["read","","Pomodoro"],["reader","","Leitor de PDF"],["stats","","Estat\\xEDsticas"],["hist","","Hist\\xF3rico"],["set","","Configura\\xE7\\xF5es"]],Sa={dash:"Vis\\xE3o geral",lib:"Minha biblioteca",read:"Pomodoro e leitura",pomo:"Pomodoro e leitura",stats:"Estat\\xEDsticas",hist:"Hist\\xF3rico",goals:"Metas",set:"Configura\\xE7\\xF5es",book:"Livro",bookhist:"Hist\\xF3rico do livro",artd:"Artigo"},lt="book",ve="all",A=0,J="dash",Z="30",qe="day",X="",Ne=!1,de=!1,_=null,we="",F=!1,ze=!1,Se="",ce="",He="rec",Q="",Be="",ke="",ge="",U=e=>Number.isFinite(Number(e))?Math.max(0,Number(e)):0,be=e=>({p:e.reduce((t,a)=>t+U(a.pagesRead),0),ms:e.reduce((t,a)=>t+U(a.duration),0),n:e.length,c:e.reduce((t,a)=>t+U(a.pomodoroCycles),0)}),Je=(e,t)=>{let a=new Date(e);return t==="month"?C(e).slice(0,7):t==="week"?(a.setDate(a.getDate()-(a.getDay()+6)%7),C(a)):C(e)},Kt=()=>Z==="c"&&ke?new Date(ke+"T23:59:59").getTime():1/0,mt=e=>{if(e==="c"&&Be)return new Date(Be+"T00:00").getTime();if(e==="c"&&(e="all"),e==="all")return d.sessions.length?Math.min(...d.sessions.map(a=>a.startTime)):Date.now();let t=new Date;return e==="y"?t.setMonth(0,1):t.setDate(t.getDate()-(e-1)),t.setHours(0,0,0,0),t.getTime()};function Ta(){let e=new Set(d.sessions.map(o=>C(o.startTime))),t=new Date,a=0;for(e.has(C(t))||t.setDate(t.getDate()-1);e.has(C(t));)a++,t.setDate(t.getDate()-1);return a}function Pa(){try{let e=new(window.AudioContext||window.webkitAudioContext),t=e.createOscillator(),a=e.createGain();t.connect(a),a.connect(e.destination),t.frequency.value=880,a.gain.setValueAtTime(.25,e.currentTime),a.gain.exponentialRampToValueAtTime(.001,e.currentTime+1),t.start(),t.stop(e.currentTime+1)}catch{}}var G=e=>d.books.find(t=>t.id===e)||d.articles.find(t=>t.id===e),ae=e=>Math.max(1,+d.set[e]||25)*6e4,ht=()=>i.readMs+(i.running&&i.mode==="work"?Date.now()-i.wStart:0);function ct(e){let t=G(e);i={bookId:t?t.id:null,startPage:t?t.currentPage:0,startedAt:Date.now(),mode:"work",running:!1,rem:ae("work"),phaseDuration:ae("work"),cycleTarget:Math.max(1,Math.round(+d.set.cycles||4)),readMs:0,cycles:0,wStart:null,end:null}}function _t(){i&&(!i.running&&i.mode==="work"&&i.wStart===null&&!i.readMs&&!i.cycles&&(i.rem=ae("work"),i.phaseDuration=i.rem,i.cycleTarget=Math.max(1,Math.round(+d.set.cycles||4))),Y())}function Ve(){if(i.running||i.done)return;i.mode==="work"&&i.wStart===null&&!i.readMs&&!i.cycles&&(i.rem=ae("work"),i.phaseDuration=i.rem,i.cycleTarget=Math.max(1,Math.round(+d.set.cycles||4)));let e=Date.now();i.running=!0,i.end=e+i.rem,i.mode==="work"&&(i.wStart=e),Y()}function Ae(){if(!i||!i.running)return;let e=Date.now();i.rem=Math.max(0,i.end-e),i.mode==="work"&&(i.readMs+=e-i.wStart),i.running=!1,Y()}function Ke(){if(!i){document.title!=="ReadTrack"&&(document.title="ReadTrack");return}i.phaseDuration||=ae(i.mode),i.cycleTarget||=Math.max(1,Math.round(+d.set.cycles||4));let e=i.running?Math.max(0,i.end-Date.now()):i.rem,t=dt(e,!0),a=k("#tmr"),o=k("#rd"),n=k("#ring");a&&a.textContent!==t&&(a.textContent=t);let s=dt(ht());if(o&&o.textContent!==s&&(o.textContent=s),n){let p=parent.readTrackNumbers.ring(e,i.phaseDuration,i.done);parseFloat(n.style.strokeDashoffset)!==p&&(n.style.strokeDashoffset=String(p))}let r=i.running?t+" \\xB7 ReadTrack":"ReadTrack";document.title!==r&&(document.title=r)}function Ea(){if(!i||i.done)return;let e=Date.now();if(i.mode==="work"){if(ht()<1e3)return;if(i.running&&(i.readMs+=e-i.wStart),i.cycles++,i.cycles>=(i.cycleTarget||+d.set.cycles||4)){i.done=!0,i.running=!1,i.rem=0,Y();return}i.mode=i.cycles%4===0?"long":"short"}else i.mode="work";i.rem=ae(i.mode),i.phaseDuration=i.rem,i.running&&(i.end=e+i.rem,i.wStart=i.mode==="work"?e:null),Y()}function Yt(e){Ae();let t=G(i.bookId);if(t){e=t.totalPages?Math.min(t.totalPages,Math.max(0,+e||0)):Math.max(0,+e||0);let a=Math.max(0,e-i.startPage),o=i.readMs;(o>0||a>0)&&d.sessions.push({id:De(),bookId:t.id,startPage:i.startPage,endPage:e,pagesRead:a,startTime:i.startedAt,endTime:Date.now(),duration:o,pomodoroCycles:i.cycles,completed:i.cycles>=1}),t.currentPage=e,t.lastReadAt=Date.now(),t.pdfKey&&(t.pdfPage=Math.max(1,e)),t.totalPages>0&&e>=t.totalPages?(t.status="done",t.finishDate=t.finishDate||C(Date.now())):e>0&&(t.status="doing",t.startDate=t.startDate||C(Date.now())),j()}i=null,Y(),Ne=!1}function Gt(){if(!i||!i.running)return;let e=!1;for(;Date.now()>=i.end;){if(i.mode==="work"){if(i.readMs+=i.end-i.wStart,i.cycles++,i.cycles>=(i.cycleTarget||+d.set.cycles||4)){i.done=!0,i.running=!1,i.rem=0,e=!0;break}i.mode=i.cycles%4===0?"long":"short"}else i.mode="work";let t=i.end;i.mode==="work"&&(i.wStart=t),i.phaseDuration=ae(i.mode),i.end=t+i.phaseDuration,e=!0}e&&(Pa(),Y(),(J==="read"||F)&&q()),Ke(),Ie()}setInterval(Gt,500);var Ut=matchMedia("(prefers-reduced-motion:reduce)"),he=0;function Wt(){let e=window.frameElement?.closest("dialog");return!!i?.running&&!i.done&&!!k("#tmr")&&!document.hidden&&(!e||e.open)&&!Ut.matches&&document.documentElement.dataset.motion!=="off"}function Qt(){he=0,Wt()&&(Ke(),he=requestAnimationFrame(Qt))}function Ie(){Wt()?he||(he=requestAnimationFrame(Qt)):he&&(cancelAnimationFrame(he),he=0)}Ut.addEventListener("change",Ie);new MutationObserver(Ie).observe(document.documentElement,{attributes:!0,attributeFilter:["data-motion"]});document.addEventListener("visibilitychange",()=>{Gt(),Ke(),Ie()});var Re=(e,t)=>{let a=Ce(e),o=parent.readTrackCover(e);return\`<div class="card book\${t?" full c":""}" data-kind="\${e.kind==="article"?"article":"book"}" data-status="\${f(e.status)}"><div class="cov\${e.cover?"":" generated-cover"}" style="--cover-hue:\${o.hue}">\${e.cover?\`<img src="\${f(parent.safeReadTrackCover(e.cover))}" alt="Capa de \${f(e.title)}" width="100" height="150" loading="lazy" decoding="async">\`:\`<span aria-hidden="true">\${o.symbol}</span>\`}</div><div class="bi"><small class="document-kind"><span class="document-type">\${e.kind==="article"?"Artigo":"Livro"}</span>\${e.category?" \\xB7 "+f(e.category):""}</small><b><button data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${f(e.id)}" >\${f(e.title)}</button></b><div class="mu">\${f(e.author)}</div><div class="bar" role="progressbar" aria-label="Progresso de leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${a}"><i style="width:\${a}%"></i></div>
<div class="mu">\${a}% \\xB7 \${t?\`<input class="pg" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}" data-id="\${f(e.id)}">\`:e.currentPage} / \${e.totalPages||"\\u2014"} p\\xE1g.\${t?" "+bt(pt[e.status]||""):""}</div>
<div class="row"><button class="sm pri" data-act="go" data-id="\${f(e.id)}">\${t?"Ler":"Continuar leitura"}</button>\${t?\`<button class="sm" data-act="\${e.kind==="article"?"edita":"edit"}" data-id="\${f(e.id)}">Editar</button><button class="sm" data-act="hist" data-id="\${f(e.id)}">Hist\\xF3rico</button><button class="sm" data-act="del" data-id="\${f(e.id)}">Excluir</button>\`:""}</div></div></div>\`},N=(e,t,a="")=>\`<div class="card tl"><span class="kpi-symbol" aria-hidden="true">\${/Tempo|hora/i.test(t)?E.read:/P\xE1ginas/i.test(t)?E.file:/Dias|sequ\xEAncia/i.test(t)?E.hist:/Metas/i.test(t)?E.goals:E.book}</span><div class="mu">\${t}</div><div class="k">\${e}</div>\${a?\`<small>\${a}</small>\`:""}</div>\`;function Aa(e=""){let t=[...d.books,...d.articles].filter(s=>s.status==="doing"),a=wt(),o=Ze(d.sessions,a,new Date,d.set.habitFreeze),n=Xe(d);return\`<div class="overview-title"><button type="button" data-overview-customize aria-expanded="false" aria-controls="overview-editor">\${E.set}<span>Personalizar</span></button></div><section id="overview-editor" class="card overview-editor" hidden aria-label="Personalizar vis\\xE3o geral"></section>
<div class="overview-context"><section class="card date-widget" data-overview-block="date" aria-label="Data atual"></section><section class="card clock-widget" data-overview-block="clock" aria-label="Hor\\xE1rio local"></section><section class="card time-widget" data-overview-block="time" aria-label="Tempo de leitura acumulado"></section></div>
<div class="overview-layout"><div class="overview-main"><section class="card daily-streak" data-overview-block="goals"><h2>\${R.flame} \${o.streak} \${o.streak===1?"dia":"dias"} em sequ\\xEAncia</h2><p>\${a?"Meta di\\xE1ria de "+f(a.target)+(a.type==="minDay"?" minutos":" p\\xE1ginas"):"Dias consecutivos de leitura"}</p><p>\${o.status} \\xB7 <strong>\${n.strength}% de for\\xE7a do h\\xE1bito</strong>\${n.pause?" \\xB7 Voltou depois de "+n.pause+" dia(s) de pausa":""}</p><div class="study-planning">\${ua()}</div><div class="story-actions"><label>Dia da publica\\xE7\\xE3o <input type="date" id="daily-date" value="\${o.key}" max="\${o.key}"></label> \${Ge({action:"daily-story",label:"Salvar para Stories",icon:R.download,variant:"primary"})}</div><output role="status" id="daily-status"></output></section><section data-overview-block="week">\${on()}</section></div><section class="card overview-calendar" data-overview-block="calendar" aria-label="Calend\\xE1rio de leitura"></section></div>
<section class="card activity-widget" data-activity-widget aria-label="Mapa anual de leitura"></section><section data-overview-block="last">\${e}</section><section data-overview-block="continue"><h2>Continuar lendo</h2>\${t.length?\`<div class="bgrid">\${t.map(s=>Re(s,!1)).join("")}</div>\`:'<div class="card mu">Nada em andamento. Cadastre um livro ou artigo na biblioteca.</div>'}</section>\`}var ja=[["all","Tudo"],["book"," Livros"],["art"," Artigos"]],Na=e=>He==="rec"?e.slice().reverse():He==="title"?e.slice().sort((t,a)=>t.title.localeCompare(a.title)):e.slice().sort((t,a)=>Ce(a)-Ce(t)),Xt=(e="Outros")=>\`<label>Categoria<select name="cat" required><option value="" disabled\${e?"":" selected"}>Escolha uma categoria</option>\${e&&!parent.readTrackCategories.includes(e)?\`<option value="" selected disabled>\${f(e)} \\xB7 escolha uma categoria</option>\`:""}\${parent.readTrackCategories.map(t=>\`<option value="\${f(t)}"\${t===e?" selected":""}>\${f(t)}</option>\`).join("")}</select></label>\`,Ba=e=>\`<button type="button" class="shelf-book" data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${f(e.id)}" aria-label="Abrir \${f(e.title)}\${e.author?" \\xB7 "+f(e.author):""}" data-tip-heading="\${f(e.title)}" data-tip="\${f(e.author||"")}\${e.author?" \\xB7 ":""}\${Ce(e)}% lido"><span class="cov\${e.cover?"":" generated-cover"}" style="--cover-hue:\${parent.readTrackCover(e).hue}">\${e.cover?\`<img src="\${f(parent.safeReadTrackCover(e.cover))}" alt="" width="100" height="150" loading="lazy" decoding="async">\`:\`<span aria-hidden="true">\${parent.readTrackCover(e).symbol}</span>\`}</span></button>\`,je={lib:0,hist:0};function Zt(e,t){let a=Math.ceil(e.length/48);je[t]=Math.max(0,Math.min(je[t],a-1));let o=je[t];return{items:e.slice(o*48,(o+1)*48),pager:a<=1?"":\`<nav class="row pager" aria-label="Pagina\\xE7\\xE3o"><button data-act="page-prev" data-id="\${t}" \${o===0?"disabled":""}>Anterior</button><span>\${o+1} / \${a}</span><button data-act="page-next" data-id="\${t}" \${o+1===a?"disabled":""}>Pr\\xF3xima</button></nav>\`}}var ea=()=>{let e=Na([...ve==="art"?[]:nn(),...ve==="book"?[]:Qa().map(n=>({...n,kind:"article"}))]),{items:t,pager:a}=Zt(e,"lib");return t.length?document.documentElement.dataset.libraryView==="cards"?\`<div class="bgrid">\${t.map(n=>Re(n,!0)).join("")}</div>\${a}\`:\`<div class="shelf-room">\${[["doing","Lendo agora"],["todo","Pr\\xF3ximas leituras"],["done","Conclu\\xEDdos"],["paused","Em pausa"],["dropped","Interrompidos"]].map(([n,s])=>{let r=t.filter(p=>p.status===n);return r.length?\`<section class="book-shelf" aria-label="\${s}"><div class="shelf-heading"><h3>\${s}</h3>\${ce?\`<span>\${r.length} leituras</span>\`:\`<button class="shelf-more" data-act="shelf-status" data-id="\${n}" aria-label="Ver estante \${s.toLowerCase()}">Ver estante \${E.right}</button>\`}</div><div class="shelf-track">\${r.map(Ba).join("")}</div></section>\`:""}).join("")}</div>\${a}\`:'<p class="card mu">Nenhuma leitura encontrada. Adicione um livro ou artigo ou ajuste os filtros.</p>'},ta=(e="")=>Ge({recap:!0,label:"Compartilhar suas leituras",icon:E.share,extra:e}),Ia=()=>\`<details class="reading-share-menu"><summary aria-label="Op\\xE7\\xF5es de compartilhamento">\${E.more}</summary><div>\${ta()}</div></details>\`;function _e(){let e=(p,m)=>p.map(([c,b])=>\`<option value="\${c}"\${m===c?" selected":""}>\${b}</option>\`).join(""),t=d.books.length,a=d.articles.length,o={all:t+a,book:t,art:a},n=ve!=="art",s=ve!=="book",r=ja.map(([p,m])=>\`<button class="tb\${ve===p?" on":""}" data-act="lt" data-id="\${p}">\${m}<span>\${o[p]}</span></button>\`).join("");return\`<div class="section-title library-title"><h2>Biblioteca</h2>\${ta("library-share")}</div><div class="library-toolbar"><div class="library-view-switch" role="group" aria-label="Visual da biblioteca"><button type="button" data-library-view-choice="shelves" aria-pressed="\${document.documentElement.dataset.libraryView!=="cards"}">Estantes</button><button type="button" data-library-view-choice="cards" aria-pressed="\${document.documentElement.dataset.libraryView==="cards"}">Todos os livros</button></div><label class="library-search"><span class="sr-only">Buscar na biblioteca</span>\${E.search}<input id="q" placeholder="Buscar na biblioteca" value="\${f(Se)}"></label>\${n?'<button class="library-add" data-act="add">+ Livro</button>':""}\${s?'<button class="library-add" data-act="adda">+ Artigo</button>':""}</div><output class="library-persistence" data-library-persistence role="status"></output><div class="library-filters"><div class="tabs">\${r}</div><label class="sr-only" for="fs">Filtrar por status</label><select id="fs"><option value="">Todos os status</option>\${e(Object.entries(pt),ce)}</select><label class="sr-only" for="so">Ordenar biblioteca</label><select id="so">\${e([["rec","Mais recentes"],["title","T\\xEDtulo"],["prog","Progresso"]],He)}</select></div><div id="library-items">\${ea()}</div>\`}var aa=e=>\`<header class="registration-header"><h2 id="form-title">\${e}</h2><button type="button" data-act="close" aria-label="Fechar cadastro">\${E.close}</button></header>\`,na=()=>'<footer class="registration-footer"><p id="registration-status" role="alert"></p><button type="button" data-act="close">Cancelar</button><button type="submit" class="pri">Salvar</button></footer>',oa=e=>\`<details class="registration-progress"><summary>Progresso e datas</summary><fieldset class="registration-section"><legend class="sr-only">Leitura</legend><div class="registration-grid"><label>Total de p\\xE1ginas (opcional)<input name="total" type="number" min="1" value="\${e.totalPages||""}"></label><label>P\\xE1gina atual<input name="cur" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}"></label></div><label>Status<select name="st">\${Object.entries(pt).map(([t,a])=>\`<option value="\${t}"\${e.status===t?" selected":""}>\${a}</option>\`).join("")}</select></label><details class="registration-dates"\${e.startDate||e.finishDate?" open":""}><summary>Datas de leitura</summary><div class="registration-grid"><label>In\\xEDcio<input name="sd" type="date" value="\${e.startDate||""}"></label><label>Conclus\\xE3o<input name="fd" type="date" value="\${e.finishDate||""}"></label></div></details></fieldset></details>\`;function Ra(){if(lt==="art")return Za();let e=_?d.books.find(t=>t.id===_):{title:"",author:"",totalPages:"",currentPage:0,startDate:"",finishDate:"",status:"todo"};return\`<div id="modal"><form id="bf" class="registration-form">\${aa(_?"Editar livro":"Novo livro")}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o livro</legend><label class="registration-upload"><span>\${E.folder} Adicionar PDF <small>Opcional</small></span><input name="pdf" type="file" accept="application/pdf,.pdf"></label><small id="pdf-info" role="status">\${f(e.pdfName||"")}</small><label>T\\xEDtulo<input name="title" required value="\${f(e.title)}" placeholder="Nome do livro"></label><label>Autor<input name="author" value="\${f(e.author)}" placeholder="Nome do autor"></label>\${Xt(e.category||"Outros")}</fieldset><section class="online-covers" data-online-covers aria-label="Capas online"><div class="online-cover-heading"><label><input type="checkbox" data-cover-auto aria-label="Buscar capas automaticamente">Busca autom\\xE1tica</label><button type="button" data-cover-search aria-label="Buscar capas online">\${E.search} Buscar</button></div><small>Open Library: apenas t\\xEDtulo e autor s\\xE3o consultados online. Escolha a sua edi\\xE7\\xE3o.</small><p data-cover-status role="status"></p><div class="online-cover-results" data-cover-results></div></section><details class="registration-cover"><summary>Outras op\\xE7\\xF5es de capa</summary><fieldset class="cover-options"><legend class="sr-only">Capa do livro</legend><label for="cover-mode">Estilo<select id="cover-mode" name="coverMode">\${e.cover?'<option value="current">Manter capa atual</option>':""}<option value="online"\${!e.cover&&(!e.coverMode||e.coverMode==="online")?" selected":""}>Buscar capa online</option><option value="generated"\${e.coverMode==="generated"?" selected":""}>Capa simples do ReadTrack</option><option value="custom"\${e.coverMode==="custom"?" selected":""}>Escolher uma imagem</option><option value="pdf"\${e.coverMode==="pdf"?" selected":""}>Usar primeira p\\xE1gina do PDF</option></select></label><label id="cover-upload"\${e.coverMode==="custom"?"":" hidden"}>Imagem da capa<input name="cover" type="file" accept="image/png,image/jpeg,image/webp"></label><p id="cover-feedback" role="status"></p></fieldset></details>
<details class="registration-bibliography"><summary>Dados bibliogr\\xE1ficos</summary><fieldset class="registration-section"><legend class="sr-only">Cita\\xE7\\xE3o acad\\xEAmica</legend><label>Editora<input name="publisher" value="\${f(e.publisher||"")}"></label><div class="registration-grid"><label>Ano<input name="publicationYear" inputmode="numeric" pattern="[1-9][0-9]{3}" maxlength="4" value="\${f(e.publicationYear||"")}"></label><label>Edi\\xE7\\xE3o<input name="edition" value="\${f(e.edition||"")}"></label></div><label>ISBN<input name="isbn" value="\${f(e.isbn||"")}"></label></fieldset></details>\${oa(e)}</div>\${na()}</form></div>\`}function La(){let e=G(i.bookId),t={work:"Foco",short:"Pausa curta",long:"Pausa longa"};return\`<div class="card c\${F?" fc":""}"><div class="mu">\${e?f(e.title)+" \\u2014 "+f(e.author):"Pomodoro livre (nada \\xE9 salvo)"}</div>\${e?\`<div class="bar" style="max-width:320px;margin:8px auto"><i style="width:\${Ce(e)}%"></i></div><div class="mu">P\\xE1g. \${e.currentPage}/\${e.totalPages||"\\u2014"} \\xB7 in\\xEDcio da sess\\xE3o: \${i.startPage}</div>\`:""}
<div class="ringw"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--bd)" stroke-width="8"/><circle id="ring" cx="100" cy="100" r="90" fill="none" stroke="var(--ac)" stroke-width="8" stroke-linecap="round" stroke-dasharray="565.5" transform="rotate(-90 100 100)"/></svg><div class="ringi"><div id="tmr" class="big">--:--</div><div class="badge">\${i.done?"Sess\\xE3o conclu\\xEDda":t[i.mode]}</div></div></div>
<div class="mu">Leitura efetiva: <b id="rd"></b> \\xB7 Ciclos: <b>\${i.cycles}/\${i.cycleTarget||d.set.cycles}</b></div><div class="row">\${i.done?"":\`<button class="pri" data-act="tog">\${i.running?"Pausar":i.readMs||i.cycles||i.rem<ae(i.mode)?"Continuar":"Iniciar"}</button><button data-act="rst">Reiniciar</button><button data-act="skp"\${i.mode==="work"&&!i.readMs&&!i.running?" disabled":""} data-tip="\${i.mode==="work"?\`Encerra o foco agora e come\\xE7a o descanso.
O tempo lido at\\xE9 aqui \\xE9 contado.\`:"Encerra o descanso e volta para o foco."}">\${i.mode==="work"?"Ir para o descanso":"Pular descanso"}</button>\`}<button class="\${i.done?"pri":""}" data-act="fin">Finalizar sess\\xE3o</button></div>
\${Ne&&e?\`<div class="row"><label>Em que p\\xE1gina voc\\xEA parou?<input id="ep" type="number" min="0" max="\${e.totalPages||""}" value="\${e.currentPage}"></label><button class="pri" data-act="fok">Salvar sess\\xE3o</button><button data-act="fno">Cancelar</button></div>\`:""}</div>\`+(e&&window.pdfReader?window.pdfReader.readingActions(e,!0):"")}function Oa(){let e=[...d.books,...d.articles].filter(t=>t.status!=="done"&&t.status!=="dropped");return e.some(t=>t.id===we)||(we=e[0]?.id||""),\`<div class="card session-picker">\${e.length?\`<fieldset><legend>Escolha sua leitura</legend><div class="session-books">\${e.map(t=>\`<button type="button" data-act="choose-reading" data-id="\${f(t.id)}" aria-pressed="\${we===t.id}"><strong>\${f(t.title)}</strong>\${t.author?\`<span>\${f(t.author)}</span>\`:""}<small>\${f(t.category||"Sem categoria")}</small><small>P\\xE1gina \${t.currentPage} \\xB7 \${Ce(t)}%</small></button>\`).join("")}</div></fieldset><div class="row"><button class="pri" data-act="start">Come\\xE7ar sess\\xE3o</button><button data-act="free">Pomodoro livre</button></div>\`:'<p class="mu">Cadastre um livro na biblioteca para iniciar uma sess\\xE3o.</p>'}</div>\`}function Fa(){let e=(t,a,o)=>\`<div class="duration-card"><label for="duration-\${t}">\${a}</label><div class="duration-stepper"><input id="duration-\${t}" type="number" min="1" max="\${t==="cycles"?24:240}" data-set="\${t}" value="\${d.set[t]}" aria-label="\${a}"><div><button type="button" data-step="1" data-target="\${t}"\${+d.set[t]>=(t==="cycles"?24:240)?" disabled":""} aria-label="Aumentar \${a.toLowerCase()}">\${E.up}</button><button type="button" data-step="-1" data-target="\${t}"\${+d.set[t]<=1?" disabled":""} aria-label="Diminuir \${a.toLowerCase()}">\${E.down}</button></div></div><small>\${o}</small></div>\`;return\`<div class="row"><h3>Pomodoro</h3><button type="button" data-act="foc" aria-pressed="\${F}">Entrar no modo foco</button></div><div class="row duration-presets">\${[25,45,50,60].map(t=>\`<button class="sm" aria-pressed="\${d.set.work==t}" data-act="pre" data-id="\${t}">\${t} min</button>\`).join("")}</div><div class="duration-grid">\${e("work","Foco","minutos")}\${e("short","Pausa curta","minutos")}\${e("long","Pausa longa","minutos")}\${e("cycles","Ciclos","por sess\\xE3o")}</div>\${i&&!i.done&&(i.wStart!==null||i.readMs||i.cycles)?'<p class="mu">A etapa atual mant\\xE9m seu tempo. Novas dura\\xE7\\xF5es valem nas pr\\xF3ximas etapas; ciclos, na pr\\xF3xima sess\\xE3o.</p>':""}\`}var sa=()=>(F?'<h1 class="sr-only">Pomodoro em modo foco</h1>':"")+(i?La():Oa());function zt(){return\`<section class="session-layout"><h2>Sess\\xF5es</h2>\${sa()}\${Fa()}</section>\`}function ut(e,t,a){let o=Math.max(...t,1),n=600/e.length,s="";return t.forEach((r,p)=>{let m=r/o*120;s+=\`<rect x="\${p*n+1}" y="\${140-m}" width="\${Math.max(n-2,1)}" height="\${m}" rx="2" fill="var(--ac)" tabindex="0" role="img" aria-label="\${f(e[p])}: \${r}\${a}" data-tip-heading="\${f(e[p])}" data-tip="\${r}\${a}"></rect>\`}),\`<svg viewBox="0 0 600 170" width="100%" role="group" aria-label="Hist\\xF3rico de leitura"><text x="0" y="12" font-size="11" fill="var(--mu)">m\\xE1x \${o}\${a}</text>\${s}<text x="0" y="162" font-size="11" fill="var(--mu)">\${e[0]}</text><text x="600" y="162" font-size="11" text-anchor="end" fill="var(--mu)">\${e[e.length-1]}</text></svg>\`}function qa(){let e=mt(Z),t=d.sessions.filter(g=>g.startTime>=e&&g.startTime<=Kt()),a=be(t),o=Math.max(1,Math.round((Date.now()-e)/864e5)+1),n=[],s=new Date(e);for(;s<=new Date;){let g=Je(s.getTime(),qe);n[n.length-1]!==g&&n.push(g),s.setDate(s.getDate()+1)}let r=n.slice(-60),p={},m={},c={};t.forEach(g=>{let v=Je(g.startTime,qe);p[v]=(p[v]||0)+U(g.pagesRead),m[v]=(m[v]||0)+U(g.duration)/6e4;let $=C(g.startTime);c[$]=(c[$]||0)+U(g.pagesRead)});let b=Object.entries(c).sort((g,v)=>v[1]-g[1])[0],P=t.filter(g=>!X||g.bookId===X).sort((g,v)=>v.startTime-g.startTime);return\`<div class="section-title"><h2>Minha evolu\\xE7\\xE3o</h2>\${Ia()}</div><div class="row"><label class="sr-only" for="rg">Per\\xEDodo</label><select id="rg">\${Object.entries(Jt).map(([g,v])=>\`<option value="\${g}"\${Z==g?" selected":""}>\${v}</option>\`).join("")}</select>
\${ra()}<label class="sr-only" for="gp">Per\\xEDodo da meta</label><select id="gp">\${[["day","Por dia"],["week","Por semana"],["month","Por m\\xEAs"]].map(([g,v])=>\`<option value="\${g}"\${qe===g?" selected":""}>\${v}</option>\`).join("")}</select></div>
<div class="grid" style="margin-top:12px">\${N(a.p,"P\\xE1ginas no per\\xEDodo")}\${N(d.sessions.reduce((g,v)=>g+U(v.pagesRead),0),"P\\xE1ginas acumuladas")}\${N(K(a.ms),"Tempo no per\\xEDodo")}\${N(a.n?K(a.ms/a.n):"\\u2013","Tempo m\\xE9dio por sess\\xE3o")}
\${N(a.ms?(a.p/(a.ms/36e5)).toFixed(1):"\\u2013","P\\xE1ginas por hora")}\${N(a.n?(a.p/a.n).toFixed(1):"\\u2013","P\\xE1ginas por sess\\xE3o")}\${N((a.p/o).toFixed(1),"P\\xE1ginas por dia")}\${N(Ta(),"Dias consecutivos")}\${N(b?b[1]:"\\u2013","Melhor dia",b?"p\\xE1ginas \\xB7 "+b[0].split("-").reverse().join("/"):"")}\${N(a.c,"Ciclos Pomodoro")}\${N(Va(),"Maior sequ\\xEAncia")}\${N(d.goals.filter(g=>g.manual||ca(g)>=g.target).length,"Metas conclu\\xEDdas")}</div>
<h3>P\\xE1ginas lidas</h3><div class="card">\${ut(r,r.map(g=>p[g]||0)," p\\xE1g.")}</div><h3>Minutos de leitura</h3><div class="card">\${ut(r,r.map(g=>Math.round(m[g]||0))," min")}</div>
<h3>Tempo por livro</h3><div class="card">\${za(t)}</div><h3>Livros conclu\\xEDdos por m\\xEAs</h3><div class="card">\${Ha()}</div><h3>Metas \\xD7 resultados</h3><div class="card">\${_a()}</div>\`}function Va(){let e=[...new Set(d.sessions.map(n=>C(n.startTime)))].sort(),t=0,a=0,o=null;return e.forEach(n=>{let s=new Date(n+"T00:00");a=o&&Math.round((s-o)/864e5)===1?a+1:1,o=s,t=Math.max(t,a)}),t}var za=e=>{let t={};e.forEach(n=>t[n.bookId]=(t[n.bookId]||0)+n.duration);let a=Object.entries(t).sort((n,s)=>s[1]-n[1]),o=a.length?a[0][1]:1;return a.map(([n,s])=>{let r=G(n);return\`<div class="mu">\${f(r?r.title:"(removido)")} \\xB7 \${K(s)}</div><div class="bar"><i style="width:\${s/o*100}%"></i></div>\`}).join("")||'<span class="mu">Sem sess\\xF5es no per\\xEDodo.</span>'},Ha=()=>{let e={};d.books.forEach(a=>{if(a.status==="done"&&a.finishDate){let o=a.finishDate.slice(0,7);e[o]=(e[o]||0)+1}});let t=Object.keys(e).sort();return t.length?ut(t,t.map(a=>e[a])," livros"):'<span class="mu">Nenhum livro conclu\\xEDdo com data registrada.</span>'},Ja=()=>\`<div class="calendar-legend" aria-label="Tempo de leitura por dia">\${Ft.map((e,t)=>\`<span><i class="calendar-key level-\${t}" aria-hidden="true"></i>\${e}</span>\`).join("")}</div>\`;function Ka(){let e=mt(Z),t=d.sessions.filter(n=>n.startTime>=e&&n.startTime<=Kt()&&(!X||n.bookId===X)).sort((n,s)=>s.startTime-n.startTime),{items:a,pager:o}=Zt(t,"hist");return\`<h2>Hist\\xF3rico</h2><section class="card activity-widget" data-activity-widget aria-label="Hist\\xF3rico anual"></section><details id="goal-window"><summary>Minhas metas</summary>\${ua()}\${pa()}</details><details id="session-history"><summary>Hist\\xF3rico de sess\\xF5es</summary><div class="row"><label class="sr-only" for="rg">Per\\xEDodo</label><select id="rg">\${Object.entries(Jt).map(([n,s])=>\`<option value="\${n}"\${Z==n?" selected":""}>\${s}</option>\`).join("")}</select>\${ra()}</div><label class="sr-only" for="hb">Filtrar hist\\xF3rico por livro</label><select id="hb"><option value="">Todos os livros e artigos</option>\${[...d.books,...d.articles].map(n=>\`<option value="\${f(n.id)}"\${X===n.id?" selected":""}>\${f(n.title)}</option>\`).join("")}</select>
<div class="card" style="margin-top:8px">\${a.map(n=>{let s=G(n.bookId);return\`<div class="hi"><span><b>\${f(s?s.title:"(livro removido)")}</b><br><span class="mu">\${da(n)} \\xB7 \${n.source==="manual"?"Registro manual":\`p\\xE1gs. \${n.startPage}\\u2192\${n.endPage}\`}</span></span><span class="mu">\${K(n.duration)} \\xB7 \${n.pagesRead} p\\xE1g. \\xB7 \${n.source==="manual"?"Manual":(n.pomodoroCycles||0)+" ciclos"}\${n.completed===!1?" \\xB7 interrompida":""} \${n.source==="manual"?la(n):\`<button class="sm" data-act="dels" data-id="\${f(n.id)}">\\xD7</button>\`}</span></div>\`}).join("")||'<span class="mu">Nenhuma sess\\xE3o registrada neste per\\xEDodo.</span>'}</div>\${o}</details><h3>Livros e metas</h3><div class="card">\${Ya()}</div>\`}var ra=()=>Z==="c"?\`<input type="date" id="rf" value="\${Be}"><input type="date" id="rt" value="\${ke}">\`:"",Ee=()=>d.goals.find(e=>e.id===ge)||{},ia={pagesDay:"day",minDay:"day",hoursWeek:"week",booksMonth:"month",booksYear:"year"};function _a(){return d.goals.map(e=>{let{value:t,percent:a}=vt(e);return\`<div class="mu">\${f(e.name||fe[e.type])}: \${t} de \${e.target} (\${a}%)</div><div class="bar"><i style="width:\${a}%"></i></div>\`}).join("")||'<span class="mu">Defina metas para compar\\xE1-las com os resultados.</span>'}function Ya(){let e=C(mt(Z)),t=Z==="c"&&ke?ke:"9999",a=[];return d.books.forEach(o=>{X&&o.id!==X||(o.startDate&&o.status!=="todo"&&a.push({d:o.startDate,t:"In\\xEDcio da leitura",n:o.title}),o.status==="done"&&o.finishDate&&a.push({d:o.finishDate,t:"Livro conclu\\xEDdo",n:o.title}))}),X||d.goals.forEach(o=>{o.doneAt&&a.push({d:o.doneAt,t:"Meta alcan\\xE7ada",n:o.name||fe[o.type]})}),a.filter(o=>o.d>=e&&o.d<=t).sort((o,n)=>n.d.localeCompare(o.d)).map(o=>\`<div class="hi"><span><b>\${f(o.n)}</b></span><span class="mu">\${o.t} \\xB7 \${o.d.split("-").reverse().join("/")}</span></div>\`).join("")||'<span class="mu">Nenhum evento no per\\xEDodo.</span>'}function gt(e){let a=(e.pdfKey?parent.readTrackHighlights(e.pdfKey):[]).slice().sort((o,n)=>o.page-n.page||o.rects[0][1]-n.rects[0][1]).map(o=>\`<tr><td>P\\xE1gina \${f(String(o.page))}</td><td><blockquote>\${f(o.text)}</blockquote></td><td>\${f(o.comment||"\\u2014")}</td></tr>\`);return\`<section class="book-highlights"><h3>Destaques e coment\\xE1rios</h3>\${a.length?'<table><thead><tr><th scope="col">Refer\\xEAncia</th><th scope="col">Destaque</th><th scope="col">Coment\\xE1rio</th></tr></thead><tbody>'+a.join("")+"</tbody></table>":'<p class="mu">Nenhum destaque neste documento.</p>'}</section>\`}var ft=e=>\`<div class="manual-reading-entry"><button type="button" data-manual-reading data-book-id="\${f(e.id)}">\${E.plus} Registrar leitura</button></div>\`,da=e=>new Date(e.startTime).toLocaleString("pt-BR",e.source==="manual"?{dateStyle:"short"}:{dateStyle:"short",timeStyle:"short"}),la=e=>e.source==="manual"?\`<button type="button" class="sm" data-manual-edit="\${f(e.id)}">Editar registro</button>\`:"";function Ga(){let e=G(Q);if(!e)return _e();let t=d.sessions.filter(a=>a.bookId===e.id).sort((a,o)=>o.startTime-a.startTime);return\`<div class="row"><button data-act="\${e.kind==="article"?"opena":"open"}" data-id="\${f(e.id)}">Voltar ao documento</button></div>
    <h2>\${f(e.title)}</h2>\${ft(e)}\${gt(e)}
    <details id="session-history"><summary>Sess\\xF5es deste documento</summary>
    \${t.map(a=>\`<div class="card"><time>\${da(a)}</time><p>\${a.source==="manual"?\`\${a.pagesRead} p\\xE1ginas \\xB7 Registro manual\`:\`P\\xE1ginas \${a.startPage}\\u2013\${a.endPage}\`} \\xB7 \${K(a.duration)}</p>\${la(a)}</div>\`).join("")||'<p class="mu">Nenhuma sess\\xE3o registrada para este documento.</p>'}</details>\`}function Ua(e){let t=yt(e,d.sessions);return t?\`<p class="mu">Previs\\xE3o de t\\xE9rmino \\xB7 \${t.date.toLocaleDateString("pt-BR")} \\xB7 \${t.rate.toFixed(1)} p\\xE1g./dia no hist\\xF3rico recente</p>\`:""}function Wa(){let e=G(Q);if(!e)return _e();let t=d.sessions.filter(o=>o.bookId===e.id).sort((o,n)=>n.startTime-o.startTime),a=be(t);return\`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\\u2039 Biblioteca</button></div>\${Re(e,!0)}\${ft(e)}\${Ua(e)}<div class="bst">\${N(a.p,"P\\xE1ginas em sess\\xF5es")}\${N(K(a.ms),"Tempo de leitura")}\${N(a.n,"Sess\\xF5es")}\${N(f(e.category||"\\u2013"),"Categoria")}</div>\${gt(e)}\`}var Ht=e=>[...(e.sources||[]).map(t=>(d.books.find(a=>a.id===t)||{}).title),...(e.otherSources||"").split(",").map(t=>t.trim())].filter(Boolean).map(t=>\`<span class="chip">\${f(t)}</span>\`).join(""),Qa=()=>d.articles.filter(e=>(!ce||e.status===ce)&&(!Se||[e.title,e.author,e.category,e.summary].join(" ").toLowerCase().includes(Se.toLowerCase())));function Xa(){let e=d.articles.find(o=>o.id===Q);if(!e)return _e();let t=d.sessions.filter(o=>o.bookId===e.id).sort((o,n)=>n.startTime-o.startTime),a=be(t);return\`<div class="row" style="margin:0 0 12px"><button class="sm" data-nav="lib">\\u2039 Biblioteca</button></div>
\${Re({...e,kind:"article"},!0)}\${ft(e)}
<article class="article-reading">
\${Ht(e)?\`<div class="art-src">Baseado em \${Ht(e)}</div>\`:""}
\${e.summary?\`<p class="art-sum">\${f(e.summary)}</p>\`:""}</article>
<div class="bst">\${N(a.p,"P\\xE1ginas em sess\\xF5es")}\${N(K(a.ms),"Tempo de leitura")}\${N(a.n,"Sess\\xF5es")}\${N(f(e.category||"\\u2013"),"Categoria")}</div>
\${gt(e)}\`}function Za(){let e=_?d.articles.find(t=>t.id===_):{title:"",category:"",summary:"",otherSources:"",sources:[],totalPages:"",currentPage:0,startDate:"",finishDate:"",status:"todo"};return\`<div id="modal"><form id="bf" class="registration-form" data-k="art">\${aa(_?"Editar artigo":"Novo artigo")}<div class="registration-body"><fieldset class="registration-section"><legend>Sobre o artigo</legend><label>T\\xEDtulo<input name="title" required value="\${f(e.title)}" placeholder="Nome do artigo"></label>\${Xt(e.category||"Outros")}<label>Resumo<textarea name="sum" rows="4" placeholder="Ideias principais do artigo">\${f(e.summary||"")}</textarea></label></fieldset><details class="registration-sources"\${(e.sources||[]).length||e.otherSources?" open":""}><summary>Fontes e livros de origem <small>Opcional</small></summary><fieldset class="srcs"><legend class="sr-only">Livros de origem</legend>\${d.books.length?d.books.map(t=>\`<label class="ck"><input type="checkbox" name="src" value="\${f(t.id)}"\${(e.sources||[]).includes(t.id)?" checked":""}>\${f(t.title)}</label>\`).join(""):'<p class="mu">Nenhum livro cadastrado.</p>'}</fieldset><label>Outras fontes<input name="osrc" value="\${f(e.otherSources||"")}" placeholder="Separe as fontes por v\\xEDrgula"></label></details>\${oa(e)}</div>\${na()}</form></div>\`}function ca(e){let t=Date.now(),a=d.sessions;if(e.type==="pagesDay")return be(a.filter(s=>C(s.startTime)===C(t))).p;if(e.type==="minDay")return be(a.filter(s=>C(s.startTime)===C(t))).ms/6e4;if(e.type==="hoursWeek")return be(a.filter(s=>Je(s.startTime,"week")===Je(t,"week"))).ms/36e5;let o=e.type==="booksMonth"?7:4,n=C(t).slice(0,o);return d.books.filter(s=>s.status==="done"&&(s.finishDate||"").slice(0,o)===n).length}function vt(e){return parent.readTrackNumbers.goal(e,ca(e))}function ua(){let e={pagesDay:"Hoje",minDay:"Hoje",hoursWeek:"Esta semana",booksMonth:"Este m\\xEAs",booksYear:"Este ano"},t={pagesDay:"p\\xE1g.",minDay:"min",hoursWeek:"h",booksMonth:"livros",booksYear:"livros"},a=d.goals.map(o=>({goal:o,...vt(o)})).sort((o,n)=>+(o.percent>=100)-+(n.percent>=100));return\`<section class="card goal-summary" aria-labelledby="goal-summary-title"><div class="goal-summary-heading"><div><h2 id="goal-summary-title">Suas metas</h2><p>Progresso do per\\xEDodo atual</p></div><div class="goal-summary-controls"><button type="button" class="goal-summary-add" data-goal-calendar aria-label="Calend\\xE1rio das metas" title="Calend\\xE1rio das metas">\${E.hist}</button>\${a.length?'<button type="button" class="sm" data-act="manage-goals">Ver todas</button>':""}<button type="button" class="goal-summary-add" data-quick-goal aria-label="Criar meta" title="Criar meta">\${E.plus}\${a.length?"":"<span>Criar meta</span>"}</button></div></div>\${a.length?\`<div class="goal-summary-items">\${a.slice(0,3).map(({goal:o,value:n,percent:s})=>{let r=o.name||fe[o.type],p=o.manual?"Conclu\\xEDda manualmente":s>=100?"Conclu\\xEDda":o.deadline&&o.deadline<C(Date.now())?"Prazo encerrado":e[o.type];return\`<div class="goal-summary-item"><div class="goal-summary-label"><strong>\${f(r)}</strong><span>\${s}%</span></div><div class="goal-summary-bar" role="progressbar" aria-label="\${f(r)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\${s}" aria-valuetext="\${n} de \${o.target} \${t[o.type]}. \${p}"><i style="width:\${s}%"></i></div><div class="goal-summary-detail"><span>\${n} de \${o.target} \${t[o.type]}</span><span>\${p}</span></div></div>\`}).join("")}</div>\${a.length>3?\`<p class="goal-summary-more">Mostrando 3 de \${a.length} metas</p>\`:""}\`:'<p class="goal-summary-empty">Defina uma meta simples para acompanhar seu ritmo de leitura.</p>'}</section>\`}function pa(){return\`<section class="goals" id="goals"><h2 tabindex="-1">Metas</h2><div class="row"><label class="sr-only" for="gt">Tipo de meta</label><select id="gt">\${Object.entries(fe).map(([e,t])=>\`<option value="\${e}"\${Ee().type===e?" selected":""}>\${t}</option>\`).join("")}</select><label class="sr-only" for="gname">Nome da meta</label><input id="gname" placeholder="Nome da meta" value="\${f(Ee().name||"")}"><label class="sr-only" for="gdl">Prazo</label><input id="gdl" type="date" title="Prazo" value="\${Ee().deadline||""}"><label class="sr-only" for="gn">Valor da meta</label><input id="gn" type="number" min="1" placeholder="Valor" style="width:90px" value="\${Ee().target||""}"><button class="pri" data-act="addg">\${ge?"Salvar meta":"Adicionar"}</button>\${ge?'<button data-act="ceg">Cancelar</button>':""}</div>
<div style="margin-top:14px;display:grid;gap:10px">\${d.goals.map(e=>{let{value:t,percent:a}=vt(e);return a>=100&&!e.doneAt&&(e.doneAt=C(Date.now()),j()),\`<div class="card"><b>\${f(e.name||fe[e.type])}</b> <span class="mu">\${fe[e.type]}\${e.deadline?" \\xB7 prazo "+e.deadline.split("-").reverse().join("/"):""} \\xB7 \${a>=100?"Conclu\\xEDda":e.deadline&&e.deadline<C(Date.now())?"Vencida":"Em andamento"}</span><div class="row"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--bd)" stroke-width="6"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ac)" stroke-width="6" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="\${163.4*(1-a/100)}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" fill="var(--tx)">\${a}%</text></svg><div class="mu">\${t} / \${e.target}<div class="row" style="margin-top:4px"><button class="sm" data-act="edg" data-id="\${f(e.id)}">Editar</button>\${a>=100?"":\`<button class="sm" data-act="cmp" data-id="\${f(e.id)}">Concluir</button>\`}<button class="sm" data-act="delg" data-id="\${f(e.id)}">Remover</button></div></div></div></div>\`}).join("")||'<div class="card mu">Nenhuma meta definida.</div>'}</div></section>\`}function en(){let e=(t,a)=>t.map(([o,n])=>\`<option value="\${o}" \${o===a?"selected":""}>\${n}</option>\`).join("");return\`<details class="settings-card"><summary>Rotina de leitura</summary><form id="habit-form">
  <label class="setting-row">Frequ\\xEAncia<select name="frequency">\${e([["daily","Todos os dias"],["weekly","Dias por semana"],["alternate","Dias alternados"]],d.set.habitFrequency||"daily")}</select></label>
  <label class="setting-row">Dias por semana<input type="number" name="times" min="1" max="7" value="\${Number(d.set.habitTimes)||3}"></label>
  <label class="setting-row">Conta como pr\\xE1tica<select name="unit">\${e([["activity","Qualquer leitura"],["pages","P\\xE1ginas"],["minutes","Minutos"],["chapters","Cap\\xEDtulos estimados"],["finished","Livro conclu\\xEDdo"]],d.set.habitUnit||"activity")}</select></label>
  <label class="setting-row">Quantidade por dia de pr\\xE1tica<input type="number" min="1" required name="target" value="\${Number(d.set.habitTarget)||1}"></label>
  <label class="setting-row">P\\xE1ginas por cap\\xEDtulo (estimativa)<input type="number" min="1" required name="chapter" value="\${Number(d.set.habitChapter)||10}"></label>
  <p>Usamos sess\\xF5es com p\\xE1ginas e tempo dos \\xFAltimos 28 dias para estimar equival\\xEAncias. A for\\xE7a considera quatro semanas, com peso maior para as mais recentes.</p>
  <label><input type="checkbox" name="freeze" \${d.set.habitFreeze?"checked":""}> Proteger um dia de pausa por semana</label><button>Salvar rotina</button><output role="status"></output></form></details>
  <details class="settings-card"><summary>Lembrete di\\xE1rio</summary><label>Hor\\xE1rio local <input id="habit-time" type="time" value="\${/^\\d{2}:\\d{2}$/.test(d.set.habitTime)?d.set.habitTime:"19:00"}"></label>
  <p>Com o site aberto, permita notifica\\xE7\\xF5es neste aparelho. Para receber tamb\\xE9m com o site fechado, importe o lembrete no calend\\xE1rio do celular ou computador e habilite seus alertas.</p>
  <button data-act="habit-notify">Ativar no navegador</button> <button data-act="habit-off">Desativar no navegador</button> <button data-act="habit-calendar">Baixar para o calend\\xE1rio</button><output id="habit-status" role="status"></output></details>\`}document.addEventListener("submit",async e=>{if(e.target.id!=="habit-form")return;e.preventDefault();let t=e.target,a=new FormData(t),o={...d.set};(d.set.habitFrequency!==a.get("frequency")||!d.set.habitAnchor)&&(d.set.habitAnchor=te(Date.now())),Object.assign(d.set,{habitFreeze:a.has("freeze"),habitFrequency:a.get("frequency"),habitTimes:Number(a.get("times")),habitUnit:a.get("unit"),habitTarget:Number(a.get("target")),habitChapter:Number(a.get("chapter"))});let n=await se(le,JSON.stringify(d));n.ok||(d.set=o),t.querySelector("output").textContent=n.ok?"Rotina salva.":"N\\xE3o foi poss\\xEDvel salvar a rotina."});setInterval(async()=>{let e=parent.records.getItem("habit.notification.time"),t=new Date;if(!e||t.toTimeString().slice(0,5)!==e||parent.records.getItem("habit.notification.last")===C(t)||parent.Notification?.permission!=="granted")return;let a=await parent.navigator.serviceWorker?.getRegistration();a&&(await a.showNotification("Hora de ler",{body:"Sua biblioteca est\\xE1 pronta.",tag:"readtrack-reading"}),parent.records.setItem("habit.notification.last",C(t)))},3e4);function tn(){let e=[["lado","Lateral"],["mini","Lateral compacta"],["topo","Topo"],["topo-mini","Topo compacto"]];return\`<div class="settings-page"><section class="settings-section" id="account-settings"></section>
    <section class="settings-section">\${pe("Apar\\xEAncia","Seu espa\\xE7o de leitura.")}<div class="settings-card">
      <label class="setting-row"><span>Tema</span><select class="theme-select" aria-label="Tema da interface"></select></label>

      <fieldset class="navigation-options"><legend>Posi\\xE7\\xE3o do menu</legend><div class="row">\${e.map(([t,a])=>\`<button type="button" data-act="nv" data-id="\${t}" aria-pressed="\${d.set.nav===t}">\${a}</button>\`).join("")}</div></fieldset>
    </div></section>
    <section class="settings-section" id="workspace-settings"></section><section class="settings-section">\${pe("Leitura","Ajuste o conforto do texto e do PDF.")}<div class="settings-card">
      <label class="setting-row"><span>Fonte dos artigos</span><select data-experience="font"><option value="sans">Moderna</option><option value="serif">Editorial</option></select></label>
      <label class="setting-range"><span>Tamanho do texto <output></output> px</span><input data-experience="size" type="range" min="16" max="28" step="1"></label>
      <label class="setting-range"><span>Entrelinhas <output></output></span><input data-experience="line" type="range" min="1.65" max="1.8" step=".05"></label>
      <label class="setting-switch" for="keep-reader"><span>Manter atalho do leitor ap\\xF3s a primeira leitura</span><input id="keep-reader" type="checkbox" \${parent.records.getItem("reader.keepActive")==="true"?"checked":""}></label>
      <div class="settings-links"><button data-tools="PDF">Configurar leitor de PDF \${E.right}</button><a href="demo.html" target="_blank" rel="noopener">Experimentar leitura de demonstra\\xE7\\xE3o</a></div>
    </div></section>
    <section class="settings-section">\${pe("Foco e movimento","Encontre seu ritmo.")}<div class="settings-card">
      <label class="setting-switch"><span>Anima\\xE7\\xF5es suaves</span><input type="checkbox" data-experience="motion"></label>
      <div class="setting-row"><span>Modo foco em tela cheia</span><button data-act="foc">Entrar no modo foco</button></div>
    </div></section>
    <section class="settings-section">\${pe("H\\xE1bitos")}\${en()}</section><section class="settings-section transfer">\${pe("Seus dados","Guarde uma c\\xF3pia da sua biblioteca.")}<div class="settings-card">
      <div class="settings-links"><button data-tools="Exporta\\xE7\\xF5es">Exporta\\xE7\\xF5es e backup \${E.right}</button></div>
      <details class="settings-card" id="compact-backup"><summary>Backup dos estudos</summary>
  <p>Livros, notas, metas e sess\\xF5es. As imagens e os PDFs ficam no aparelho.</p>
  <label>Backup autom\\xE1tico <select id="compact-frequency">\${[[1,"Di\\xE1rio"],[7,"Semanal"],[0,"Manual"]].map(([t,a])=>\`<option value="\${t}" \${Number(parent.records.getItem("backup.frequency")??1)===t?"selected":""}>\${a}</option>\`).join("")}</select></label>
  <div class="row"><button data-act="compact-create">Fazer backup agora</button><button data-act="compact-get">Baixar \\xFAltima c\\xF3pia</button><label>Restaurar de um arquivo <input type="file" id="compact-file" accept=".gz"></label></div>
  \${parent.readTrackAccount?.user?'<button data-act="compact-cloud">C\\xF3pias da conta</button><div id="compact-history"></div>':""}
  <output id="compact-feedback" role="status"></output></details><details id="settings-json"><summary>Transferir estudos</summary><div class="transfer-grid"><div><h3>Exportar</h3><button data-act="exp">Baixar TXT leve</button> <button data-act="habit-csv">Sess\\xF5es em CSV</button> <button data-act="habit-md">Estat\\xEDsticas para Obsidian</button></div><div><label for="jf">Importar arquivo</label><input id="jf" type="file" accept=".txt,.json,text/plain,application/json"></div></div>
      <p>O TXT inclui a biblioteca, os destaques e os registros de leitura. PDFs e imagens de capa ficam no aparelho.</p><label for="js">Importar texto</label><textarea id="js" rows="5"></textarea><button data-act="imp">Importar texto</button></details>
      <output id="transfer-status" role="status"></output>
      <details class="settings-card"><summary>Diagn\\xF3stico local</summary><pre id="local-log">\${f(Qe().map(t=>t.quando+" \\xB7 "+t.origem+" \\xB7 "+t.erro).join(\`
\`)||"Nenhuma falha registrada.")}</pre><button data-act="copy-log">Copiar diagn\\xF3stico</button></details><details class="settings-danger"><summary>Apagar dados</summary><p>\${parent.readTrackAccount?.user?"Apaga os estudos desta conta tamb\\xE9m nos outros aparelhos. As configura\\xE7\\xF5es e a conta s\\xE3o mantidas.":"Remove os dados salvos neste navegador."}</p><button class="button-destructive" data-act="clr">Apagar tudo</button></details>
    </div></section>
    <section class="settings-section settings-information">\${pe("Sobre o ReadTrack","Informa\\xE7\\xF5es do projeto e de uso dos seus dados.")}<div><div class="settings-links"><button type="button" class="ui-button ui-button--ghost" data-onboarding>Conhecer o ReadTrack novamente</button></div><nav class="settings-information-links" aria-label="Informa\\xE7\\xF5es do projeto"><a href="sobre.html" target="_blank" rel="noopener noreferrer">Sobre e acessibilidade</a><a href="privacidade.html" target="_blank" rel="noopener noreferrer">Privacidade</a><a href="termos.html" target="_blank" rel="noopener noreferrer">Termos de uso</a><a href="contato.html" target="_blank" rel="noopener noreferrer">Contato e suporte</a></nav><p class="settings-information-note">Os links abrem em uma nova aba.</p></div></section></div>\`}var ma={dash:Aa,lib:_e,read:zt,pomo:zt,stats:qa,hist:Ka,book:Wa,bookhist:Ga,artd:Xa,goals:pa,set:tn};function ha(){window.refreshReadTrackTheme?.()}var an=()=>\`<div><h1 class="ht">\${F?"Modo foco":Sa[J]}</h1></div><div class="row" style="margin:0;justify-content:flex-end">\${F?'<button class="sm" data-act="foc">Sair do foco</button>':""}</div>\`,E=R,st=!1,rt=!1;function q(){if(st){rt=!0;return}st=!0;try{ha(),document.body.classList.toggle("focus",F),document.body.classList.toggle("nt",["topo","topo-mini"].includes(d.set.nav)),document.body.classList.toggle("top-compact",d.set.nav==="topo-mini"),document.body.classList.toggle("nm",d.set.nav==="mini"),k("#nv").innerHTML=Ca.filter(([n])=>n!=="reader"||parent.records.getItem("reader.seen")==="true"&&parent.records.getItem("reader.keepActive")==="true").map(([n,s,r])=>\`<a href="#\${n}" data-nav="\${n}" title="\${r}" aria-label="\${r}" class="\${J===n||J==="pomo"&&n==="read"||["book","bookhist"].includes(J)&&n==="lib"||J==="artd"&&n==="lib"?"on":""}">\${E[n]}<span class="lb">\${r}</span></a>\`).join(""),k("#hd").innerHTML=an(),window.refreshReadTrackTheme?.(),k("#nv .on")?.setAttribute("aria-current","page");let e=k("#pg"),t=!!e.querySelector("#goal-window[open]"),a=!!e.querySelector("#session-history[open]");e.innerHTML=F?sa():ma[J](),window.refreshReadTrackTheme?.(),t&&e.querySelector("#goal-window")&&(e.querySelector("#goal-window").open=!0),a&&e.querySelector("#session-history")&&(e.querySelector("#session-history").open=!0);let o=k("#mdl");o.innerHTML=de?Ra():"",de&&!o.open&&o.showModal(),!de&&o.open&&o.close(),o.oncancel=n=>{n.preventDefault(),de=!1,q()};for(let n of document.querySelectorAll("label input,label select,label textarea"))!n.id&&n.name&&(n.id="field-"+n.name),n.id&&(n.closest("label").htmlFor=n.id);ze&&(e.classList.remove("sw"),e.offsetWidth,e.classList.add("sw"),ze=!1),Ke(),Ie(),document.dispatchEvent(new CustomEvent("readtrack:render",{detail:{view:J}}))}finally{st=!1,rt&&(rt=!1,queueMicrotask(q))}}var Me=e=>{e==="art"&&(e="lib",ve="art"),e==="dash"&&J!=="dash"&&(A=0),J=e,Ne=!1,q(),scrollTo(0,0)},nn=()=>d.books.filter(e=>(!ce||e.status===ce)&&(!Se||(e.title+" "+e.author+" "+(e.category||"")).toLowerCase().includes(Se.toLowerCase())));function wt(){let e=d.goals.filter(t=>["pagesDay","minDay"].includes(t.type)&&(!t.deadline||t.deadline>=C(Date.now())));return e.find(t=>t.id===d.set.calendarGoal)||e.find(t=>t.type==="pagesDay")||e[0]}function on(){let t=new Date,a=(t.getDay()+6)%7,o=l=>new Date(t.getFullYear(),t.getMonth(),t.getDate()-a+A*7+l),n=o(0).getTime(),s={};d.sessions.forEach(l=>{let u=C(l.startTime),y=s[u]||(s[u]={ms:0,p:0});y.ms+=U(l.duration),y.p+=U(l.pagesRead)});let r=l=>l<1?"\\u2013":l>=60?Math.floor(l/60)+"h"+String(l%60).padStart(2,"0"):l+"m",m=["Seg","Ter","Qua","Qui","Sex","S\\xE1b","Dom"].map((l,u)=>{let y=o(u),x=C(y.getTime()),O=s[x]||{ms:0,p:0};return{n:l,k:x,d:y.getDate(),m:parent.readTrackNumbers.minutes(O.ms),ms:O.ms,p:O.p,f:A===0&&u>a,t:A===0&&u===a}}),c=m.filter(l=>!l.f).reduce((l,u)=>l+u.ms,0),b=m.filter(l=>!l.f).reduce((l,u)=>l+u.p,0),P=m.filter(l=>!l.f&&(l.ms>0||l.p>0)).length,g=A===0?a+1:7,v=c/6e4,$=v/g,D=0;for(let l=0;l<g;l++){let u=s[C(o(l-7).getTime())];u&&(D+=u.ms)}let I=new Date(d.sessions.length?Math.min(...d.sessions.map(l=>l.startTime)):n),V=new Date(I.getFullYear(),I.getMonth(),I.getDate()).getTime(),w=Math.max(V,n-28*864e5),M=Math.round((n-w)/864e5),L=0;M>0&&d.sessions.forEach(l=>{l.startTime>=w&&l.startTime<n&&(L+=U(l.duration))});let T=M>0?L/6e4/M:0,ee=A===0?"nas \\xFAltimas semanas":"nas 4 semanas anteriores",Le=new Date(I.getFullYear(),I.getMonth(),I.getDate()-(I.getDay()+6)%7).getTime(),z=d.sessions.length>0&&n>Le,ue=l=>l.toLocaleDateString("pt-BR",{day:"numeric",month:"short"}).replace(".",""),Te=ue(o(0))+" \\u2013 "+ue(o(6)),Ye=A===0?"Esta semana":A===-1?"Semana passada":Te,ne;if(v<1&&b<1)ne={c:"none",t:"Nenhuma leitura nesta semana",s:A===0?"Uma sess\\xE3o curta hoje j\\xE1 come\\xE7a o seu mapa.":"Nenhuma sess\\xE3o registrada nessa semana."};else if(T>0){let l=$/T;ne=l>=1.15?{c:"strong",t:"Semana forte",s:\`M\\xE9dia de \${Math.round($)} min por dia, \${Math.round($-T)} min acima da m\\xE9dia \${ee}.\`}:l>=.85?{c:"normal",t:"Semana no seu ritmo",s:\`Sua m\\xE9dia di\\xE1ria \${A===0?"est\\xE1":"foi"} parecida com a \${A===0?"das \\xFAltimas semanas":"das 4 semanas anteriores"}.\`}:{c:l>=.5?"low":"weak",t:l>=.5?"Semana abaixo do seu ritmo":"Semana fraca",s:\`M\\xE9dia de \${Math.round($)} min por dia, \${Math.round(T-$)} min abaixo da m\\xE9dia \${ee}.\`}}else ne=$>=30?{c:"strong",t:"Semana forte",s:\`M\\xE9dia de \${Math.round($)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`}:$>=10?{c:"normal",t:"Semana moderada",s:\`M\\xE9dia de \${Math.round($)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`}:{c:"low",t:"Semana leve",s:\`M\\xE9dia de \${Math.round($)} min por dia. Ainda n\\xE3o h\\xE1 semanas anteriores para comparar.\`};let oe=c-D,Oe=D>0?Math.abs(oe)<3e4?"Mesmo tempo":(oe>0?"+":"\\u2212")+K(Math.abs(oe)):"Sem base anterior",ye=Math.max(45,...m.map(l=>l.m),Math.round(T*1.5)),h=l=>\`<button class="wd l\${l.f?0:nt(l.ms,l.p)}\${l.t?" today":""}" data-act="wkd" data-id="\${l.k}"\${l.f?" disabled":""} data-tip="\${l.p} p\\xE1ginas \\xB7 \${l.m} min \\xB7 \${d.sessions.filter(u=>C(u.startTime)===l.k&&u.source!=="manual").length} sess\\xF5es de Pomodoro" aria-label="\${l.n} \${l.d}: \${l.m} minutos, \${l.p} p\\xE1ginas"><span class="wv">\${l.f?"":r(l.m)}</span><span class="wt"><i style="height:\${l.f||!l.ms?0:Math.max(4,Math.min(100,l.m/ye*100))}%"></i>\${T>0?\`<em style="bottom:\${Math.min(100,T/ye*100)}%" aria-hidden="true"></em>\`:""}</span><span>\${l.n}</span><span class="mu">\${l.d}</span></button>\`;return\`<div class="card wk"><div class="wkn"><button class="sm" data-act="wp"\${z?"":" disabled"} aria-label="Semana anterior">\\u2039</button><b>\${Ye}</b>\${A>=-1?\`<span class="mu">\${Te}</span>\`:""}<button class="sm" data-act="wn"\${A<0?"":" disabled"} aria-label="Pr\\xF3xima semana">\\u203A</button>\${A<0?'<button class="sm" data-act="w0">Esta semana</button>':""}</div><div class="wkh"><div><div class="wkt" data-tip="\${T>0?\`A linha pontilhada nas barras marca o seu dia normal (\${Math.round(T)} min).
\`:""}Compara a sua m\\xE9dia por dia nesta semana com a das \\xFAltimas 4 semanas."><span class="dot \${ne.c}"></span>\${ne.t}</div><div class="mu">\${ne.s}</div></div><span class="badge">Leu em \${P} de \${g} \${g>1?"dias":"dia"}</span></div>
<div class="wkg">\${m.map(h).join("")}</div><details class="calendar-guide"><summary>Como ler o calend\\xE1rio \${E.down}</summary><div>\${Ja()}\${T>0?\`<p class="calendar-guide-note">A linha pontilhada marca o seu dia normal nas \\xFAltimas semanas (\${Math.round(T)} min).</p>\`:""}</div></details>
<div class="ws"><div><b>\${K(c)}</b><span class="mu">lidos na semana</span></div><div><b>\${b}</b><span class="mu">p\\xE1ginas</span></div><div><b>\${K(c/g)}</b><span class="mu">\${A===0?"por dia, at\\xE9 hoje":"por dia"}</span></div><div class="week-comparison" data-tip-heading="Compara\\xE7\\xE3o semanal" data-tip="\${A===0?"Segunda-feira at\\xE9 hoje nas duas semanas":"Duas semanas completas"} \\xB7 Per\\xEDodo selecionado: \${K(c)} \\xB7 Per\\xEDodo anterior: \${K(D)}"><b>\${Oe}</b><span class="mu">vs. semana anterior\${A===0?" \\xB7 mesmos dias":""}</span></div></div>

</div>\`}document.addEventListener("click",async e=>{let t=e.target.closest("[data-tools]");if(t){parent.dispatchEvent(new CustomEvent("study-settings",{detail:t.dataset.tools}));return}let a=e.target.closest("[data-nav]");if(a&&e.preventDefault(),a)return a.dataset.nav==="reader"?parent.document.getElementById("back").click():Me(a.dataset.nav);let o=e.target.closest("[data-act]");if(!o)return;let n=o.dataset.act,s=o.dataset.id;if(n==="compact-cloud"||n==="compact-cloud-day"){let r=k("#compact-feedback");try{if(n==="compact-cloud-day"){ie("readtrack-"+s+".json.gz",await parent.compactBackup.cloudCopy(s),"application/gzip");return}let p=await parent.compactBackup.cloudHistory();k("#compact-history").replaceChildren();for(let{day:m}of p){let c=document.createElement("button");c.dataset.act="compact-cloud-day",c.dataset.id=m,c.textContent="Baixar "+m,k("#compact-history").append(c)}r.textContent=p.length?"Escolha a data da c\\xF3pia.":"A primeira c\\xF3pia ficar\\xE1 dispon\\xEDvel ap\\xF3s o agendamento di\\xE1rio."}catch{r.textContent="N\\xE3o foi poss\\xEDvel consultar as c\\xF3pias da conta."}return}if(n==="compact-get"||n==="compact-create"){let r=k("#compact-feedback");o.disabled=!0,r.textContent="Preparando c\\xF3pia\\u2026";try{let p=parent.compactBackup,m=n==="compact-create"?await p.createCopy():await p.get();if(!m)throw Error("Fa\\xE7a a primeira c\\xF3pia.");ie("readtrack-"+m.resumo.data.slice(0,10)+".json.gz",m.blob,"application/gzip"),r.textContent="C\\xF3pia pronta \\xB7 "+Math.ceil(m.blob.size/1024)+" KB"}catch(p){r.textContent=p.message}finally{o.disabled=!1}return}if(n==="page-next"||n==="page-prev"){Object.hasOwn(je,s)&&(je[s]+=n==="page-next"?1:-1),q();return}if(n==="copy-log"){try{await navigator.clipboard.writeText(k("#local-log").textContent),o.textContent="Copiado"}catch{let r=document.createRange();r.selectNodeContents(k("#local-log")),getSelection().removeAllRanges(),getSelection().addRange(r)}return}if(n==="habit-csv"){ie("sessoes-readtrack.csv",$t(d),"text/csv;charset=utf-8");return}if(n==="habit-md"){let r=be(d.sessions),p=C(Date.now()),m=["---","date: "+p,"tags: [readtrack, leitura]","---","# Estat\\xEDsticas de leitura","",r.n+" sess\\xF5es \\xB7 "+r.p+" p\\xE1ginas \\xB7 "+K(r.ms),"","For\\xE7a do h\\xE1bito: "+Xe(d).strength+"%","",...d.books.map(c=>"- "+c.title+" \\xB7 "+c.currentPage+"/"+c.totalPages+" p\\xE1ginas")];ie("Leitura "+p+".md",m.join(\`
\`),"text/markdown");return}if(["habit-calendar","habit-off","habit-notify"].includes(n)){let r=k("#habit-time").value,p=k("#habit-status");if(n==="habit-off"){parent.records.removeItem("habit.notification.time"),p.textContent="Lembrete do navegador desativado.";return}if(!r){p.textContent="Escolha um hor\\xE1rio.";return}if(d.set.habitTime=r,j(),n==="habit-calendar"){ie("leitura-diaria.ics",xt(r),"text/calendar");return}try{parent.Notification&&await parent.Notification.requestPermission()==="granted"?(await parent.records.setItemAsync("habit.notification.time",r),p.textContent="Lembrete ativo \\xE0s "+r+"."):p.textContent="Notifica\\xE7\\xF5es indispon\\xEDveis. Use o lembrete de calend\\xE1rio."}catch{p.textContent="Use o lembrete de calend\\xE1rio neste navegador."}return}if(n==="daily-story"){let r=k("#daily-date");if(!r.value||!r.reportValidity())return;o.disabled=!0;try{ie("readtrack-"+r.value+".png",await Dt(d,wt(),new Date(r.value+"T12:00:00")),"image/png"),k("#daily-status").textContent="Imagem pronta para compartilhar."}catch{k("#daily-status").textContent="N\\xE3o foi poss\\xEDvel gerar a imagem."}finally{o.disabled=!1}return}if(n==="shelf-status"){ce=s,q(),document.querySelector("#fs")?.focus();return}if(n==="manage-goals"){Me("hist"),k("#goal-window").open=!0,k("#goals").scrollIntoView({block:"start"}),k("#goals h2").focus({preventScroll:!0});return}if(n==="del"||n==="clr"){if(!o.dataset.c){o.dataset.c=1,o.textContent="Confirmar?",setTimeout(()=>{delete o.dataset.c,o.textContent=n==="del"?"Excluir":"Apagar tudo"},3e3);return}if(n==="clr"&&parent.readTrackAccount?.user)try{let r=d.set;return await parent.records.eraseStudiesAsync(),d=parent.validateReadTrack(JSON.parse(parent.records.getItem(le))),d.set={...r,...d.set},i=null,q()}catch{o.textContent="N\\xE3o foi poss\\xEDvel apagar. Tente novamente.";return}return n==="del"?(d.books=d.books.filter(r=>r.id!==s),d.articles=d.articles.filter(r=>r.id!==s),J==="artd"&&(J="lib"),d.sessions=d.sessions.filter(r=>r.bookId!==s),i&&i.bookId===s&&(i=null,Y())):(d.books=[],d.articles=[],d.sessions=[],d.goals=[],i=null,Y()),j(),q()}if(n==="reader")return parent.document.getElementById("back").click();if(n==="add"||n==="adda")_=null,de=!0,lt=n==="add"?"book":"art";else if(n==="edit"||n==="edita")_=s,de=!0,lt=n==="edit"?"book":"art";else if(n==="close")de=!1;else{if(n==="go")return we=s,Me("read");if(n==="hist")return Q=s,Me("bookhist");if(n==="choose-reading")we=s;else if(n==="start"){let r=we;r&&(ct(r),Ve())}else if(n==="free")ct(null),Ve();else if(n==="tog")i.running?Ae():Ve();else if(n==="rst")Ae(),i.rem=ae(i.mode),i.phaseDuration=i.rem,Y();else if(n==="fin")Ae(),i.bookId?Ne=!0:(i=null,Y());else if(n==="fno")Ne=!1;else if(n==="fok")Yt(k("#ep").value);else if(n==="skp")Ea();else if(n==="foc")F=!F,parent.readTrackFullscreen(F),ze=!0;else if(n==="lt")ve=s;else if(n==="nv")d.set.nav=s,j();else if(n==="wp")A--;else if(n==="wn")A=Math.min(0,A+1);else if(n==="w0")A=0;else if(n==="bg")d.set.bg=s,j();else if(n==="tone")d.set.tone=s,j();else if(n==="acc")d.set.ac=s,j();else if(n==="pre")d.set.work=+s,j(),_t();else if(n==="wkd"){Z="c",Be=s,ke=s,X="",Me("hist"),document.querySelector("#session-history").open=!0,document.querySelector("#session-history summary").focus();return}else if(n==="open")Q=s,J="book",F=!1;else if(n==="opena")Q=s,J="artd",F=!1;else if(n==="addn"){let r=G(Q),p=k("#nt").value.trim();r&&p&&((r.notes=r.notes||[]).push({id:De(),at:Date.now(),page:+k("#np").value||0,text:p}),j())}else if(n==="deln"){let r=G(Q);r&&(r.notes=(r.notes||[]).filter(p=>p.id!==s),j())}else if(n==="edg")ge=s;else if(n==="ceg")ge="";else if(n==="cmp"){let r=d.goals.find(p=>p.id===s);r.manual=!0,r.doneAt=r.doneAt||C(Date.now()),j()}else if(n==="dels")d.sessions=d.sessions.filter(r=>r.id!==s),j();else if(n==="addg"){let r=+k("#gn").value,p=k("#gt").value;if(r>0&&ge){let m=Ee();Object.assign(m,{name:k("#gname").value.trim(),deadline:k("#gdl").value,type:p,target:r,period:ia[p]}),m.manual=!1,m.doneAt="",ge="",j()}else r>0&&(d.goals.push({id:De(),name:k("#gname").value.trim(),deadline:k("#gdl").value,type:p,target:r,period:{pagesDay:"day",minDay:"day",hoursWeek:"week",booksMonth:"month",booksYear:"year"}[p]}),j())}else if(n==="delg")d.goals=d.goals.filter(r=>r.id!==s),j();else if(n==="exp"){let r=parent.records.snapshot(),p=({pdfData:m,cover:c,...b})=>b;r.readtrack_v1=JSON.stringify({...d,books:d.books.map(p),articles:d.articles.map(p)});for(let m of Object.keys(r))m.startsWith("ocr.")&&delete r[m];ie("readtrack-estudos.txt",JSON.stringify({format:"readtrack-text-1",records:r}),"text/plain;charset=utf-8"),k("#transfer-status").textContent="Download dos estudos iniciado.";return}else if(n==="imp")return ga(k("#js").value)}q()});async function ga(e){try{let t=JSON.parse(e);if(t.format==="readtrack-text-1"){let n=et(t.records),s=JSON.parse(n.readtrack_v1);for(let r of[...s.books,...s.articles]){let p=G(r.id);p?.cover&&(r.cover=p.cover),p?.pdfData&&p.pdfKey===r.pdfKey&&(r.pdfData=p.pdfData)}if(!await ot("Substituir os estudos deste aparelho pelos do TXT? Livros ausentes no arquivo ser\\xE3o removidos.",document))return;n.readtrack_v1=JSON.stringify(s),await parent.records.restoreAsync(n),parent.location.reload();return}let a=parent.validateReadTrack(t);if(!await ot("Substituir os dados do ReadTrack pelos dados importados?",document))return;let o={books:a.books,articles:Array.isArray(a.articles)?a.articles.map(n=>({...n,kind:"article"})):[],sessions:a.sessions,goals:a.goals||[],set:Object.assign(d.set,a.set||{})};await parent.records.setItemAsync(le,JSON.stringify(o)),d=o,i=null,Y(),q(),k("#settings-json").open=!0,k("#transfer-status").textContent="Dados importados."}catch{k("#transfer-status").textContent="N\\xE3o foi poss\\xEDvel importar. Confira o arquivo e o espa\\xE7o dispon\\xEDvel."}}document.addEventListener("click",e=>{let t=e.target.closest("[data-step]");if(!t)return;let a=document.getElementById("duration-"+t.dataset.target),o=Math.min(+a.max,Math.max(+a.min,(+a.value||1)+ +t.dataset.step));+a.value!==o&&(a.value=o,a.dispatchEvent(new Event("change",{bubbles:!0})),document.getElementById("duration-"+t.dataset.target)?.focus())});document.addEventListener("change",async e=>{let t=e.target;if(t.id==="compact-frequency"){await parent.records.setItemAsync("backup.frequency",t.value);return}if(t.id==="compact-file"&&t.files[0]){let a=k("#compact-feedback");try{let{records:o,info:n}=await parent.compactBackup.inspectCopy(t.files[0]),s=document.createElement("dialog");s.className="app-dialog";let r=document.createElement("p");r.textContent=n.livros+" livros \\xB7 "+n.sessoes+" sess\\xF5es \\xB7 "+new Date(n.data).toLocaleDateString("pt-BR")+". Em caso de empate ou falta de data, mesclar mant\\xE9m a vers\\xE3o deste aparelho.",s.append(r);for(let p of["Cancelar","Mesclar (usar o mais recente)","Substituir"]){let m=document.createElement("button");m.textContent=p,s.append(m),m.onclick=async()=>{if(s.close(),p!=="Cancelar")try{await parent.compactBackup.restoreCopy(o,p.startsWith("Mesclar")),parent.location.reload()}catch{a.textContent="N\\xE3o foi poss\\xEDvel restaurar os dados."}}}s.onclose=()=>s.remove(),document.body.append(s),s.showModal()}catch{a.textContent="N\\xE3o foi poss\\xEDvel validar o arquivo."}t.value="";return}if(t.name==="cat"&&t.setCustomValidity(""),t.name==="coverMode"){k("#cover-upload").hidden=t.value!=="custom",k("#cover-feedback").textContent="";return}if(t.name==="pdf"){let a=t.files[0];if(!a)return;let o=t.form,n=o.querySelector("#pdf-info"),s=o.elements.title.value,r=o.elements.author?.value;n.textContent="Lendo informa\\xE7\\xF5es do PDF\\u2026";let p=o.querySelector("[type=submit]");p.disabled=!0;try{let m=await pdfReader.inspect(a);if(t.files[0]===a&&o.isConnected){o.elements.total.value=m.totalPages,o.elements.cur.max=m.totalPages;let c=o.elements.title,b=o.elements.author;!s.trim()&&c.value===s&&(c.value=m.suggestedTitle||a.name.replace(/\\.pdf$/i,"").replace(/[_-]+/g," ")),b&&!r?.trim()&&b.value===r&&(b.value=m.suggestedAuthor||""),n.textContent=m.totalPages+" p\\xE1ginas \\xB7 "+(m.suggestedAuthor?"autor encontrado":"confira os dados do livro"),o.dataset.pdfInspected="true",!parent.readTrackOnlineCover(o)&&(c.value!==s||b?.value!==r)&&c.dispatchEvent(new Event("input",{bubbles:!0}))}}catch{t.files[0]===a&&(n.textContent="PDF inv\\xE1lido ou protegido. Escolha outro arquivo.")}finally{t.files[0]===a&&o.isConnected&&(p.disabled=!1)}return}if(t.id==="keep-reader"){parent.records.setItem("reader.keepActive",String(t.checked)),q();return}if(t.classList.contains("pg")){let a=G(t.dataset.id),o=Math.floor(a.totalPages?Math.min(a.totalPages,Math.max(0,+t.value||0)):Math.max(0,+t.value||0));if(a.currentPage===o)return;a.currentPage=o,a.pdfKey&&(a.pdfPage=Math.max(1,a.currentPage)),a.totalPages>0&&a.currentPage>=a.totalPages?(a.status="done",a.finishDate=a.finishDate||C(Date.now())):a.currentPage>0&&a.status!=="doing"&&(a.status="doing",a.finishDate="",a.startDate=a.startDate||C(Date.now())),j()}else if(t.dataset.set){let a=t.dataset.set==="theme"?t.value:Math.min(t.max?+t.max:1/0,Math.max(1,Math.round(+t.value||1)));if(d.set[t.dataset.set]===a)return;d.set[t.dataset.set]=a,j(),_t()}else if(t.id==="fs")ce=t.value;else if(t.id==="so")He=t.value;else{if(t.id==="ct")return;if(t.id==="rf")Be=t.value;else if(t.id==="rt")ke=t.value;else if(t.id==="rg")Z=t.value;else if(t.id==="gp")qe=t.value;else if(t.id==="hb")X=t.value;else if(t.id==="jf"){let a=t.files[0];if(a){let o=new FileReader;o.onload=()=>ga(o.result),o.readAsText(a)}return}else return}q()});function sn(e){return new Promise(t=>{if(!e)return t(null);let a=new FileReader;a.onload=()=>{let o=new Image;o.onload=()=>{let n=Math.min(1,240/o.width,360/o.height),s=document.createElement("canvas");s.width=o.width*n,s.height=o.height*n,s.getContext("2d").drawImage(o,0,0,s.width,s.height),t(s.toDataURL("image/webp",.75))},o.onerror=()=>t(null),o.src=a.result},a.onerror=()=>t(null),a.readAsDataURL(e)})}document.addEventListener("keydown",e=>{e.key==="Escape"&&F&&(F=!1,ze=!0,q())});document.addEventListener("input",e=>{let t=e.target;t.name==="title"&&t.setCustomValidity(""),t.name==="total"&&t.form?.elements.cur&&(t.form.elements.cur.max=t.value||""),t.id==="ct"?(d.set.ct=+t.value,j(),ha()):t.id==="q"&&(Se=t.value,((o,n)=>{let s=k(o);s&&(s.innerHTML=n)})("#library-items",ea()))});document.addEventListener("submit",async e=>{e.preventDefault();let t=e.target;if(t.id!=="bf"||t.dataset.saving)return;if(!t.elements.title.value.trim()){t.elements.title.setCustomValidity("Informe um t\\xEDtulo."),t.elements.title.reportValidity();return}if(!parent.readTrackCategories.includes(t.elements.cat.value)){t.elements.cat.setCustomValidity("Escolha uma categoria da lista."),t.elements.cat.reportValidity();return}let a={};try{t.elements.publisher&&(a=parent.readTrackBibliography(Object.fromEntries(["publisher","publicationYear","edition","isbn"].map(w=>[w,t.elements[w].value]))))}catch(w){t.querySelector("#registration-status").textContent=w.message;return}let o=parent.records.getItem(le),n=t.elements.pdf?.files[0],s=t.querySelector('[type="submit"]'),r={};if(t.dataset.saving="1",s.disabled=!0,s.textContent="Salvando\\u2026",n){try{r=await pdfReader.prepare(n,_),t.elements.total.value=r.totalPages}catch(w){k("#pdf-info").textContent=w.message,delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}if(!t.isConnected)return}let p=t.dataset.k==="art",m=[...t.querySelectorAll("input[name=src]:checked")].map(w=>w.value),c=w=>t.elements[w].value,b=Math.max(0,+c("total")||0),P=b>0?Math.min(b,Math.max(0,+c("cur")||0)):Math.max(0,+c("cur")||0),g=c("st");b>0&&P>=b?g="done":P>0&&g==="todo"&&(g="doing");let v=null,$=p?null:c("coverMode");if(!p){if($==="online")v=parent.readTrackOnlineCover(t)?.image||null;else if($==="custom"){if(v=await sn(t.elements.cover.files[0]),!v&&(t.elements.cover.files.length||!d.books.find(w=>w.id===_)?.cover)){k("#cover-feedback").textContent="Escolha uma imagem v\\xE1lida para a capa.",delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}}else if($==="pdf"){let w=d.books.find(L=>L.id===_),M=n||(w?.pdfData?new File([Uint8Array.from(atob(w.pdfData),L=>L.charCodeAt(0))],w.pdfName||"livro.pdf",{type:"application/pdf"}):null);if(!M){k("#cover-feedback").textContent="Vincule um PDF para usar sua primeira p\\xE1gina.",delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}try{v=await pdfReader.cover(M)}catch{k("#cover-feedback").textContent="N\\xE3o foi poss\\xEDvel gerar a capa desse PDF.",delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}}}if(!t.isConnected)return;let D={...a,title:c("title").trim(),author:p?[...m.map(w=>(d.books.find(M=>M.id===w)||{}).title),c("osrc").trim()].filter(Boolean).join(" + "):c("author").trim(),category:c("cat").trim(),totalPages:b,currentPage:P,startDate:c("sd"),finishDate:c("fd"),status:g};if(p||($!=="current"&&(D.coverMode=$),$==="generated"?D.cover="":v&&(D.cover=v),$==="online"&&v?(D.coverSource="Open Library",D.coverWork=parent.readTrackOnlineCover(t)?.work||""):($==="generated"||v)&&(D.coverSource="",D.coverWork="")),g==="done"&&!D.finishDate&&(D.finishDate=C(Date.now())),g!=="todo"&&!D.startDate&&(D.startDate=C(Date.now())),p&&Object.assign(D,{kind:"article",sources:m,otherSources:c("osrc").trim(),summary:c("sum").trim()}),!parent.readTrackCategories.includes(D.category))return;let I=p?d.articles:d.books,V=_?I.find(w=>w.id===_):null;if(n){Object.assign(D,r,{pdfPage:Math.max(1,P)});let w={...V||{id:De(),cover:""},...D};v&&(w.cover=v);try{await pdfReader.persistBook(w)}catch(M){k("#pdf-info").textContent=M.message,delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}}else V?(Object.assign(V,D),V.pdfKey&&(V.pdfPage=Math.max(1,V.currentPage)),v&&(V.cover=v)):I.push({id:De(),cover:v,...D});try{await parent.records.setItemAsync(le,JSON.stringify(d))}catch{o?d=parent.validateReadTrack(JSON.parse(o),!1):d={books:[],articles:[],sessions:[],goals:[],set:d.set};let M=t.querySelector("#registration-status");M.textContent="N\\xE3o foi poss\\xEDvel salvar. Verifique o espa\\xE7o dispon\\xEDvel no navegador.",delete t.dataset.saving,s.disabled=!1,s.textContent="Salvar";return}if(de=!1,q(),n&&!window.pdfReader.findPdf(r.pdfKey)?.pdfData){let w=document.createElement("p");w.setAttribute("role","status"),w.className="card",w.textContent="Livro salvo. O PDF excede o espa\\xE7o local dispon\\xEDvel. Ao reabrir o aplicativo, selecione novamente o arquivo.",k("#pg").prepend(w)}});Lt({get S(){return d},set S(e){d=e},get T(){return i},get cur(){return J},get ob(){return Q},set ob(e){Q=e},get focus(){return F},set focus(e){F=e},set sel(e){we=e},KEY:le,GT:fe,PER:ia,uid:De,dk:C,nonnegative:U,activityLevel:nt,dailyCalendarGoal:wt,clock:dt,rdMs:ht,tNew:ct,tStart:Ve,tPause:Ae,tSave:Yt,render:q,go:Me,save:j,findItem:G,V:ma,bcard:Re});q();document.addEventListener("toggle",async e=>{if(e.target.id!=="compact-backup"||!e.target.open)return;let t=k("#compact-feedback");try{let a=await parent.compactBackup.get(),o=await parent.navigator.storage.estimate();t.textContent=(a?"\\xDAltimo backup: "+new Date(a.resumo.data).toLocaleString("pt-BR")+" \\xB7 "+Math.ceil(a.blob.size/1024)+" KB":"Nenhuma c\\xF3pia local")+" \\xB7 Usando "+((o.usage||0)/1048576).toFixed(1)+" MB"}catch{t.textContent="Armazenamento indispon\\xEDvel."}},!0)});rn();})();
`;E();E();var le=e=>JSON.stringify(String(e??"")),ce=e=>String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/([\\`*_\[\]#!|~])/g,"\\$1");function aa(e,d){let a=String(e||"documento.pdf").split("/").map(encodeURIComponent).join("/").replace(/[!'()*]/g,o=>"%"+o.charCodeAt(0).toString(16));return`[P\xE1gina ${d}](<${a}#page=${d}>)`}function Pt({name:e,items:d=[],metadata:a={}}){let o=a.title||e,t=a.pdfName||e,s=Array.isArray(a.tags)?a.tags:a.category?[a.category]:[],i=["---","title: "+le(o),"author: "+le(a.author),"year: "+le(a.publicationYear),"pdf: "+le(t),"tags: "+JSON.stringify(s.map(String)),"---","","# "+ce(o),""],u;for(let c of[...d].sort((p,l)=>p.page-l.page||(p.rects?.[0]?.[1]||0)-(l.rects?.[0]?.[1]||0)||(p.rects?.[0]?.[0]||0)-(l.rects?.[0]?.[0]||0)))c.page!==u&&(u=c.page,i.push("## "+aa(t,u),"")),i.push(...ce(c.text).split(/\r?\n/).map(p=>"> "+p),"","**Cor:** "+ce(c.color),""),c.comment&&i.push("**Coment\xE1rio**","",...ce(c.comment).split(/\r?\n/).map(p=>"> "+p),"");return i.join(`
`)}var ra=e=>String(e??"").replace(/[\\{}%&#_$^~]/g,d=>({"\\":"\\textbackslash{}","~":"\\textasciitilde{}","^":"\\textasciicircum{}"})[d]||"\\"+d).replace(/[\r\n]+/g," ");function jt(e){return e.map(({name:d,metadata:a={}},o)=>{let t={title:a.title||d,author:a.author?.split(/;\s*/).join(" and "),year:a.publicationYear,publisher:a.publisher,edition:a.edition,isbn:a.isbn,pages:a.totalPages,file:a.pdfName||d};return"@book{readtrack"+(o+1)+`,
`+Object.entries(t).filter(([,s])=>s!==void 0&&s!=="").map(([s,i])=>"  "+s+" = {"+ra(i)+"}").join(`,
`)+`
}`}).join(`

`)+`
`}function qt(e){for(let d of e)G(d.name.replace(/\.pdf$/i,"")+" \u2014 destaques.md",Pt(d),"text/markdown;charset=utf-8")}function Lt(e){G("ReadTrack \u2014 refer\xEAncias.bib",jt(e),"application/x-bibtex;charset=utf-8")}E();E();function Nt(e,d){window.records.setItem(e,JSON.stringify(d))}var pe="knowledge-os.highlights.v1.";function Se(e,d){return Nt(pe+e,d),d}function It(){return Array.from(crypto.getRandomValues(new Uint32Array(4)),e=>e.toString(16).padStart(8,"0")).join("")}function re(e){let d=qe(JSON.parse(window.records.getItem(pe+e)||"[]"));if(!Array.isArray(d))throw Error("Dados locais inv\xE1lidos");if(d.some(a=>!a.id)){for(let a of d)a.id||=It();Se(e,d)}return d}function Lr(e,d){return Se(e,[...re(e),{...d,id:It()}])}function Nr(e,d,a,o){let t=re(e),s=t.findIndex(i=>i.id===d);if(s<0)throw Error("Destaque indispon\xEDvel");return a===null?t.splice(s,1):(a!==void 0&&(t[s].comment=a),o!==void 0&&(t[s].color=o)),Se(e,t)}function Ir(e,d){window.records.setItem("knowledge-os.filename."+e,d)}function Ft(){return window.records.keys().filter(e=>e.startsWith(pe)).map(e=>{let d=e.slice(pe.length);return{name:window.records.getItem("knowledge-os.filename."+d)||"PDF "+d,metadata:oe(d,window.records.getItem("knowledge-os.filename."+d)||"documento.pdf",window.records),items:re(d)}}).filter(e=>e.items.length)}var B=e=>document.querySelector(e);window.readTrackHighlights=re;window.readTrackNumbers={clock:Ke,ring:Ue,percent:We,minutes:Je,goal:Ge};window.readTrackOnlineCover=et;window.readTrackManualTransition=Te;window.validateReadTrack=je;window.readTrackBibliography=ze;window.validateReadTrackTimer=Le;window.safeReadTrackCover=Pe;window.readTrackCover=dt;window.readTrackCategories=st;De(document);fe(document);ve(document);var I=B("#rt-frame");pt(I);var Bt=new Promise(e=>{I.addEventListener("load",()=>{mt(B("#tracker"),B("#startup")),fe(I.contentDocument),ve(I.contentDocument),St(I.contentDocument),De(I.contentDocument),ut(I.contentDocument),gt(I.contentDocument),ht(I.contentDocument,I.contentWindow.pdfReader),Et(I.contentDocument,I.contentWindow.pdfReader),rt(I.contentDocument,I.contentWindow.pdfReader),tt(I.contentDocument,window.records),$t(I.contentDocument,window.records,I.contentWindow.pdfReader),He(I.contentDocument),nt(I.contentDocument,I.contentWindow.pdfReader),vt(I.contentDocument,I.contentWindow.pdfReader),kt(I.contentDocument,I.contentWindow.pdfReader),document.documentElement.dataset.demo&&import("./demo-NYC2GGRM.js").then(d=>d.showDemoRecap(I.contentDocument,I.contentWindow.pdfReader)),e()},{once:!0}),I.srcdoc=zt.replace('<script src="src/theme.js"><\/script>',()=>"<script>"+Rt.default+"<\/script>").replace("</head>",()=>"<style>"+$e.split("/* Dashboard components */")[1].split("/* Shared components */")[0]+At+$e.split("/* Shared components */")[1]+Mt+at+Ye+"</style></head>").replace("</body>",()=>"<script>"+Tt+"<\/script></body>")});function Q(){return I.contentWindow.pdfReader}function fo(e,d){let a=B("#more-wrap"),o=B("#options"),t=B("#more");function s(l){o.hidden=!l,t.setAttribute("aria-expanded",l)}let i=!1;function u(){i=!1,s(!1)}t.onclick=()=>{i=!i,s(i)},a.onpointerenter=l=>{l.pointerType==="mouse"&&s(!0)},a.onpointerleave=()=>{!i&&!a.contains(document.activeElement)&&u()},a.addEventListener("focusout",l=>{a.contains(l.relatedTarget)||u()}),document.addEventListener("pointerdown",l=>{a.contains(l.target)||u()}),document.addEventListener("keydown",l=>{l.key==="Escape"&&!o.hidden&&(u(),t.focus())});for(let l of["#layout","#fit"]){let n=B(l),r="knowledge-os.view."+n.id;try{let m=window.records.getItem(r);Array.from(n.options).some(h=>h.value===m)&&(n.value=m)}catch{}n.onchange=()=>{try{window.records.setItem(r,n.value)}catch{}d(),u()}}B("#full").onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{e().notice("Tela cheia indispon\xEDvel neste navegador.")}u()},document.addEventListener("fullscreenchange",()=>B("#full").textContent=document.fullscreenElement?"Sair da tela cheia":"Tela cheia");function c(l){let n=e();try{let r=l?Ft():[{name:n.name,items:n.items,metadata:oe(n.id,n.name,window.records)}];r.some(m=>m.items.length)?qt(r):n.notice("Nenhum destaque para exportar.")}catch{n.notice("Falha ao exportar os destaques.")}u()}B("#export").onclick=()=>c(!1),B("#export-all").onclick=()=>c(!0),B("#export-bibtex").onclick=()=>{try{let l=JSON.parse(window.records.getItem("readtrack_v1")||"{}"),n=[...l.books||[],...l.articles||[]].map(r=>({name:r.pdfName||r.title,metadata:r}));n.length?Lt(n):e().notice("Cadastre uma leitura para exportar refer\xEAncias.")}catch{e().notice("N\xE3o foi poss\xEDvel exportar as refer\xEAncias.")}};function p(){let l=e(),n=Q();if(!l.id||!n)return;let r=n.status(l.id),m=B("#elapsed");m.hidden=!r.same,m.disabled=r.done,m.dataset.tip=r.same?(r.running?"Pausar":"Continuar")+" \xB7 Tempo lido: "+r.elapsed:"";let h=r.same?(r.running?"\u25CF ":"\u2161 ")+r.phase+" \xB7 "+r.remaining:"";m.textContent!==h&&(m.textContent=h),B("#session").disabled=r.done;let D=r.same?r.running?"Pausar sess\xE3o":"Continuar sess\xE3o":"Iniciar sess\xE3o de leitura";B("#session").textContent!==D&&(B("#session").textContent=D),B("#end-session").hidden=!r.same}B("#session").onclick=async()=>{await Bt;let l=e(),n=Q(),r=n.status(l.id);if(r.busy&&!r.same){l.notice("Finalize a sess\xE3o atual no ReadTrack antes de iniciar outra.");return}n.visit(l.id,l.name,l.total,l.page),r.running?n.pause():n.start(l.id),p(),u()},B("#elapsed").onclick=()=>B("#session").click(),B("#end-session").onclick=()=>{Q().finish(e().page),p(),u()},B("#dashboard").onclick=async()=>{u(),await Bt,Q().dashboard(),B("#tracker").showModal()},B("#back").onclick=()=>{if(!document.querySelector("#reader .paper")){Q()?.resumeReader();return}B("#tracker").close(),Q()?.focusActive()&&!document.body.classList.contains("reader-focus")&&B("#reader-focus").click()},setInterval(p,500)}export{ee as a,G as b,tr as c,ar as d,xt as e,re as f,Lr as g,Nr as h,Ir as i,Bt as j,Q as k,fo as l};
