// Rótulos e atributos vêm de constantes internas da interface.
export function shareButton({action='',recap=false,label,icon,variant='secondary',extra=''}) {
  const hook=recap?'data-reading-recap':`data-act="${action}"`;
  return `<button type="button" class="ui-button ui-button--${variant} ${extra}" ${hook}>${icon}<span>${label}</span></button>`;
}
export function sectionHeader(title,description=''){
  return `<div class="settings-heading ui-section-header"><h2>${title}</h2>${description?`<p>${description}</p>`:''}</div>`;
}
export function statusBadge(label){
  return `<span class="ui-badge">${label}</span>`;
}
