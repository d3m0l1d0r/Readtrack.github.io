// All three documents share the same origin. A custom event covers srcdoc
// updates in this tab; storage events keep other tabs in sync.
(() => {
  const themes = new Map(Object.entries({
    'all-black':'Preto OLED','midnight-slate':'Ardósia','deep-forest':'Floresta',
    'warm-sepia':'Sépia','soft-mist':'Névoa','all-white':'Branco', 'paper-light':'Papel claro','editorial-sepia':'Sépia editorial','soft-night':'Noturno suave'
  }));
  const demo=document.documentElement.dataset.demo||window.parent.document.documentElement.dataset.demo;
  const legacy=demo?{getItem:k=>localStorage.getItem('demo.'+k),setItem:(k,v)=>localStorage.setItem('demo.'+k,v),removeItem:k=>localStorage.removeItem('demo.'+k)}:localStorage;
  const storage={getItem:k=>(window.records||window.parent.records)?.getItem(k)??legacy.getItem(k),setItem:(k,v)=>{const records=window.records||window.parent.records;if(records)records.setItem(k,v);else legacy.setItem(k,v);}};
  const key = 'readtrack.theme';
  const accents = {blue:['#60A5FA','#2563EB'],green:['#4ADE80','#15803D'],violet:['#C4B5FD','#6D28D9'],amber:['#FBBF24','#92400E'],rose:['#FDA4AF','#BE123C']};
  function accent(theme) {
    let choice;
    try {choice=storage.getItem('readtrack.accent.'+theme);}catch{}
    const root=document.documentElement;
    if (accents[choice]) {
      const dark=getComputedStyle(root).colorScheme==='dark';
      root.style.setProperty('--highlight',accents[choice][dark?0:1]);
      root.style.setProperty('--on-action',dark?'#101114':'#ffffff');
    } else {root.style.removeProperty('--highlight');root.style.removeProperty('--on-action');}
    document.querySelectorAll('[data-accent]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accent===(choice||'default'))));
  }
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
      if (!/^#[a-f\d]{3}(?:[a-f\d]{3})?$/i.test(color)) return;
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
    const theme = themes.has(value) ? value : 'midnight-slate';
    document.documentElement.dataset.theme = theme;
    accent(theme);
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
  document.addEventListener('click',event=>{
    const b=event.target.closest('[data-accent]');if(!b)return;
    const theme=document.documentElement.dataset.theme;
    try{storage.setItem('readtrack.accent.'+theme,b.dataset.accent);}catch{}
    refresh();
    const peer=window.parent!==window?window.parent:document.querySelector('#rt-frame')?.contentWindow;
    peer?.dispatchEvent(new CustomEvent('readtrack-theme',{detail:theme}));
  });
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
