// Host-owned boundaries only: widget packages remain declarative, not executable.
const messages = {
  de: {title:'Runtime-Diagnose',widget:'Widget konnte nicht angezeigt werden',hint:'Andere Widgets und Dienste laufen weiter.',retry:'Erneut versuchen',close:'Schließen',empty:'Keine isolierten Fehler',services:'Projektweite Dienste',running:'Aktiv',failed:'Angehalten',stopped:'Beendet',note:'Dienste gehören zu diesem geöffneten Projekt im Browser. Sie laufen über Seitenwechsel hinweg; beim Schließen endet dieser Browserdienst. Keine serverseitige Automation.'},
  en: {title:'Runtime diagnostics',widget:'Widget could not be displayed',hint:'Other widgets and services keep running.',retry:'Try again',close:'Close',empty:'No isolated errors',services:'Project-wide services',running:'Active',failed:'Stopped after error',stopped:'Stopped',note:'Services belong to this open project in the browser. They survive page changes and end when this browser closes. This is not a server automation.'},
  fr: {title:'Diagnostic de la runtime',widget:'Impossible d’afficher le widget',hint:'Les autres widgets et services continuent.',retry:'Réessayer',close:'Fermer',empty:'Aucune erreur isolée',services:'Services du projet',running:'Actif',failed:'Arrêté après une erreur',stopped:'Arrêté',note:'Les services appartiennent au projet ouvert dans ce navigateur. Ils continuent lors des changements de page et s’arrêtent à sa fermeture. Ce ne sont pas des automatisations serveur.'}
};
export const healthText = (key, locale='en') => (messages[locale] || messages.en)[key] || key;

export function createWidgetBoundary({limit=100,changed=()=>{}}={}) {
  const errors=new Map();
  const notify=()=>{try{changed();}catch{/* The failure list cannot break a widget. */}};
  function fail(key,signature,phase) {
    if(errors.size>=limit&&!errors.has(key))errors.delete(errors.keys().next().value);
    errors.set(key,{key,signature,phase});notify();
  }
  return {
    blocked(key,signature) { const entry=errors.get(key);if(entry&&entry.signature!==signature){errors.delete(key);notify();return false;}return !!entry; },
    run(key,signature,phase,callback,fallback) {
      if(this.blocked(key,signature))return fallback;
      try{return callback();}catch{fail(key,signature,phase);return fallback;}
    },
    fail,
    retry(key){errors.delete(key);notify();},
    clear(){errors.clear();notify();},
    entries:()=>[...errors.values()].map(({key,phase})=>({key,phase}))
  };
}

// Exactly one instance of each trusted service per project/browser, never per page.
export function createProjectServices({changed=()=>{}}={}) {
  const definitions=new Map(),entries=new Map();let project=null;
  const notify=()=>{try{changed();}catch{/* Diagnostics cannot break services. */}};
  function stop(entry){entry.controller.abort();try{entry.dispose?.();}catch{/* Continue disposing peers. */}entry.dispose=null;}
  function start(id){
    const definition=definitions.get(id),entry={id,state:'running',controller:new AbortController(),dispose:null};entries.set(id,entry);
    const fail=()=>{if(entry.controller.signal.aborted)return;entry.state='failed';stop(entry);notify();};
    const guard=callback=>(...args)=>{if(entry.controller.signal.aborted)return;try{const result=callback(...args);if(result?.then)return Promise.resolve(result).catch(fail);return result;}catch{fail();}};
    try {const dispose=definition({project,signal:entry.controller.signal,guard});
      if(dispose?.then)throw Error('Service start must return synchronous cleanup');
      entry.dispose=typeof dispose==='function'?dispose:null;
      if(entry.controller.signal.aborted){try{entry.dispose?.();}finally{entry.dispose=null;}}
    }catch{fail();}
    notify();
  }
  return {
    register(id,startService){if(definitions.has(id)||typeof startService!=='function'||definitions.size>=32)throw Error('Invalid service registration');definitions.set(id,startService);if(project!==null)start(id);},
    project(id){if(id===project)return;for(const entry of entries.values())stop(entry);entries.clear();project=id||null;if(project!==null)for(const id of definitions.keys())start(id);notify();},
    retry(id){if(project===null||!definitions.has(id))return;const entry=entries.get(id);if(entry)stop(entry);start(id);},
    stop(){for(const entry of entries.values()){stop(entry);entry.state='stopped';}project=null;notify();},
    entries:()=>[...entries.values()].map(({id,state})=>({id,state}))
  };
}

export function widgetFailure(doc,widget,{locale='en',retry,select}={}) {
  const root=doc.createElement('div');root.className='widget widget-error';root.dataset.widgetId=widget.id;root.setAttribute('role','group');
  const size=(value,fallback,min=0)=>Math.max(min,Math.min(10000,Number(value)||fallback));
  Object.assign(root.style,{position:'absolute',left:`${size(widget.x,0)}px`,top:`${size(widget.y,0)}px`,width:`${size(widget.width,200,120)}px`,height:`${size(widget.height,100,80)}px`});
  const title=doc.createElement('strong');title.textContent=healthText('widget',locale);
  const label=doc.createElement('span');label.textContent=String(widget.name||widget.id||'Widget');
  const hint=doc.createElement('small');hint.textContent=healthText('hint',locale);
  const button=doc.createElement('button');button.type='button';button.textContent=healthText('retry',locale);button.onclick=event=>{event.stopPropagation();retry?.();};
  root.append(title,label,hint,button);if(select)root.addEventListener('click',select);return root;
}

export function openHealth({doc=document,locale='en',boundary,services,retryWidgets=()=>{}}) {
  if(doc.querySelector('.runtime-health-dialog'))return;
  const dialog=doc.createElement('dialog');dialog.className='studio-dialog runtime-health-dialog';
  const title=doc.createElement('h2');title.textContent=healthText('title',locale);dialog.append(title);
  const body=doc.createElement('div');dialog.append(body);
  function paint(){body.replaceChildren();const errors=boundary.entries();const summary=doc.createElement('p');summary.textContent=errors.length?`${healthText('widget',locale)}: ${errors.length}`:healthText('empty',locale);body.append(summary);
    for(const entry of errors){const row=doc.createElement('div');row.className='runtime-health-row';const label=doc.createElement('span');label.textContent=`${entry.key} · ${entry.phase}`;const button=doc.createElement('button');button.textContent=healthText('retry',locale);button.onclick=()=>{boundary.retry(entry.key);retryWidgets();paint();};row.append(label,button);body.append(row);}
    const heading=doc.createElement('h3');heading.textContent=healthText('services',locale);body.append(heading);
    for(const entry of services.entries()){const row=doc.createElement('div');row.className='runtime-health-row';const label=doc.createElement('span');label.textContent=`${entry.id} · ${healthText(entry.state,locale)}`;row.append(label);if(entry.state==='failed'){const button=doc.createElement('button');button.textContent=healthText('retry',locale);button.onclick=()=>{services.retry(entry.id);paint();};row.append(button);}body.append(row);}
    const note=doc.createElement('p');note.textContent=healthText('note',locale);body.append(note);
  }
  const close=doc.createElement('button');close.textContent=healthText('close',locale);close.onclick=()=>dialog.close();dialog.append(close);dialog.addEventListener('close',()=>dialog.remove());doc.body.append(dialog);paint();dialog.showModal();
}
