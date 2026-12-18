// Runtime only. Remote commands never save projects or replay after reconnect.
const words={
 de:{title:'Runtime-Fernsteuerung',enable:'Fernsteuerung in dieser App freigeben',browser:'Diesen Browser fernsteuern lassen',name:'Browsername',hint:'Nur sichtbare, verbundene Runtime-Fenster reagieren. Editor und eingebettete Vorschauen bleiben unberührt. Keine Bildschirm- oder Gerätesteuerung. Befehle verfallen nach zehn Sekunden.',save:'Speichern',close:'Schließen',error:'Fernsteuerung nicht verfügbar. Freigabe und HA-Verbindung prüfen.',refresh:'Liste aktualisieren',empty:'Keine aktiven Browser.',state:'Ergebnisse',active:'Freigegeben',off:'Nicht freigegeben',example:'HA-Aktion (Studio-, Projekt- und Browser-ID übernehmen)',saved:'Gespeichert. Nur freigegebene Runtime-Browser reagieren.'},
 en:{title:'Runtime remote control',enable:'Allow remote control in this app',browser:'Allow remote control of this browser',name:'Browser name',hint:'Only visible, connected runtime windows respond. Editors and embedded previews are unaffected. No screen or device control. Commands expire after ten seconds.',save:'Save',close:'Close',error:'Remote control unavailable. Check permission and HA connection.',refresh:'Refresh list',empty:'No active browsers.',state:'Results',active:'Allowed',off:'Not allowed',example:'HA action (use the studio, project and browser IDs)',saved:'Saved. Only opted-in runtime browsers respond.'},
 fr:{title:'Télécommande du runtime',enable:'Autoriser la télécommande dans cette app',browser:'Autoriser la télécommande de ce navigateur',name:'Nom du navigateur',hint:'Seules les fenêtres runtime visibles et connectées réagissent. Les éditeurs et aperçus intégrés restent inchangés. Aucun contrôle de l’écran ou des appareils. Les commandes expirent après dix secondes.',save:'Enregistrer',close:'Fermer',error:'Télécommande indisponible. Vérifiez l’autorisation et la connexion HA.',refresh:'Actualiser la liste',empty:'Aucun navigateur actif.',state:'Résultats',active:'Autorisé',off:'Non autorisé',example:'Action HA (reprendre les identifiants studio, projet et navigateur)',saved:'Enregistré. Seuls les navigateurs runtime autorisés réagissent.'}
};
export const runtimeText=(key,locale='de')=>(words[locale]||words.de)[key]||key;
export const runtimeEligible=(runtime,search)=>runtime&&!new URLSearchParams(search).has('embedded')&&!new URLSearchParams(search).has('inlinePreview');
// randomUUID is unavailable on plain HTTP LAN addresses; getRandomValues is.
export function runtimeBrowserId(provider=globalThis.crypto){return Array.from(provider.getRandomValues(new Uint8Array(16)),value=>value.toString(16).padStart(2,'0')).join('');}
export function runtimeDecision(command,{visible=true,busy=false,runtime=true,seen=new Set()}={}){
 if(!runtime)return 'denied';
 if(!visible)return 'hidden';
 if(!command||!['show_page','refresh','reload','message'].includes(command.command)||typeof command.id!=='string')return 'denied';
 if(!Number.isFinite(command.remaining_ms)||command.remaining_ms<=0||command.remaining_ms>10000||seen.has(command.id))return 'expired';
 if(busy)return 'busy';
 return 'applied';
}
export function runtimeExample(studio,project,browser,page='page-1'){
 return `- action: ha_grafik_visual_studio.runtime_command\n  data:\n    studio_id: ${JSON.stringify(studio)}\n    project_id: ${JSON.stringify(project)}\n    browser_id: ${JSON.stringify(browser)}\n    command: show_page\n    page_id: ${JSON.stringify(page)}`;
}
const node=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
async function request(path,data,method='POST'){
 const response=await fetch('api/runtime-control'+path,data===undefined?undefined:{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!response.ok)throw Error('Runtime control unavailable');return response.json();
}
function dialog(title,t){
 const box=node('dialog');box.className='studio-dialog runtime-control-dialog';box.append(node('h2',title));
 const close=node('button',t('close'));close.onclick=()=>box.close();const footer=node('div');footer.className='runtime-control-actions';footer.append(close);box.append(footer);
 document.body.append(box);box.addEventListener('close',()=>box.remove(),{once:true});box.showModal();return {box,footer};
}
export async function openRuntimeAdmin(context){
 const t=k=>runtimeText(k,context().locale),{box,footer}=dialog(t('title'),t),body=node('div'),status=node('p');status.role='status';box.insertBefore(body,footer);box.insertBefore(status,footer);
 async function load(){
  try{
   const data=await request(''),enabled=node('input');enabled.type='checkbox';enabled.checked=data.config.enabled;
   const label=node('label',t('enable'));label.prepend(enabled);body.replaceChildren(label,node('p',t('hint')));
   const save=node('button',t('save'));save.onclick=async()=>{save.disabled=true;try{await request('',{enabled:enabled.checked,revision:data.revision},'PUT');await load();status.textContent=t('saved');}catch{status.textContent=t('error');save.disabled=false;}};body.append(save);
   const installation=node('p','Studio: '+data.config.studio_id);body.append(installation);
   if(!data.clients.length)body.append(node('p',t('empty')));
   for(const client of data.clients){const row=node('section');row.append(node('h3',client.name),node('p',client.project_id+' / '+client.page_id),node('pre',runtimeExample(data.config.studio_id,client.project_id,client.browser_id,client.page_id)));body.append(row);}
   body.append(node('h3',t('state')));
   for(const result of data.results.slice(-15).reverse())body.append(node('p',result.command+' · '+result.status+' · '+result.browser_id));
   if(!footer.querySelector('[data-refresh]')){const refresh=node('button',t('refresh'));refresh.dataset.refresh='true';refresh.onclick=load;footer.prepend(refresh);}
  }catch{status.textContent=t('error');}
 }
 await load();
}
export function installRuntimeControl(context,actions){
 let session=null,preference=null,config=null,key='',running=false,stopped=false,seen=new Set(),button=null;
 // The HA Ingress/panel wrapper itself is an iframe. Only Studio previews carry
 // embedded/inlinePreview; rejecting every iframe would break tablet HA panels.
 const eligible=runtimeEligible(actions.runtime,location.search);
 const t=k=>runtimeText(k,context().locale);
 async function unregister(){const old=session;session=null;if(old)try{await request('/unregister',old);}catch{/* Offline clients expire. */}}
 async function tick(){
  if(running||stopped||!eligible||!preference?.enabled||document.visibilityState!=='visible')return;
  running=true;
  try{
   if(!session){const value=await request('/register',{browser_id:preference.browser_id,project_id:context().project,page_id:context().page,name:preference.name});session=value;}
   const current=session,result=await request('/poll',{...current,page_id:context().page}),command=result.command;
   if(!command)return;
   const verdict=runtimeDecision(command,{visible:document.visibilityState==='visible',busy:actions.busy()||!!document.querySelector('dialog[open]'),runtime:eligible,seen});
   seen.add(command.id);if(seen.size>256)seen.delete(seen.values().next().value);
   let status=verdict;
   if(status==='applied'&&command.command==='reload'){
    await request('/ack',{...current,page_id:context().page,id:command.id,status});
    // ACK must succeed before a reload; never interrupt a write started meanwhile.
    if(document.visibilityState==='visible'&&!actions.busy()&&!document.querySelector('dialog[open]')){const url=new URL(location.href);url.searchParams.set('page',context().page);location.replace(url);}
    return;
   }
   if(status==='applied')try{
    if(command.command==='show_page'){if(!actions.navigate(command.page_id))status='denied';}
    else if(command.command==='refresh')await actions.refresh();
    else if(command.command==='message'){const toast=node('div',command.message);toast.className='runtime-remote-message';toast.role='status';document.body.append(toast);setTimeout(()=>toast.remove(),command.duration*1000);}
   }catch{status='failed';}
   await request('/ack',{...current,page_id:context().page,id:command.id,status});
  }catch{session=null;}finally{running=false;}
 }
 async function open(){
  const {box,footer}=dialog(t('title'),t),enabled=node('input');enabled.type='checkbox';enabled.checked=!!preference.enabled;const label=node('label',t('browser'));label.prepend(enabled);
  const nameLabel=node('label',t('name')),name=node('input');name.type='text';name.maxLength=80;name.value=preference.name;nameLabel.append(name);
  const status=node('p');status.role='status';box.insertBefore(label,footer);box.insertBefore(nameLabel,footer);box.insertBefore(node('p',t('hint')),footer);box.insertBefore(node('pre',runtimeExample(config.studio_id,context().project,preference.browser_id,context().page)),footer);box.insertBefore(status,footer);
  const save=node('button',t('save'));save.onclick=async()=>{save.disabled=true;try{await unregister();preference.enabled=enabled.checked;preference.name=name.value.trim()||'Tablet';localStorage.setItem(key,JSON.stringify(preference));button.dataset.enabled=String(preference.enabled);box.close();void tick();}catch{status.textContent=t('error');save.disabled=false;}};footer.prepend(save);
 }
 return {async mount(){
  if(!eligible||button)return;
  try{
   config=await request('/session');if(!config.enabled)return;
   key='ugso-runtime-control:'+config.studio_id;
   try{preference=JSON.parse(localStorage.getItem(key));}catch{/* Invalid preference stays disabled. */}
   if(!preference||typeof preference.browser_id!=='string')preference={enabled:false,browser_id:runtimeBrowserId(),name:'Tablet'};
   // Each tab is independently addressed; shared localStorage is just the preference.
   let tab=sessionStorage.getItem(key+':tab');if(!tab){tab=runtimeBrowserId();sessionStorage.setItem(key+':tab',tab);}
   preference.browser_id=preference.browser_id.split('_')[0]+'_'+tab;
   button=node('button',t('title'));button.id='runtime-control-browser';button.type='button';button.dataset.enabled=String(preference.enabled);button.onclick=open;document.body.append(button);
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')void unregister();else void tick();});
   window.addEventListener('pagehide',()=>{stopped=true;void unregister();});
   setInterval(tick,2000);void tick();
  }catch{/* No authenticated Ingress: never enable a remote receiver. */}
 }};
}
