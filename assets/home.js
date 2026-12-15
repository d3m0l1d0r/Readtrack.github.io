// Warm the application cache only when the visitor shows intent to open it.
const openLink=document.querySelector('.home-cta');
let prefetched=false;
function prefetch(){
  if(prefetched||navigator.connection?.saveData)return;
  prefetched=true;
  const link=document.createElement('link');link.rel='prefetch';link.href=openLink.href;link.as='document';document.head.append(link);
}
openLink.addEventListener('pointerenter',prefetch,{once:true});
openLink.addEventListener('focus',prefetch,{once:true});
