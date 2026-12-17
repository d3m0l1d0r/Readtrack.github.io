// Choose the line color from the actual surface at its height, without an outline.
export function paintReferenceLines(root) {
  const doc = root.ownerDocument || root;
  const win = doc.defaultView;
  const canvas = doc.createElement('canvas');canvas.width=canvas.height=1;
  const context = canvas.getContext('2d', {willReadFrequently:true});
  for (const line of root.querySelectorAll('.wt em,.goal-calendar-plot em')) {
    const track = line.parentElement, fill = track.querySelector('i');
    const cell = track.closest('.wd') || track.closest('dialog');
    const trackStyle = win.getComputedStyle(track), fillStyle = win.getComputedStyle(fill);
    context.clearRect(0,0,1,1);context.globalAlpha=1;
    for (const surface of [win.getComputedStyle(doc.documentElement).backgroundColor,win.getComputedStyle(cell).backgroundColor,trackStyle.backgroundColor]) {
      context.fillStyle=surface;context.fillRect(0,0,1,1);
    }
    if (parseFloat(line.style.bottom) < parseFloat(fill.style.height)) {
      context.globalAlpha=+fillStyle.opacity;context.fillStyle=fillStyle.backgroundColor;context.fillRect(0,0,1,1);
    }
    const rgb=[...context.getImageData(0,0,1,1).data].slice(0,3);
    const luminance=rgb.reduce((sum,channel,index)=>{const c=channel/255;return sum+(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)*[.2126,.7152,.0722][index];},0);
    line.style.color=(luminance+.05)/.05 >= 1.05/(luminance+.05) ? '#000000' : '#ffffff';
  }
}
export function setupReferenceContrast(doc) {
  const paint = () => paintReferenceLines(doc);
  doc.addEventListener('readtrack:render',paint);
  doc.defaultView.addEventListener('readtrack-theme',paint);
  doc.defaultView.addEventListener('readtrack-workspace',paint);
  paint();
}
