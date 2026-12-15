// Animate navigation, never timer ticks, input updates or every card independently.
export function setupMotion(doc) {
  const win = doc.defaultView;
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  let previous = null;
  let animations = [];
  const stop = () => { animations.forEach(animation => animation.cancel()); animations = []; };
  const allowed = () => !media.matches && doc.documentElement.dataset.motion !== 'off';
  doc.addEventListener('readtrack:render', event => {
    const view = event.detail.view;
    if (view === previous) return;
    previous = view;
    stop();
    if (!allowed()) return;
    for (const [selector, distance, duration] of [['#pg', 8, 280], ['#hd', 3, 200]]) {
      animations.push(doc.querySelector(selector).animate([
        { opacity: .45, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: 'none' },
      ], {duration, easing: 'cubic-bezier(.22,1,.36,1)'}));
    }
  });
  new win.MutationObserver(() => { if (!allowed()) stop(); }).observe(doc.documentElement, {attributes:true, attributeFilter:['data-motion']});
  media.addEventListener('change', () => { if (!allowed()) stop(); });
}

export function revealTracker(dialog, startup) {
  dialog.showModal();
  // No artificial delay: the dashboard replaces the loading mark when ready.
  startup.remove();
}
