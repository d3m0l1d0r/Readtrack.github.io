// Animate navigation, never timer ticks, input updates or every card independently.
export function setupMotion(doc) {
  const win = doc.defaultView;
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  let previous = null;
  let animations = [];
  const stop = () => { animations.forEach(animation => animation.cancel()); animations = []; };
  const allowed = () => !win.matchMedia('(prefers-reduced-motion: reduce)').matches && doc.documentElement.dataset.motion !== 'off';
  doc.addEventListener('readtrack:render', event => {
    const view = event.detail.view;
    stop();
    if (view === previous) return;
    previous = view;
    if (!allowed()) return;
    for (const [selector,duration] of [['#pg',180],['#hd',140]]) {
      const target=doc.querySelector(selector);if(!target)continue;
      animations.push(target.animate([{opacity:.8},{opacity:1}],{duration,easing:'cubic-bezier(.22,1,.36,1)'}));
    }
  });
  new win.MutationObserver(() => { if (!allowed()) stop(); }).observe(doc.documentElement, {attributes:true, attributeFilter:['data-motion']});
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop();});
  media.addEventListener('change', () => { if (!allowed()) stop(); });
}

export function revealTracker(dialog, startup) {
  dialog.showModal();
  // No artificial delay: the dashboard replaces the loading mark when ready.
  startup.remove();
}
