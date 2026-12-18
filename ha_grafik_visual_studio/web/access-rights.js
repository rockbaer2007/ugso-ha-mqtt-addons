// UI convenience only: every request is independently authorized by the server.
const words={
 de:{title:'Zugriffsrechte',enabled:'Serverseitige Rechte aktivieren',hint:'Nur HA-Administratoren verwalten Rechte. Ohne Projektregel kein Zugriff. Seitenregeln schränken Projektrechte weiter ein. Bedienziele müssen ausdrücklich freigegeben und auf der gespeicherten Seite vorhanden sein. Bestehende Rechte bleiben bis zur Aktivierung unverändert.',project:'Projekt',page:'Seite',all:'Alle Seiten / Projektregel',subject:'HA-Benutzer oder Gruppe',role:'Berechtigung',deny:'Kein Zugriff',view:'Anzeigen',operate:'Anzeigen und Bedienen',edit:'Anzeigen, Bedienen und Bearbeiten',targets:'Freigegebene Bedienziele (eine Entitäts-ID je Zeile)',add:'Regel hinzufügen',remove:'Regel entfernen',save:'Rechte speichern',close:'Schließen',error:'Rechte konnten nicht geladen oder gespeichert werden. Neu laden und Angaben prüfen.',saved:'Gespeichert. Die Rechte gelten bei jeder neuen API-Anfrage.',limit:'Globale Dateien, Pakete, Imports und neue Projekte bleiben HA-Administratoren vorbehalten. Öffentliche HA-Mediendateien und externe URLs werden hiermit nicht geschützt. Persönliche Regeln ersetzen Gruppenregeln; eine explizite Sperre gewinnt.'},
 en:{title:'Access rights',enabled:'Enable server-side permissions',hint:'Only HA administrators manage permissions. No project rule means no access. Page rules further restrict project permissions. Action targets must be explicitly permitted and present on the saved page. Existing access stays unchanged until activation.',project:'Project',page:'Page',all:'All pages / project rule',subject:'HA user or group',role:'Permission',deny:'No access',view:'View',operate:'View and operate',edit:'View, operate and edit',targets:'Permitted action targets (one entity ID per line)',add:'Add rule',remove:'Remove rule',save:'Save permissions',close:'Close',error:'Could not load or save permissions. Reload and check the entries.',saved:'Saved. Permissions apply to every new API request.',limit:'Global files, packages, imports and new projects remain HA administrator-only. Public HA media files and external URLs are not protected here. Personal rules override group rules; an explicit deny wins.'},
 fr:{title:'Droits d’accès',enabled:'Activer les droits côté serveur',hint:'Seuls les administrateurs HA gèrent les droits. Sans règle de projet, aucun accès. Les règles de page restreignent les droits du projet. Les cibles des actions doivent être autorisées explicitement et présentes sur la page enregistrée. Les accès existants restent inchangés avant activation.',project:'Projet',page:'Page',all:'Toutes les pages / règle du projet',subject:'Utilisateur ou groupe HA',role:'Autorisation',deny:'Aucun accès',view:'Afficher',operate:'Afficher et commander',edit:'Afficher, commander et modifier',targets:'Cibles autorisées (un identifiant d’entité par ligne)',add:'Ajouter une règle',remove:'Retirer la règle',save:'Enregistrer les droits',close:'Fermer',error:'Impossible de charger ou d’enregistrer les droits. Rechargez et vérifiez les données.',saved:'Enregistré. Les droits sont vérifiés à chaque nouvelle requête API.',limit:'Les fichiers globaux, paquets, imports et nouveaux projets restent réservés aux administrateurs HA. Les médias HA publics et URL externes ne sont pas protégés ici. Les règles personnelles remplacent celles des groupes ; un refus explicite est prioritaire.'}
};
export const accessText=(key,locale='de')=>(words[locale]||words.de)[key]||key;
export function accessRequest(input,options,context,base){
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,base);
 if(url.origin!==new URL(base).origin||!url.pathname.startsWith(new URL('api/',base).pathname))return [input,options];
 const headers=new Headers(options?.headers||(typeof input==='object'&&input.headers)||{});
 headers.set('X-Studio-Project',context.project||'main');if(context.page)headers.set('X-Studio-Page',context.page);
 return [input,{...options,headers}];
}
export function installAccess(context){
 const original=window.fetch.bind(window);window.fetch=(input,options)=>original(...accessRequest(input,options,context(),document.baseURI));
 let session={enabled:false,admin:false,editor:true,pages:{}};
 const api={get session(){return session;},
  async refresh(){const response=await fetch('api/access/session');if(!response.ok){const error=Error('Access verification unavailable');error.accessDenied=true;throw error;}session=await response.json();return session;},
  decorate(){const button=document.getElementById('access-rights-open');if(button)button.textContent=accessText('title',context().locale||document.documentElement.lang);if(!session.enabled)return;const level=session.pages[context().page]||0,readonly=level<3&&!document.body.classList.contains('runtime-mode');
   for(const selector of ['#palette-panel','#properties-panel','#stage','#page-transfer-actions']){const el=document.querySelector(selector);if(el)el.inert=readonly;}
   if(!session.admin){for(const id of ['files-menu','page-generate']){const el=document.getElementById(id);if(el)el.disabled=true;}for(const id of ['settings-menu','page-add']){const el=document.getElementById(id);if(el)el.disabled=!session.editor;}}
   const save=document.getElementById('save');if(save)save.disabled=readonly;
  },
  mount(){if(!session.admin||document.getElementById('access-rights-open'))return;const button=document.createElement('button');button.id='access-rights-open';button.type='button';button.className='toolbar-tile';button.textContent=accessText('title',context().locale||document.documentElement.lang);button.onclick=()=>openAccessEditor(context,api.refresh);document.querySelector('.studio-menu')?.append(button);}
 };
 return api;
}
export async function openAccessEditor(context,refresh){
 const locale=context().locale||document.documentElement.lang,t=key=>accessText(key,locale),node=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el;};
 const dialog=node('dialog');dialog.id='access-rights-dialog';dialog.className='studio-dialog access-rights-dialog';const error=node('p');error.role='status';const body=node('div'),footer=node('div');footer.className='access-rights-actions';
 const close=node('button',t('close'));close.onclick=()=>dialog.close();footer.append(close);dialog.append(node('h2',t('title')),body,error,footer);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
 try{
  const [response,projectsResponse]=await Promise.all([fetch('api/access/policy'),fetch('api/projects')]);if(!response.ok||!projectsResponse.ok)throw Error();
  const data=await response.json(),projects=await projectsResponse.json(),draft=structuredClone(data.policy);
  const enabled=node('input');enabled.type='checkbox';enabled.checked=draft.enabled;enabled.onchange=()=>{draft.enabled=enabled.checked;};const label=node('label',t('enabled'));label.prepend(enabled);body.append(label,node('p',t('hint')),node('p',t('limit')));
  const rules=node('div');body.append(rules);
  const select=(parent,title,options,value,change)=>{const label=node('label',title),input=node('select');input.setAttribute('aria-label',title);for(const [id,text]of options){const option=node('option',text);option.value=id;input.append(option);}if(!options.some(([id])=>id===value)&&value){const option=node('option',value);option.value=value;input.append(option);}input.value=value;input.onchange=()=>change(input.value);label.append(input);parent.append(label);return input;};
  const subjects=[...data.users.map(u=>['user:'+u.id,u.name]),...[...new Set(data.users.flatMap(u=>u.groups))].map(g=>['group:'+g,'group:'+g])];
  let generation=0;
  async function render(){const current=++generation;rules.replaceChildren();for(const row of draft.rules){
   const response=await fetch('api/project?project='+encodeURIComponent(row.project));if(!response.ok)throw Error();const project=await response.json();if(current!==generation)return;
   const box=node('fieldset');box.className='access-rights-rule';rules.append(box);
   select(box,t('project'),projects.map(p=>[p.id,p.name]),row.project,value=>{row.project=value;row.page='';void render().catch(()=>{error.textContent=t('error');});});
   select(box,t('page'),[['',t('all')],...(project.pages||[]).map(p=>[p.id,p.name||p.id])],row.page,value=>{row.page=value;});
   select(box,t('subject'),subjects,row.subject,value=>{row.subject=value;});select(box,t('role'),['deny','view','operate','edit'].map(role=>[role,t(role)]),row.role,value=>{row.role=value;});
   const label=node('label',t('targets')),targets=node('textarea');targets.rows=3;targets.value=row.writeEntities.join('\n');targets.setAttribute('aria-label',t('targets'));targets.oninput=()=>{row.writeEntities=[...new Set(targets.value.split(/\s+/).filter(Boolean))];};label.append(targets);box.append(label);
   const remove=node('button',t('remove'));remove.onclick=()=>{draft.rules.splice(draft.rules.indexOf(row),1);void render().catch(()=>{error.textContent=t('error');});};box.append(remove);
  }}
  const add=node('button',t('add'));add.disabled=!subjects.length||!projects.length;add.onclick=()=>{draft.rules.push({project:context().project||projects[0].id,page:'',subject:subjects[0][0],role:'view',writeEntities:[]});void render().catch(()=>{error.textContent=t('error');});};
  const save=node('button',t('save'));save.className='primary';save.onclick=async()=>{save.disabled=true;try{const result=await fetch('api/access/policy',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({policy:draft,revision:data.revision})});if(!result.ok)throw Error();data.revision=(await result.json()).revision;await refresh();error.textContent=t('saved');}catch{error.textContent=t('error');}finally{save.disabled=false;}};
  footer.prepend(add,save);await render();
 }catch{error.textContent=t('error');}
}
